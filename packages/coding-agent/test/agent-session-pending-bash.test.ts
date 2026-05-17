import { Agent } from "@earendil-works/pi-agent-core";
import { getModel } from "@earendil-works/pi-ai";
import { describe, expect, it } from "vitest";
import { AgentSession } from "../src/core/agent-session.js";
import { AuthStorage } from "../src/core/auth-storage.js";
import { ModelRegistry } from "../src/core/model-registry.js";
import { SessionManager } from "../src/core/session-manager.js";
import { SettingsManager } from "../src/core/settings-manager.js";
import { createTestResourceLoader } from "./utilities.js";

const model = getModel("anthropic", "claude-sonnet-4-5")!;

function createSession() {
	const authStorage = AuthStorage.inMemory();
	authStorage.setRuntimeApiKey("anthropic", "test-key");
	const sessionManager = SessionManager.inMemory();
	const session = new AgentSession({
		agent: new Agent({
			getApiKey: () => "test-key",
			initialState: {
				model,
				systemPrompt: "You are a helpful assistant.",
				tools: [],
			},
		}),
		sessionManager,
		settingsManager: SettingsManager.inMemory(),
		cwd: process.cwd(),
		modelRegistry: ModelRegistry.inMemory(authStorage),
		resourceLoader: createTestResourceLoader(),
	});

	return { session, sessionManager };
}

describe("AgentSession pending bash results", () => {
	it("flushes idle pending bash results before disposal", () => {
		const { session, sessionManager } = createSession();

		(session.agent.state as { isStreaming: boolean }).isStreaming = true;
		session.recordBashResult("pwd", {
			output: "/repo",
			exitCode: 0,
			cancelled: false,
			truncated: false,
		});
		expect(session.hasPendingBashMessages).toBe(true);

		(session.agent.state as { isStreaming: boolean }).isStreaming = false;
		session.dispose();

		expect(session.hasPendingBashMessages).toBe(false);
		expect(
			sessionManager
				.getBranch()
				.some((entry) => entry.type === "message" && entry.message.role === "bashExecution"),
		).toBe(true);
	});
});
