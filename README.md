# pi-ext-fedora-auto

Pi extension that registers a virtual model `fedora/auto`. Before each
request it reads `/health` and `/v1/models` on fedora-workstation
(https://WORKSTATION_HOST:8444) and routes to the
single model the workstation currently serves. The extension never
starts a model.

Set `FEDORA_FRONT` to the model server base URL before starting pi:

```sh
export FEDORA_FRONT="https://WORKSTATION_HOST:8444"
```

## Install

```sh
git clone https://github.com/j7nw4r/pi-ext-fedora-auto.git \
  ~/.pi/agent/extensions/fedora-auto
```

The repository layout (`index.ts` at the top level) makes the
directory auto-discoverable by pi. Restart pi, or run `/reload`.

## Required provider entries

The extension resolves the active model ID against these providers in
`~/.pi/agent/models.json`. Add the missing ones before use:

```json
{
  "fedora-qwen": {
    "baseUrl": "https://WORKSTATION_HOST:8444/v1",
    "api": "openai-completions",
    "apiKey": "local",
    "models": [{
      "id": "qwen4-35b-a3b",
      "name": "Qwen 4 35B-A3B (fedora-workstation)",
      "reasoning": true,
      "input": ["text"],
      "contextWindow": 1048576,
      "maxTokens": 32768
    }]
  },
  "fedora-inkling": {
    "baseUrl": "https://WORKSTATION_HOST:8444/v1",
    "api": "openai-completions",
    "apiKey": "local",
    "models": [{
      "id": "inkling-2-mini",
      "name": "Inkling 2 Mini (fedora-workstation)",
      "reasoning": true,
      "input": ["text"],
      "contextWindow": 1048576,
      "maxTokens": 32768
    }]
  },
  "fedora-heretic": {
    "baseUrl": "https://WORKSTATION_HOST:8444/v1",
    "api": "openai-completions",
    "apiKey": "local",
    "models": [{
      "id": "qwen4-35b-a3b-heretic",
      "name": "Qwen 4 35B-A3B heretic (fedora-workstation)",
      "reasoning": true,
      "input": ["text"],
      "contextWindow": 1048576,
      "maxTokens": 32768
    }]
  }
}
```

## Verify

On fedora-workstation:

```sh
pi --model fedora/auto --no-session --no-tools --no-context-files -p 'Reply with READY.'
```

If the extension reports it cannot identify the active model, run
`~/.local/bin/llm-switch status` on fedora-workstation.
