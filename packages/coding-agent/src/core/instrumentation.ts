import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import { instrumentAgent, instrumentStream, type AgentMeta } from "@introspection-sdk/introspection-pi";
import type { Agent } from "@earendil-works/pi-agent-core";

let tracerProvider: NodeTracerProvider | undefined;

function getTracer() {
	if (!process.env.INTROSPECTION_TOKEN) {
		return undefined;
	}

	if (!tracerProvider) {
		tracerProvider = new NodeTracerProvider({
			spanProcessors: [
				new IntrospectionSpanProcessor({
					serviceName: "pi-coding-agent",
				}),
			],
		});
		tracerProvider.register();
	}

	return tracerProvider.getTracer("pi-coding-agent");
}

export function instrumentCodingAgent(agent: Agent, conversationId: string): (() => void) | undefined {
	const tracer = getTracer();
	if (!tracer) {
		return undefined;
	}

	const meta: AgentMeta = {
		conversationId,
		agentId: "pi-coding-agent",
		agentName: "Pi Coding Agent",
	};

	agent.streamFn = instrumentStream(agent.streamFn, { tracer, meta }) as Agent["streamFn"];
	const toolInstrumentation = instrumentAgent(agent as Parameters<typeof instrumentAgent>[0], { tracer, meta });

	return () => {
		toolInstrumentation.stop();
	};
}

export async function flushCodingAgentInstrumentation(): Promise<void> {
	await tracerProvider?.forceFlush();
}

