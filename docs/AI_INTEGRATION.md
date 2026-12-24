# AI provider integration

## Supported providers

The AI Host supports two providers, selected by the Angular provider selector and sent in the chat request:
- Gemini through `@google/genai`.
- OpenAI through the `openai` SDK.

Provider defaults and model names are configured with `AI_PROVIDER`, `GEMINI_MODEL`, and `OPENAI_MODEL`.

## Shared orchestration pattern

Each provider adapter:
1. Verifies that its API key is configured.
2. Discovers MCP tools using the current user/admin role.
3. Converts MCP input schemas into provider-specific function declarations.
4. Sends the user question and tools to the model.
5. Detects function calls in the response.
6. Executes calls through the shared MCP tool executor.
7. Sends function results back to the model and repeats until text is returned or the five-round cap is reached.

Tool calls in the same response are run concurrently with `Promise.all`. Each call is wrapped so an execution failure is returned to the model as a structured error result.

## Provider specifics

### Gemini

- SDK: `@google/genai`.
- API: `ai.interactions.create()`.
- Function calls are read from `response.steps` where `type === 'function_call'`.
- Follow-up requests use `previous_interaction_id`.
- Model default: `gemini-3-flash-preview`.

### OpenAI

- SDK: `openai`.
- API: `ai.responses.create()`.
- Function calls are read from `response.output` where `type === 'function_call'`.
- Arguments are parsed from the function-call JSON string.
- Follow-up requests use `previous_response_id`.
- Model default: `gpt-5-mini`.

## Limits and behavior

- Maximum function-call rounds per request: five.
- The adapters return model output text when available, otherwise a fallback message.
- The backend uses non-strict OpenAI function tool definitions (`strict: false`).
- No streaming response path, conversation persistence, retry policy, or token/cost accounting is visible in the inspected provider services.
