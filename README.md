# jagz:code

A Claude Code skill that enforces full-lifecycle software development via a finite state machine (FSM) — from requirements through TDD, refactor, review, and branch integration.

<a href=".claude/skills/jagz-code/SKILL.md" target="_blank">View SKILL.md</a>

## What it does

When invoked, the skill drives the agent through a strict sequence of states:

```
understand_requirements → explore_codebase → write_plan
  → write_failing_test → implement → verify → verify_integration
  → refactor → review → self_review → document → finish_branch
```

Each state has a checklist the agent must complete before advancing. The machine enforces:

- **TDD discipline** — tests must fail before implementation, pass after; terminal output is required as evidence (no prose summaries)
- **Principle checks** — YAGNI, KISS, SRP, DIP, SEC are evaluated at implementation and refactor gates
- **Dead-end detection** — when forward progress is blocked by a requirements contradiction, the machine escalates to `needs_human_input` rather than looping
- **Capability-gated transitions** — parallel agents, git worktrees, and code review are used automatically when the corresponding superpowers skills are loaded

## Live visualizer

The skill ships a live digraph viewer. When `node` is available and the server hasn't already started, the agent starts it automatically at session open and announces the URL.

The server watches `.claude/current_state.json` and highlights the active node via SSE. The graph is rendered with D3.js + dagre — nodes are color-coded by type, outgoing edges animate on each state transition.

![jagz:code live visualizer](assets/visualizer-screenshot.png)

**Manual start** (if needed):

```bash
cd .claude/skills/jagz-code/visualizer
PROJECT_ROOT=/path/to/your/project node server.js
```

The server binds to `127.0.0.1` on a random port in the 55000–55599 range and prints the URL on startup.

### First-run permission

On first use the agent will write `.claude/current_state.json` to signal state transitions. Claude Code will prompt you to allow `Write(.claude/current_state.json)` — approve it once and it won't ask again.

## Installation

Copy or symlink `.claude/skills/jagz-code/` into your project's `.claude/skills/` directory, or distribute as a Claude Code plugin.

The visualizer has no npm dependencies — `server.js` uses only Node built-ins.

## Capabilities (optional superpowers)

The skill detects which [superpowers](https://github.com/obra/superpowers-marketplace) are loaded and unlocks additional transitions:

| Capability | Skill | Unlocks |
|---|---|---|
| `parallel_agents` | `superpowers:dispatching-parallel-agents` | Parallel subtask dispatch |
| `code_review` | `superpowers:requesting-code-review` | Automated review gate |
| `systematic_debugging` | `superpowers:systematic-debugging` | Structured debug state |
| `git_worktrees` | `superpowers:using-git-worktrees` | Branch isolation |
| `finishing_branch` | `superpowers:finishing-a-development-branch` | Merge/PR guidance |

None are required — the machine runs without them, skipping the gated transitions.

## Repository layout

```
.claude/
  skills/
    jagz-code/
      SKILL.md              # skill definition and state machine
      visualizer/
        server.js           # Node.js HTTP + SSE server
        stop-server.js      # kills the server via .server.pid
        server.test.js      # built-in test runner tests
        index.html          # D3.js live digraph UI
        package.json        # type: module, no dependencies
assets/
  visualizer-screenshot.png
.gitignore
README.md
```
