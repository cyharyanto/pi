import { trace } from "@opentelemetry/api";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import { instrumentAgent, instrumentStream, type AgentInstrumentation } from "@introspection-sdk/introspection-pi";
import type { Agent } from "@earendil-works/pi-agent-core";

let provider: NodeTracerProvider | undefined;
let processor: IntrospectionSpanProcessor | undefined;
let registered = false;

function ensureProvider(): { tracer: ReturnType<typeof trace.getTracer> } | undefined {
	if (!process.env.INTROSPECTION_TOKEN) return undefined;

	if (!provider) {
		processor = new IntrospectionSpanProcessor({
			serviceName: process.env.INTROSPECTION_SERVICE_NAME ?? "pi-coding-agent",
		});
		provider = new NodeTracerProvider({ spanProcessors: [processor] });
	}

	if (!registered) {
		provider.register();
		registered = true;
	}

	return { tracer: trace.getTracer("pi-coding-agent") };
}

export interface CodingAgentInstrumentation {
	stop: () => void;
}

export function instrumentCodingAgent(agent: Agent, sessionId: string): CodingAgentInstrumentation | undefined {
	const setup = ensureProvider();
	if (!setup) return undefined;

	const meta = {
		conversationId: sessionId,
		agentId: "coding-agent",
		agentName: "Coding Agent",
	};

	agent.streamFn = instrumentStream(agent.streamFn, { tracer: setup.tracer, meta });
	const tools: AgentInstrumentation = instrumentAgent(agent, { tracer: setup.tracer, meta });

	return {
		stop: () => {
			tools.stop();
			void processor?.forceFlush().catch(() => undefined);
		},
	};
}
