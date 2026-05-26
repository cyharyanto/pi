import { randomUUID } from "node:crypto";
import type { Agent } from "@earendil-works/pi-agent-core";
import {
	createAssistantMessageEventStream,
	streamSimple,
	type AssistantMessage,
	type Context,
	type Model,
	type SimpleStreamOptions,
} from "@earendil-works/pi-ai";
import { trace, type Tracer } from "@opentelemetry/api";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import { instrumentAgent, instrumentStream, type AgentMeta } from "@introspection-sdk/introspection-pi";

const SERVICE_NAME = "pi-coding-agent";
const AGENT_ID = "pi-coding-agent";
export const PI_CODING_AGENT_NAME = "Pi Coding Agent";

let provider: NodeTracerProvider | undefined;
let processor: IntrospectionSpanProcessor | undefined;
let tracer: Tracer | undefined;
let unavailable = false;

export interface IntrospectionMeta {
	conversationId: string;
	agentName?: string;
}

export interface AgentIntrospectionOptions extends IntrospectionMeta {
	agent: Agent;
}

export interface AgentIntrospectionHandle {
	stop(): void;
}

export function agentMeta(options: IntrospectionMeta): AgentMeta {
	return {
		conversationId: options.conversationId,
		agentId: AGENT_ID,
		agentName: options.agentName ?? PI_CODING_AGENT_NAME,
	};
}

function getTracer(): Tracer | undefined {
	if (!process.env.INTROSPECTION_TOKEN || unavailable) return undefined;
	if (tracer) return tracer;
	try {
		processor = new IntrospectionSpanProcessor({ serviceName: SERVICE_NAME });
		provider = new NodeTracerProvider({ spanProcessors: [processor] });
		provider.register();
		tracer = trace.getTracer(SERVICE_NAME);
		return tracer;
	} catch {
		unavailable = true;
		processor = undefined;
		provider = undefined;
		tracer = undefined;
		return undefined;
	}
}

export function instrumentCodingAgent(options: AgentIntrospectionOptions): AgentIntrospectionHandle | undefined {
	const activeTracer = getTracer();
	if (!activeTracer) return undefined;
	const meta = agentMeta(options);
	options.agent.streamFn = instrumentStream(options.agent.streamFn, {
		tracer: activeTracer,
		meta,
	});
	const agentInstrumentation = instrumentAgent(options.agent, {
		tracer: activeTracer,
		meta,
	});
	return {
		stop: () => agentInstrumentation.stop(),
	};
}

export async function completeSimpleWithIntrospection<TApi extends string>(
	model: Model<TApi>,
	context: Context,
	options: SimpleStreamOptions | undefined,
	metaOptions: IntrospectionMeta | undefined,
): Promise<AssistantMessage> {
	const activeTracer = getTracer();
	if (!activeTracer || !metaOptions) {
		return completeSimpleWithResponseId(model, context, options);
	}
	const instrumented = instrumentStream(streamSimpleWithResponseId, {
		tracer: activeTracer,
		meta: agentMeta(metaOptions),
	});
	const stream = instrumented(model, context, options);
	return stream.result();
}

async function completeSimpleWithResponseId<TApi extends string>(
	model: Model<TApi>,
	context: Context,
	options?: SimpleStreamOptions,
): Promise<AssistantMessage> {
	const stream = streamSimpleWithResponseId(model, context, options);
	return stream.result();
}

function streamSimpleWithResponseId<TApi extends string>(
	model: Model<TApi>,
	context: Context,
	options?: SimpleStreamOptions,
) {
	const upstream = streamSimple(model, context, options);
	const proxy = createAssistantMessageEventStream();
	void (async () => {
		for await (const event of upstream) {
			if ((event.type === "done" || event.type === "error") && !event.message?.responseId && !event.error?.responseId) {
				if (event.type === "done") {
					proxy.push({ ...event, message: withFallbackResponseId(event.message) });
				} else {
					proxy.push({ ...event, error: withFallbackResponseId(event.error) });
				}
				continue;
			}
			proxy.push(event);
		}
	})();
	return proxy;
}

function withFallbackResponseId(message: AssistantMessage): AssistantMessage {
	return message.responseId ? message : { ...message, responseId: `pi-${randomUUID()}` };
}

export async function forceFlushIntrospection(): Promise<void> {
	await processor?.forceFlush();
}

export async function shutdownIntrospection(): Promise<void> {
	await processor?.forceFlush();
	await provider?.shutdown();
	provider = undefined;
	processor = undefined;
	tracer = undefined;
	unavailable = false;
}
