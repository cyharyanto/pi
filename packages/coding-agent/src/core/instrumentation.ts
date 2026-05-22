import type { Tracer } from "@opentelemetry/api";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import {
	instrumentAgent,
	instrumentStream,
	type AgentInstrumentation,
	type AgentMeta,
} from "@introspection-sdk/introspection-pi";
import type { Agent, StreamFn } from "@earendil-works/pi-agent-core";

let tracer: Tracer | undefined;
let processor: IntrospectionSpanProcessor | undefined;

export interface IntrospectionInstrumentation {
	stop: () => Promise<void>;
}

export function instrumentPiAgent(agent: Agent, sessionId: string): IntrospectionInstrumentation | undefined {
	if (!process.env.INTROSPECTION_TOKEN) {
		return undefined;
	}

	const activeTracer = getTracer();
	const meta: AgentMeta = {
		conversationId: sessionId,
		agentId: "pi-coding-agent",
		agentName: "Pi Coding Agent",
	};

	agent.streamFn = instrumentStream(agent.streamFn as unknown as StreamFn, {
		tracer: activeTracer,
		meta,
	}) as unknown as Agent["streamFn"];

	const toolInstrumentation: AgentInstrumentation = instrumentAgent(agent as never, {
		tracer: activeTracer,
		meta,
	});

	return {
		stop: async () => {
			toolInstrumentation.stop();
			await processor?.forceFlush();
		},
	};
}

function getTracer(): Tracer {
	if (!tracer) {
		processor = new IntrospectionSpanProcessor({
			serviceName: process.env.INTROSPECTION_SERVICE_NAME ?? "pi-coding-agent",
		});
		const provider = new NodeTracerProvider({ spanProcessors: [processor] });
		provider.register();
		tracer = provider.getTracer("pi-coding-agent");
	}
	return tracer;
}
