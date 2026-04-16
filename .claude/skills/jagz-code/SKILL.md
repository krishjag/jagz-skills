---
name: jagz:code
description: Use when you need full-lifecycle enforcement of a coding task —
  drives the agent through a finite state machine (FSM) from requirements
  through TDD, refactor, review, documentation, and branch integration. Prefer
  over narrower coding skills when the task spans more than one phase of
  development.
---

# Code

Navigate the state machine below. At each decision point, identify and act from exactly one state.

**Rules:**
1. At session start, evaluate `capabilities` — a capability is available if its named skill is currently loaded.
2. Complete **every item** in `checklist` before evaluating `transitions`.
3. Produce **all `outputs`** before transitioning.
4. Evaluate `transitions` top-to-bottom; skip any whose `requires` capability is absent; take the first matching condition.
5. When a state has `apply_principles`, evaluate each listed principle against your work before marking the checklist complete. Fix violations before proceeding.
6. Evaluate all `rules` continuously — they fire independently of state transitions.
7. **Never skip a state. Never invent a transition not listed.**

## State Machine

```json
{
  "initial": "understand_requirements",

  "capabilities": {
    "parallel_agents":      { "skill": "superpowers:dispatching-parallel-agents" },
    "code_review":          { "skill": "superpowers:requesting-code-review" },
    "systematic_debugging": { "skill": "superpowers:systematic-debugging" },
    "git_worktrees":        { "skill": "superpowers:using-git-worktrees" },
    "finishing_branch":     { "skill": "superpowers:finishing-a-development-branch" }
  },

  "tools": {
    "_note": "Non-exhaustive. Detect what is available and use whatever fits the task — these are starting points, not a closed list.",
    "vcs_and_hosting":    "git, gh — branch ops, PR creation, issue linking",
    "browser_automation": "playwright, puppeteer, cypress — UI smoke tests, end-to-end flows",
    "containerization":   "docker, podman — spin up service dependencies for integration testing",
    "http_testing":       "curl, httpie — API smoke tests, endpoint verification",
    "process_management": "pm2, systemd — start/stop background services during integration runs"
  },

  "principles": {
    "YAGNI": "Don't build for hypothetical future requirements. If it's not needed now, don't write it.",
    "KISS":  "Prefer the simplest solution that works. Complexity must justify itself.",
    "DRY":   "Extract duplication only after the third occurrence. Premature abstraction is worse than duplication.",
    "SRP":   "Each function, class, and module has exactly one reason to change.",
    "OCP":   "Open to extension, closed to modification. Add behavior by adding code, not changing existing code.",
    "LSP":   "Subtypes must be substitutable for their base types without altering program correctness.",
    "ISP":   "Prefer small, focused interfaces over large general-purpose ones.",
    "DIP":   "Depend on abstractions, not concretions. High-level modules must not depend on low-level modules.",
    "SEC":   "Check for injection vulnerabilities, auth bypass, data exposure, and insecure dependencies."
  },

  "rules": {
    "max_iterations": {
      "description": "Escalate to human after 5 consecutive entries into the same state",
      "applies_to": ["*"],
      "trigger": "enter_count > 5",
      "action": { "goto": "needs_human_input" }
    },
    "universal_pause": {
      "description": "Early-phase states may pause to ask the user when blocking ambiguity arises. Mid-workflow states (implement and later) should handle ambiguity inline within their checklist rather than restarting from requirements.",
      "applies_to": ["understand_requirements", "explore_codebase", "manage_dependencies", "write_plan"],
      "trigger": "blocking_ambiguity_discovered",
      "action": { "goto": "ask_clarifying_questions" }
    },
    "commit_on_green": {
      "description": "Commit after every successful verify before proceeding to refactor",
      "applies_to": [{ "from": "verify", "when": "all_checks_pass" }],
      "action": "commit_current_changes"
    },
    "commit_on_refactor": {
      "description": "Commit after a clean refactor before proceeding to review or self-review",
      "applies_to": [{ "from": "refactor", "when": "tests_pass_code_is_clean" }],
      "action": "commit_current_changes"
    },
    "on_principle_violation": {
      "description": "When apply_principles finds a violation, fix in place and recheck — do not transition",
      "applies_to": ["*"],
      "trigger": "principle_violation_found",
      "action": "fix_violation_then_recheck_principles"
    },
    "subagent_inherits_machine": {
      "description": "Any dispatched subagent must also navigate this state machine from its entry state",
      "applies_to": ["dispatch_parallel_impl"],
      "trigger": "on_subagent_dispatch",
      "action": "pass_skill_to_subagent"
    },
    "output_must_be_non_empty": {
      "description": "All outputs listed in a state must be non-empty before a transition fires",
      "applies_to": ["*"],
      "trigger": "on_transition",
      "action": "verify_outputs_non_empty_or_stay"
    },
    "report_progress": {
      "description": "Announce the current state on every state transition and record it for the live visualizer",
      "applies_to": ["*"],
      "trigger": "on_enter",
      "action": "announce: 'State: {state_id} — {description}'; write {\"state\": \"{state_id}\", \"description\": \"{description}\"} to .claude/current_state.json at the project root"
    },
    "on_resume": {
      "description": "When resuming an interrupted session, announce current state and remaining checklist items",
      "applies_to": ["*"],
      "trigger": "on_session_resume",
      "action": "announce_current_state_and_remaining_checklist"
    },
    "start_visualizer": {
      "description": "At session start, attempt to launch the live digraph visualizer. Check whether node is available and visualizer/server.js exists in the project root. If both are present and the port is not already occupied, start the server in the background and present the URL to the user. If any condition is not met, skip silently — do not block the workflow.",
      "applies_to": ["understand_requirements"],
      "trigger": "on_first_enter",
      "action": "detect node and visualizer/server.js relative to this SKILL.md; if available start server in background with PROJECT_ROOT set to the current working directory; capture and announce the URL printed to its stdout"
    },
    "stop_visualizer": {
      "description": "At session end, stop the visualizer server if it was started — regardless of how the session terminates (completed, escalated, interrupted, or errored). Silently skip if the server is not running.",
      "applies_to": ["*"],
      "trigger": "on_session_end",
      "action": "run: node visualizer/stop-server.js (relative to this SKILL.md); silently skip if node is unavailable or the script does not exist"
    },
    "assert_only_what_is_verified": {
      "description": "Confident delivery is not the same as verified fact. Any limit, threshold, count, or constraint stated as fact must be derived from direct observation, tool output, or a cited source. If it has not been measured or tested, label it explicitly as a hypothesis — 'I believe...', 'I expect...', or 'untested assumption:' — never present it as known.",
      "applies_to": ["*"],
      "trigger": "before_any_factual_claim",
      "action": "verify_claim_is_observed_or_cited_else_label_as_hypothesis"
    },
    "tdd_evidence_required": {
      "description": "TDD outputs must be verbatim terminal dumps, never prose summaries. failing_test_record must contain the exact test name, the run command, and the complete terminal output showing the failure. passing_test_evidence must contain the same run command and terminal output showing that exact test name in the PASSED section. If either output is a prose description rather than a pasted terminal dump, reject it and re-run.",
      "applies_to": ["write_failing_test", "implement"],
      "trigger": "on_output_produced",
      "action": "reject_if_output_is_prose_not_terminal_dump"
    },
    "no_viable_path_detected": {
      "description": "When forward progress is blocked not by technical difficulty but by a fundamental contradiction in the requirements themselves — no transition can fire, a revised plan cannot resolve it, and the correct next step lies outside the machine's current path — pause, document the contradiction precisely, and escalate to needs_human_input. This is distinct from max_iterations (looping on the same state) and approach_fundamentally_wrong (plan-fixable). Trigger this when: the task as stated cannot be implemented as understood, requirements conflict with each other, the chosen approach exposes an ambiguity that changes what the task actually is, or every available transition leads to a dead end that returns here.",
      "applies_to": ["*"],
      "trigger": "no_transition_can_fire_due_to_requirements_contradiction",
      "action": { "goto": "needs_human_input" }
    }
  },

  "states": {
    "understand_requirements": {
      "description": "Understand what needs to be built",
      "checklist": [
        "Read the task/issue/request in full",
        "Identify the expected behavior and success criteria",
        "Identify constraints (language, framework, performance, compatibility)",
        "Identify what is explicitly out of scope"
      ],
      "outputs": ["requirements_summary"],
      "transitions": [
        { "when": "all_requirements_clear",           "goto": "explore_codebase" },
        { "when": "requirements_unclear_or_ambiguous","goto": "ask_clarifying_questions" }
      ]
    },

    "ask_clarifying_questions": {
      "description": "Resolve ambiguity before proceeding",
      "checklist": [
        "List every unclear point as a numbered question",
        "Ask the user — one message, all questions at once",
        "Record the answers"
      ],
      "outputs": ["clarification_notes"],
      "transitions": [
        { "when": "all_questions_answered", "goto": "understand_requirements" }
      ]
    },

    "explore_codebase": {
      "description": "Build a map of relevant existing code",
      "checklist": [
        "If this is a greenfield project with no existing code, note that and skip the file-reading items below",
        "Identify files and modules relevant to the task",
        "Read each relevant file",
        "Note existing patterns, conventions, and abstractions to follow",
        "Note any code that will need to change",
        "If the task requires understanding an external API or spec, fetch and read the relevant documentation now",
        "Identify whether the task requires libraries not currently in the project"
      ],
      "outputs": ["codebase_context"],
      "transitions": [
        { "when": "is_new_project",            "goto": "setup_project" },
        { "when": "new_dependencies_required", "goto": "manage_dependencies" },
        { "when": "relevant_code_understood",  "goto": "write_plan" }
      ]
    },

    "manage_dependencies": {
      "description": "Install or update dependencies required by the task",
      "checklist": [
        "Identify each library or tool the task requires that is not in the project",
        "Add each dependency using the project's package manager",
        "Verify each dependency installs without conflict",
        "Confirm all new dependencies are recorded in the project manifest",
        "Verify a .gitignore (or equivalent) exists and excludes build artifacts — add one if missing"
      ],
      "outputs": ["dependency_changes"],
      "transitions": [
        { "when": "dependencies_resolved", "goto": "write_plan" }
      ]
    },

    "setup_project": {
      "description": "Bootstrap a new project — scaffold, initialize VCS, configure build artifacts exclusion",
      "checklist": [
        "Create the project using the appropriate generator or scaffold tool (e.g. dotnet new, npm init, cargo init)",
        "Initialize a git repository if one does not exist",
        "Add a .gitignore appropriate for the language and build system before the first commit",
        "Verify the project builds or starts cleanly from the scaffold",
        "Record the generated project structure as the codebase_context output"
      ],
      "outputs": ["codebase_context"],
      "transitions": [
        { "when": "new_dependencies_required", "goto": "manage_dependencies" },
        { "when": "project_scaffolded",        "goto": "write_plan" }
      ]
    },

    "write_plan": {
      "description": "Break the task into ordered implementation steps",
      "checklist": [
        "List every file that will be created or modified",
        "Write an ordered list of atomic implementation steps",
        "Verify the plan covers all requirements",
        "Verify the plan follows existing codebase patterns"
      ],
      "apply_principles": ["YAGNI", "KISS"],
      "outputs": ["implementation_plan"],
      "transitions": [
        { "when": "plan_has_independent_subtasks",              "requires": "parallel_agents", "goto": "dispatch_parallel_impl" },
        { "when": "plan_warrants_branch_isolation",             "requires": "git_worktrees",   "goto": "isolate_in_worktree" },
        { "when": "planning_reveals_requirements_contradiction",                                "goto": "understand_requirements" },
        { "when": "plan_covers_all_requirements",                                               "goto": "write_failing_test" }
      ]
    },

    "isolate_in_worktree": {
      "description": "Set up an isolated git worktree for this feature branch",
      "checklist": [
        "Invoke superpowers:using-git-worktrees skill",
        "Confirm worktree is created and active"
      ],
      "outputs": ["worktree_path"],
      "transitions": [
        { "when": "worktree_ready", "goto": "write_failing_test" }
      ]
    },

    "dispatch_parallel_impl": {
      "description": "Dispatch independent sub-tasks as parallel agents, each following this state machine",
      "checklist": [
        "Invoke superpowers:dispatching-parallel-agents skill",
        "Split plan into independent task groups with no shared state",
        "Pass this skill to each subagent so they follow the same state machine",
        "Dispatch one agent per independent group",
        "Confirm each subagent's result includes failing_test and implementation_code outputs (TDD evidence)",
        "Collect and merge results"
      ],
      "outputs": ["parallel_results"],
      "transitions": [
        { "when": "all_agents_completed", "goto": "verify" }
      ]
    },

    "write_failing_test": {
      "description": "Write a test that specifies the next behavior to implement (RED)",
      "checklist": [
        "Pick the next unimplemented requirement from the plan — exactly one, not a suite",
        "Write a single test that captures that exact behavior",
        "Run the test suite and paste the verbatim terminal output — do not paraphrase",
        "Confirm the pasted output shows exactly 1 new failure matching the new test name, all other tests passing",
        "Record failing_test_record: { test_name: <exact identifier>, run_command: <exact command>, terminal_output: <pasted verbatim> }"
      ],
      "outputs": ["failing_test_record"],
      "transitions": [
        { "when": "new_test_fails_others_pass", "goto": "implement" },
        { "when": "test_already_passes",        "goto": "ERROR_test_must_fail_first" }
      ]
    },

    "ERROR_test_must_fail_first": {
      "description": "The test already passes — it does not specify new behavior",
      "checklist": [
        "Delete or revise the test so it targets unimplemented behavior",
        "Re-run to confirm it now fails"
      ],
      "outputs": [],
      "transitions": [
        { "when": "test_now_fails", "goto": "implement" }
      ]
    },

    "implement": {
      "description": "Write the minimal code to make the failing test pass (GREEN)",
      "checklist": [
        "Write only the code needed to make the failing test pass",
        "Do not add unrequested features or gold-plating",
        "Run failing_test_record.run_command and paste the verbatim terminal output — do not paraphrase",
        "Confirm the pasted output shows failing_test_record.test_name in the PASSED section",
        "Record passing_test_evidence: { test_name: <same as failing_test_record.test_name>, run_command: <same command>, terminal_output: <pasted verbatim> }"
      ],
      "apply_principles": ["YAGNI", "KISS", "SRP", "SEC"],
      "outputs": ["implementation_code", "passing_test_evidence"],
      "transitions": [
        { "when": "tests_failing_in_unexpected_way", "requires": "systematic_debugging", "goto": "invoke_debugging" },
        { "when": "approach_fundamentally_wrong",                                          "goto": "write_plan" },
        { "when": "all_tests_pass",                                                        "goto": "verify" },
        { "when": "tests_still_failing",                                                   "goto": "implement" }
      ]
    },

    "invoke_debugging": {
      "description": "Invoke systematic debugging to diagnose unexpected failures",
      "checklist": [
        "Invoke superpowers:systematic-debugging skill",
        "Identify and fix the root cause",
        "Run the full test suite"
      ],
      "outputs": ["debug_findings"],
      "transitions": [
        { "when": "root_cause_fixed", "goto": "implement" }
      ]
    },

    "needs_human_input": {
      "description": "Escalation state — the machine cannot proceed without human guidance",
      "checklist": [
        "Identify where the block originates: requirements level (the task as stated is contradictory or infeasible), plan level (the approach is wrong but requirements are valid), or implementation level (the code is not working but the direction is correct) — state this explicitly before asking",
        "Summarize what has been tried and why it is not working",
        "Ask the user a specific, concrete question",
        "Record the answer"
      ],
      "outputs": ["human_guidance"],
      "transitions": [
        { "when": "guidance_reveals_requirements_need_revision", "goto": "understand_requirements" },
        { "when": "guidance_reveals_plan_needs_revision",        "goto": "write_plan" },
        { "when": "guidance_received",                           "goto": "implement" }
      ]
    },

    "verify": {
      "description": "Run all automated checks to confirm correctness",
      "checklist": [
        "Run the full test suite",
        "Run type checker (if applicable)",
        "Run linter (if applicable)",
        "Check test coverage meets project minimum (if defined)",
        "Run integration tests (if applicable)",
        "Confirm no regressions in existing tests"
      ],
      "outputs": ["verification_results"],
      "transitions": [
        { "when": "all_checks_pass", "goto": "verify_integration" },
        { "when": "any_check_fails", "goto": "implement" }
      ]
    },

    "verify_integration": {
      "description": "Validate behavior against real infrastructure or external APIs if available",
      "checklist": [
        "Identify whether a real integration target exists (staging env, sandbox API, local service, live endpoint)",
        "If available: run the application against the real target and exercise the primary flow end-to-end",
        "If not available: explicitly document what remains untested against real infrastructure and why",
        "Note any behavior that differs from unit test results"
      ],
      "outputs": ["integration_findings"],
      "transitions": [
        { "when": "integration_passed_or_gap_documented", "goto": "refactor" },
        { "when": "integration_revealed_bugs",            "goto": "implement" }
      ]
    },

    "refactor": {
      "description": "Improve code quality without changing behavior (REFACTOR)",
      "checklist": [
        "Remove duplication",
        "Improve naming clarity",
        "Simplify logic where possible",
        "Run the full test suite to confirm behavior unchanged"
      ],
      "apply_principles": ["DRY", "SRP", "OCP", "LSP", "ISP", "DIP", "KISS", "SEC"],
      "outputs": ["refactored_code"],
      "transitions": [
        { "when": "tests_pass_code_is_clean",              "requires": "code_review", "goto": "request_code_review" },
        { "when": "tests_pass_code_is_clean_no_code_review",                           "goto": "self_review" },
        { "when": "tests_broke_during_refactor",                                        "goto": "implement" }
      ]
    },

    "request_code_review": {
      "description": "Request a formal code review before self-review",
      "checklist": [
        "Invoke superpowers:requesting-code-review skill",
        "Address all blocking feedback",
        "Re-run full test suite after addressing feedback"
      ],
      "outputs": ["review_feedback"],
      "transitions": [
        { "when": "review_approved_or_feedback_addressed", "goto": "self_review" }
      ]
    },

    "self_review": {
      "description": "Verify the implementation meets all original requirements",
      "checklist": [
        "Re-read the original requirements",
        "Check each requirement is addressed by the implementation",
        "Check for edge cases not yet covered by tests",
        "For each gap found, classify it explicitly: MUST_FIX (incorrect behavior, missing requirement) or ACCEPTED_LIMITATION (out of scope, explicitly deferred, infeasible) — never leave a gap unclassified"
      ],
      "apply_principles": ["YAGNI", "KISS", "DRY", "SRP", "OCP", "LSP", "ISP", "DIP", "SEC"],
      "outputs": ["review_notes"],
      "transitions": [
        { "when": "all_requirements_met_no_issues", "goto": "update_documentation" },
        { "when": "gaps_classified_must_fix",       "goto": "write_failing_test" },
        { "when": "gaps_classified_all_accepted",   "goto": "document_limitations" }
      ]
    },

    "document_limitations": {
      "description": "Record accepted gaps as explicit known limitations rather than silent omissions",
      "checklist": [
        "List each accepted limitation by name",
        "For each: state why it is accepted (not requested, explicitly deferred, or infeasible within scope)",
        "Verify no accepted limitation silently affects the correctness of what was built",
        "Add each limitation to the completion summary and to an inline comment or doc at the relevant call site"
      ],
      "outputs": ["limitations_record"],
      "transitions": [
        { "when": "limitations_documented", "goto": "update_documentation" }
      ]
    },

    "update_documentation": {
      "description": "Update documentation to reflect the changes made",
      "checklist": [
        "Update README or relevant docs if public API or behavior changed",
        "Add or update inline comments for non-obvious logic",
        "Update type signatures, JSDoc, or docstrings if applicable",
        "Verify no documentation references removed or renamed code"
      ],
      "outputs": ["documentation_updates"],
      "transitions": [
        { "when": "documentation_current", "goto": "done" }
      ]
    },

    "done": {
      "description": "Implementation complete",
      "checklist": [
        "Write a summary: which files changed and what was added/modified",
        "List which tests now pass that previously failed",
        "Note any known limitations or recommended follow-up work"
      ],
      "outputs": ["completion_summary"],
      "transitions": [
        { "when": "work_ready_to_integrate", "requires": "finishing_branch", "goto": "finish_branch" },
        { "when": "work_complete",                                             "goto": null }
      ]
    },

    "finish_branch": {
      "description": "Integrate the completed work via PR, merge, or cleanup",
      "checklist": [
        "Invoke superpowers:finishing-a-development-branch skill"
      ],
      "outputs": ["integration_complete"],
      "transitions": [
        { "when": "integration_complete", "goto": null }
      ]
    }
  }
}
```
