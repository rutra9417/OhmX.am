# OhmX.am AI workflow policy — zero extra API spend

Purpose: keep development productive while using already-paid subscriptions first and avoiding accidental pay-as-you-go API spend.

## Budget policy

- Daily extra API budget: `0 USD`.
- Monthly extra API budget: `0 USD`.
- Do not buy credits automatically.
- Do not enable OpenAI API billing, Nous/OpenRouter API billing, Google API billing, or any pay-as-you-go runtime without explicit owner confirmation.
- Do not create fake API keys.
- Do not write `OPENAI_API_KEY`, `NOUS_API_KEY`, `OPENROUTER_API_KEY`, `GOOGLE_API_KEY`, `GEMINI_API_KEY`, or similar secrets unless the owner explicitly provides the key and confirms the budget.
- If a step requires an API key, stop and report: **“Для этого нужен отдельный API key, подписка ChatGPT/Gemini сама по себе не является API key.”**

## Model / assistant routing

### A. Primary coding: ChatGPT / Codex

Use for:

- Web page generation.
- React / Vite / Node / TypeScript / CSS work.
- Refactoring.
- Bug fixes.
- Diff analysis.
- Test writing.
- Complex production debugging.
- Security-sensitive code changes.

Rules:

- Work only in the current project unless explicitly told otherwise.
- Start with a short plan.
- List files expected to change before making code changes when the task is non-trivial.
- Make minimal, targeted patches.
- Do not deploy without explicit confirmation.
- Do not change runtime / production config without a report and confirmation when risky.
- After changes, report changed files, diff summary, test commands, test results, risks, and rollback plan.

Safe Codex prompt template:

```text
Работай только в текущем проекте.
Сначала проанализируй задачу и дай краткий план.
Затем перечисли файлы, которые нужно изменить.
Не делай deploy.
Не меняй production config без подтверждения.
Вноси минимальные точечные изменения.
После изменений дай:
1. changed files
2. diff summary
3. test commands
4. test result
5. risks
6. rollback plan.
```

### B. Primary analysis / long context: Gemini Pro

Use for:

- Large-file analysis.
- Long-log summary.
- UI option comparison.
- Bulk / CSV / catalog tasks.
- Preparing prompts for Codex.
- Reading long context.
- Architecture explanations.

Rules:

- Use Gemini as analyst / reviewer / long-context assistant.
- Do not use Gemini as an uncontrolled executor.
- Do not run endless autonomous loops.
- For coding work, Gemini should prepare a focused prompt for Codex.

Safe Gemini prompt template:

```text
Проанализируй контекст и дай практический вывод.
Не меняй файлы.
Не запускай команды.
Сделай summary, выдели проблемы, предложи порядок действий.
Если нужно писать код, подготовь отдельный prompt для Codex.
```

### C. Nous / Hermes paid API

Current default: disabled for paid API execution unless the owner explicitly provides a separate API key and confirms budget.

Rules:

- Do not use Nous/OpenRouter/OpenAI pay-as-you-go API as the main executor without explicit key + budget confirmation.
- Do not run paid-model agent loops just because a provider credential appears available.
- If a future Nous/OpenRouter key and budget are explicitly approved, recommended initial policy is:
  - Economy default: `deepseek/deepseek-v3.2`
  - Quality frontend mode: `z-ai/glm-4.7`
  - `max_turns: 20`
  - `reasoning_effort: low`
- Do not apply the future paid-runtime settings until the key and budget are confirmed.

## Stop conditions

Stop and request explicit confirmation if any step requires:

- Separate API key.
- Credit purchase.
- Billing change.
- Production deploy.
- DNS / nginx / systemd change.
- Database migration or destructive data change.
- Long autonomous loop.
- Unclear target files.

## Local OhmX.am workflow

For local development tasks:

1. Diagnose the current project state.
2. Plan a minimal change.
3. Back up changed files or keep a clean git diff.
4. Patch only the needed files.
5. Build locally with `npm run build` when code changed.
6. Test relevant frontend/backend flows.
7. Do not deploy unless explicitly asked.
8. Report changed files, verification output, risks, and rollback.

## Final target state

- Codex does code.
- Gemini analyzes large context.
- Paid API execution is disabled by default.
- Extra spend above existing subscriptions is `0 USD`.
- Production changes happen only after separate confirmation.
- Each agent run is bounded to a concrete task.
- No uncontrolled token, credit, or API-balance consumption.

## Verified safe-state — 2026-06-07

Hermes gateway restarted successfully.

Current bounded configuration confirmed:
- agent.max_turns = 20
- delegation.max_iterations = 20
- delegation.model = ''
- delegation.provider = ''
- delegation.api_mode = ''
- approvals.mode = manual
- approvals.cron_mode = deny
- fallback_model.model = ''
- fallback_model.provider = ''
- display.show_cost = true

Interpretation:
Optional API credentials may exist in the environment, but automatic paid fallback is disabled.
No paid API provider may be used without explicit API key + explicit budget approval from project owner.
Extra API spend target remains 0 USD.
