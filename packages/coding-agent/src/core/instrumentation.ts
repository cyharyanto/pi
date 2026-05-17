import type { Agent } from "@earendil-works/pi-agent-core";
import { trace } from "@opentelemetry/api";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import { instrumentAgent, instrumentStream, type AgentInstrumentation } from "@introspection-sdk/introspection-pi";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";

let provider: NodeTracerProvider | undefined;
let initialized = false;

function getTracer() {
	if (!process.env.INTROSPECTION_TOKEN) {
		return undefined;
	}

	if (!initialized) {
		initialized = true;
		const processor = new IntrospectionSpanProcessor({
			serviceName: process.env.INTROSPECTION_SERVICE_NAME ?? "pi-coding-agent",
		});
		provider = new NodeTracerProvider({ spanProcessors: [processor] });
		provider.register();
	}

	return trace.getTracer("pi-coding-agent");
}

export function instrumentCodingAgent(agent: Agent, conversationId: string): (() => void) | undefined {
	const tracer = getTracer();
	if (!tracer) {
		return undefined;
	}

	const meta = {
		conversationId,
		agentId: "pi-coding-agent",
		agentName: "Pi Coding Agent",
	};

	agent.streamFn = instrumentStream(agent.streamFn, { tracer, meta }) as Agent["streamFn"];
	const toolInstrumentation: AgentInstrumentation = instrumentAgent(agent as Parameters<typeof instrumentAgent>[0], {
		tracer,
		meta,
	});

	return () => {
		toolInstrumentation.stop();
	};
}

export async function shutdownInstrumentation(): Promise<void> {
	if (!provider) return;
	await provider.shutdown();
	provider = undefined;
	initialized = false;
}
