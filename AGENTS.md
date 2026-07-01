# OhmX.am Agent Operating Contract

## Mandatory startup protocol

Before doing any work, every agent MUST read:

1. AGENTS.md
2. .ai/PROJECT_STATE.yaml
3. .ai/HANDOFF.md
4. .ai/AGENT_PROTOCOL.md
5. git status --short

The agent MUST NOT assume the conversation history is complete. The repository state files are the source of truth.

## Project root

/home/art/OhmX.am

## Runtime safety

- Do not touch production, VPS, systemd, nginx, database, or deployment unless the task explicitly allows it.
- Before modifying files, verify current git state.
- Before database changes, create a backup and record SHA-256.
- Do not run destructive commands without explicit approval.
- Do not let two agents modify the same files at the same time.
- If .ai/LOCK.json shows another active owner, stop and report.

## Required checkpoint format

Every completed phase must update:

- .ai/PROJECT_STATE.yaml
- .ai/HANDOFF.md
- .ai/CHANGELOG_AGENT.md

Every final response must include:

- task id
- model/provider
- files changed
- commands run
- tests/checks result
- current status
- next recommended step
- blockers, if any
