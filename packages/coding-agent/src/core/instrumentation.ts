import type { Agent } from "@earendil-works/pi-agent-core";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import { type AgentMeta, instrumentAgent, instrumentStream } from "@introspection-sdk/introspection-pi";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";

const SERVICE_NAME = "pi-coding-agent";
const AGENT_ID = "pi-coding-agent";
const AGENT_NAME = "Pi Coding Agent";

let tracerProvider: NodeTracerProvider | undefined;
let introspectionProcessor: IntrospectionSpanProcessor | undefined;

function getTracer() {
	if (!process.env.INTROSPECTION_TOKEN) {
		return undefined;
	}

	if (!tracerProvider) {
		introspectionProcessor = new IntrospectionSpanProcessor({
			serviceName: SERVICE_NAME,
		});
		tracerProvider = new NodeTracerProvider({
			spanProcessors: [introspectionProcessor],
		});
		tracerProvider.register();
	}

	return tracerProvider.getTracer(SERVICE_NAME);
}

export function instrumentCodingAgent(agent: Agent, conversationId: string): (() => void) | undefined {
	const tracer = getTracer();
	if (!tracer) {
		return undefined;
	}

	const meta: AgentMeta = {
		conversationId,
		agentId: AGENT_ID,
		agentName: AGENT_NAME,
	};

	agent.streamFn = instrumentStream(agent.streamFn, { tracer, meta }) as Agent["streamFn"];
	const toolInstrumentation = instrumentAgent(agent as Parameters<typeof instrumentAgent>[0], { tracer, meta });

	return () => {
		toolInstrumentation.stop();
	};
}

export async function flushCodingAgentInstrumentation(): Promise<void> {
	await introspectionProcessor?.forceFlush();
	await tracerProvider?.forceFlush();
}
