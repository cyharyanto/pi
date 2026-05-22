import { trace } from "@opentelemetry/api";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import { instrumentAgent, instrumentStream, type AgentInstrumentation, type AgentMeta } from "@introspection-sdk/introspection-pi";
import type { Agent } from "@earendil-works/pi-agent-core";
import type { Api, AssistantMessage, Context, Model, SimpleStreamOptions } from "@earendil-works/pi-ai";
import { streamSimple } from "@earendil-works/pi-ai";

const SERVICE_NAME = "pi-coding-agent";
const AGENT_ID = "pi-coding-agent";
const AGENT_NAME = "Pi Coding Agent";

let provider: NodeTracerProvider | undefined;
let processor: IntrospectionSpanProcessor | undefined;
let initialized = false;

function hasCredentials(): boolean {
	return Boolean(process.env.INTROSPECTION_TOKEN || process.env.INTROSPECTION_API_KEY);
}

function ensureTracing() {
	if (initialized) {
		return provider ? { tracer: trace.getTracer(SERVICE_NAME), processor } : undefined;
	}
	initialized = true;
	if (!hasCredentials()) {
		return undefined;
	}
	processor = new IntrospectionSpanProcessor({ serviceName: SERVICE_NAME });
	provider = new NodeTracerProvider({ spanProcessors: [processor] });
	provider.register();
	return { tracer: trace.getTracer(SERVICE_NAME), processor };
}

function createMeta(conversationId: string): AgentMeta {
	return {
		conversationId,
		agentId: AGENT_ID,
		agentName: AGENT_NAME,
	};
}

export function instrumentAgentSession(agent: Agent, conversationId: string): AgentInstrumentation | undefined {
	const tracing = ensureTracing();
	if (!tracing) {
		return undefined;
	}
	const meta = createMeta(conversationId);
	agent.streamFn = instrumentStream(agent.streamFn as Parameters<typeof instrumentStream>[0], {
		tracer: tracing.tracer,
		meta,
	}) as typeof agent.streamFn;
	return instrumentAgent(agent as Parameters<typeof instrumentAgent>[0], { tracer: tracing.tracer, meta });
}

export async function completeSimpleInstrumented<TApi extends Api>(
	model: Model<TApi>,
	context: Context,
	options?: SimpleStreamOptions,
	conversationId?: string,
): Promise<AssistantMessage> {
	const tracing = ensureTracing();
	if (!tracing) {
		return streamSimple(model, context, options).result();
	}
	const streamFn = instrumentStream(
		((streamModel, streamContext, streamOptions) => streamSimple(streamModel, streamContext, streamOptions)) as Parameters<
			typeof instrumentStream
		>[0],
		{
			tracer: tracing.tracer,
			meta: createMeta(conversationId ?? options?.sessionId ?? AGENT_ID),
		},
	);
	return streamFn(model, context, options).result() as Promise<AssistantMessage>;
}

export async function shutdownInstrumentation(): Promise<void> {
	await processor?.forceFlush();
	await provider?.shutdown();
	processor = undefined;
	provider = undefined;
	initialized = false;
}
