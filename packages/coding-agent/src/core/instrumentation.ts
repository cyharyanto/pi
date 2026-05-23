import { SpanKind, SpanStatusCode } from "@opentelemetry/api";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import {
	chatRequestAttributes,
	chatResponseAttributes,
	instrumentAgent,
	type AgentMeta,
} from "@introspection-sdk/introspection-pi";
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

	const streamFn = agent.streamFn;
	agent.streamFn = ((model, context, options) => {
		const span = tracer.startSpan(`chat ${model.provider}`, { kind: SpanKind.INTERNAL });
		span.setAttributes(chatRequestAttributes(model, context, meta));

		return (async function* () {
			let finished = false;
			try {
				const upstream = await streamFn(model, context, options);
				for await (const event of upstream) {
					yield event;
					if (!finished && (event.type === "done" || event.type === "error")) {
						finished = true;
						const message = event.type === "done" ? event.message : event.error;
						span.setAttributes(chatResponseAttributes(message));
						if (event.type === "error" || message.stopReason === "error") {
							span.setStatus({ code: SpanStatusCode.ERROR, message: message.errorMessage });
						} else {
							span.setStatus({ code: SpanStatusCode.OK });
						}
						span.end();
					}
				}
			} catch (error) {
				finished = true;
				span.recordException(error instanceof Error ? error : new Error(String(error)));
				span.setStatus({ code: SpanStatusCode.ERROR, message: error instanceof Error ? error.message : String(error) });
				span.end();
				throw error;
			} finally {
				if (!finished) {
					span.setStatus({ code: SpanStatusCode.OK });
					span.end();
				}
			}
		})();
	}) as Agent["streamFn"];
	const toolInstrumentation = instrumentAgent(agent as Parameters<typeof instrumentAgent>[0], { tracer, meta });

	return () => {
		toolInstrumentation.stop();
	};
}

export async function flushCodingAgentInstrumentation(): Promise<void> {
	await tracerProvider?.forceFlush();
}

