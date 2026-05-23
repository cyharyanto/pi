import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import { instrumentAgent, instrumentStream, type AgentMeta } from "@introspection-sdk/introspection-pi";
import type { Agent } from "@earendil-works/pi-agent-core";

const SERVICE_NAME = "pi-coding-agent";
const AGENT_ID = "coding-agent";
const AGENT_NAME = "Coding Agent";

let provider: NodeTracerProvider | undefined;
let registered = false;

function getTracer() {
	if (!process.env.INTROSPECTION_TOKEN) {
		return undefined;
	}

	if (!provider) {
		const processor = new IntrospectionSpanProcessor({
			serviceName: process.env.INTROSPECTION_SERVICE_NAME || SERVICE_NAME,
		});
		provider = new NodeTracerProvider({ spanProcessors: [processor] });
	}

	if (!registered) {
		provider.register();
		registered = true;
	}

	return provider.getTracer(SERVICE_NAME);
}

export function instrumentCodingAgent(agent: Agent, conversationId: string): void {
	const tracer = getTracer();
	if (!tracer) {
		return;
	}

	const meta: AgentMeta = {
		conversationId,
		agentId: AGENT_ID,
		agentName: AGENT_NAME,
	};

	agent.streamFn = instrumentStream(agent.streamFn as Parameters<typeof instrumentStream>[0], { tracer, meta });
	instrumentAgent(agent as Parameters<typeof instrumentAgent>[0], { tracer, meta });
}

export async function flushCodingAgentInstrumentation(): Promise<void> {
	await provider?.forceFlush();
}
