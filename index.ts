// All three ports share the same front. Only the model ID identifies the active stack.
import type { ExtensionAPI, ExtensionContext, ModelRoute, ModelRouteRequest } from "@earendil-works/pi-coding-agent";

// Set FEDORA_FRONT to the base URL of the workstation's model server,
// for example https://my-host:8444. No default: the host is private.
const FRONT = process.env.FEDORA_FRONT?.replace(/\/$/, "");
if (!FRONT) {
	console.error("fedora-auto: set the FEDORA_FRONT environment variable to the model server base URL.");
}
const PROVIDERS = new Map([
	["qwen4-35b-a3b", "fedora-qwen"],
	["inkling-2-mini", "fedora-inkling"],
	["qwen4-35b-a3b-heretic", "fedora-heretic"],
]);

async function activeModelId(signal?: AbortSignal): Promise<string> {
	if (!FRONT) throw new Error("FEDORA_FRONT is not set. Point it at the model server base URL.");
	const timeout = AbortSignal.timeout(3_000);
	const options = { signal: signal ? AbortSignal.any([signal, timeout]) : timeout };
	try {
		const health = await fetch(`${FRONT}/health`, options);
		await health.body?.cancel();
		if (!health.ok) throw new Error(`/health returned HTTP ${health.status}`);

		const response = await fetch(`${FRONT}/v1/models`, options);
		if (!response.ok) throw new Error(`/v1/models returned HTTP ${response.status}`);
		const models = (await response.json())?.data;
		if (!Array.isArray(models) || models.length !== 1 || typeof models[0]?.id !== "string") {
			throw new Error("Expected one model ID from /v1/models");
		}
		return models[0].id;
	} catch (error) {
		signal?.throwIfAborted();
		const detail = error instanceof Error ? error.message : String(error);
		throw new Error(`Cannot identify the active model on the workstation (${detail}). Check llm-switch status there.`);
	}
}

async function route(request: ModelRouteRequest, ctx: ExtensionContext): Promise<ModelRoute> {
	const id = await activeModelId(request.signal);
	const provider = PROVIDERS.get(id);
	if (!provider) throw new Error(`Unsupported model on fedora-workstation: ${id}`);
	const model = ctx.modelRegistry.find(provider, id);
	if (!model) throw new Error(`${provider}/${id} is missing from ~/.pi/agent/models.json`);
	return { model, thinkingLevel: request.thinkingLevel };
}

export default function (pi: ExtensionAPI) {
	pi.registerVirtualModel({
		provider: "fedora",
		id: "auto",
		name: "fedora-workstation (active model)",
		thinkingLevels: ["off", "minimal", "low", "medium", "high"],
		input: ["text"],
		contextWindow: 1_000_000,
		maxTokens: 32_768,
		route,
	});
}
