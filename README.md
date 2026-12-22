# Evo (Theory of Evolution, `ToE`)

**English** | [简体中文](README.zh-CN.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

> **Turn your painful human-AI rework loops into an evolving personal Canonical Lexicon and zero-bloat Prompt Compiler.**

---

## 1. Philosophy: Why Do We Need "Theory of Evolution (`ToE`)"?

Once code generation and multi-agent concurrency become abundant, heavy AI users run into the exact same wall: **even with nearly unlimited tokens, you still end up stuck in 5–6 rounds of back-and-forth with an AI on the same problem—and the code gets messier with every patch.**

After auditing thousands of real human-AI engineering sessions, we found three recurring traps that cap collaboration quality:

1. **The Colloquial Ambiguity Trap**
   Humans spot symptoms effortlessly by intuition, yet describe them in everyday shorthand: *"don't miscalculate payouts"*, *"one missing bank card shouldn't block the whole payroll batch"*, *"do a top-level design"*, *"the character's face drifts when it blinks at second 6"*.
   Inside an LLM's probability space, casual phrasing maps to dozens of mediocre or outright broken local patches. By contrast, a precise **Canonical Term**—such as `Principal-Bonus FIFO Bucketing`, `Ingest-Then-Flag & Alert-by-Exception`, or `First-Last Frame Conditioning`—acts as a high-dimensional coordinate compressed from decades of industry lessons. Naming it in a few tokens immediately locks in the mature architecture pattern and its forbidden anti-patterns.

2. **The Textbook Amnesia Trap**
   If *Vocabulary is Capability*, why not just memorize a pre-made computer science or production glossary?
   In practice, it almost never sticks. **External terminology without lived pain cannot be recalled when a new problem strikes.** A lexicon that builds real muscle memory must put **your own raw colloquial triggers and rejection phrases** in the left column, welded directly to the industry-standard `Canonical Term` in the right column.

3. **The Prompt Bloat & Robotic Overfitting Trap**
   Once people taste the benefit of capturing lessons, they fall into trap #3: **stuffing every post-mortem, habit, and dozens of engineering concepts into global `CLAUDE.md` / `AGENTS.md` files or an always-on mega-skill.**
   The fallout is immediate:
   - Injecting 20–30 KB of rules before you even say hello causes severe **Context Rot** and token waste;
   - The AI turns into a jargon-reciting parrot, force-fitting heavyweight architecture terms onto a one-line button tweak;
   - Global rules, repo `AGENTS.md`, and skills duplicate and contradict one another.

**Evo (Theory of Evolution, `ToE`)** breaks all three traps at once: **mine raw ore from your own conversation history, filter it through a 4-way "natural selection" triage funnel, keep `0` ambient context overhead during normal work, compile vague intuition into repo-grounded engineering directives only when explicitly invoked, and evolve continuously in production.**

---

## 2. Core Architecture: The Evolution Loop & 4-Way Triage Model

```mermaid
flowchart LR
    A["Local AI Session Logs<br>(Claude / Codex / Gemini / Pi)"] -->|"1. Mine (mine)"| B["Pure-Human Pain Prompts<br>& Multi-Turn Rework Loops"]
    B -->|"2. 4-Way Triage"| C1["Deterministic Red Lines<br>-> Code Lint / Test Gates"]
    B --> C2["Always-On Collaboration Habits<br>-> Global User Rules (<12KB)"]
    B --> C3["Repo-Specific Facts & Commands<br>-> Project AGENTS.md (3-4KB)"]
    B --> C4["Vague Symptoms -> Solution Anchors<br>-> Evo Personal Lexicon"]
    C4 -->|"Single-Source Compile (build_index)"| D["1-Line Compact Index<br>(canonical-index.md)"]
    E["Freeform Prompt<br>$evo request / $evo turbo request"] -->|"Dynamic Index Lookup"| D
    D --> F{"Verify Repo Facts & rg Terms<br>Eligible for turbo fast-path?"}
    F -->|"Default or Downgraded"| G["Output Self-Contained Directive<br>Stop at Confirmation Gate"]
    F -->|"Eligible"| H["Print Locked Contract Header"]
    G -->|"User Confirms"| I["Execute & Verify"]
    H -->|"Run Local Reversible Edit Directly"| I
    I -->|"New Real-World Lesson ($evo learn)"| C4
    O["$evo ops"] --> P["Read-Only Inspection<br>4-Part Diagnostic Sheet"]
    P --> Q["Stop at Confirmation Gate<br>Wait for User Fix Selection"]
```

### 1. Rule-System Adaptation: The 4-Way Triage Funnel

Evo refuses to dump every lesson into a glossary. Every pattern mined from past sessions passes through four filters so each lands in its proper home:

| Lesson Type | Decision Criterion | Proper Destination | Ambient Token Cost |
|---|---|---|---|
| **1. Deterministic Red Lines** | Can be expressed as a true/false check via regex, AST, SQL, or test assertion | **Code Tests / Lint / Repo Contract Scripts** (retired from prose docs) | `0` |
| **2. Cross-Project Habits** | Domain-agnostic behavioral boundaries needed before every conversation (e.g., read-only exploration, recommendation-first, never overwrite manual edits) | **User Global Rules** (`~/.codex/AGENTS.md`, `~/.claude/CLAUDE.md`, `~/.gemini/GEMINI.md`) | Tiny & constant (target `< 12 KB`) |
| **3. Project-Specific Deltas** | Repo-only directory ownership, real risk exceptions, and verification commands | **Project Root `AGENTS.md`** (inherits global defaults with zero duplication) | Minimal (target `3–4 KB`) |
| **4. Domain Solution Anchors** | Vague intuition, overloaded macro verbs (*"top-level design"*, *"sort out the workflow"*), or deep-water domain work needing proven architecture/UX/media paradigms | **Evo Human Glossary + Compiled 1-Line Index (queried via `rg` on demand)** | **`0` at rest** (only `1–3` matched lines injected on `$evo`, `< 1.5 KB`) |

See [references/rule-adaptation-guide.md](references/rule-adaptation-guide.md) for the full rubric.

### 2. Confirmation Gate by Default & Explicit `$evo turbo`

`agents/openai.yaml` sets `allow_implicit_invocation: false`. `$evo` works at the start, middle, or end of a prompt, with attached screenshots, or alongside explicit writer/reviewer model requests. Both modes compile read-only first: resolve the index, check the current repo's `AGENTS.md` and target code, and pick `1–3` relevant `Canonical Terms` via `rg`. Straightforward requests stay plain—never force jargon. When asked only to update a directive, Evo refreshes the code block directly.

| Invocation | Behavior After Compilation |
|---|---|
| `$evo <request>` | Outputs concept mapping & pitfalls, a self-contained directive code block, and a mandatory confirmation gate. Reply to execute in the current session, tweak it, or paste the block into another window/agent. |
| `$evo turbo <request>` | Mode A freeform requests only. Prints a compact **Locked Contract Header** (matched terms, core contract, explicit non-goals, verifiable acceptance criteria), executes local reversible changes in the current workspace, runs verification, and reports actual diffs and evidence. |

`turbo` **fails closed** (downgrades to standard confirmation) whenever it encounters production or remote writes, destructive data or Git actions (`reset --hard`, `push`, remote edits), public publishing, external messages, significant cost, material ambiguity, conflicts with uncommitted manual edits, out-of-workspace writes, or irreversible actions.

Combining `turbo` with any of the six presets (or aliases) or `rules-audit` explains the downgrade and runs the standard read-only output with a confirmation gate. Combining `turbo` with `init`, `mine`, or `learn` stops and asks you to use the base command.

- `$evo Replace internal field names in Settings errors with user-friendly messages` → Compiles the directive and stops for confirmation.
- `$evo turbo Replace internal field names in Settings errors with user-friendly messages` → If eligible, prints the locked contract header, updates copy, verifies, and reports evidence.
- `$evo turbo Restart the production service` → Involves production writes; downgrades to standard confirmation gate.

### 3. Six High-Frequency Lifecycle & Ops Presets

Beyond freeform compilation, Evo bundles six on-demand preset protocols for recurring engineering and ops milestones (see [references/lifecycle-presets.md](references/lifecycle-presets.md)). **All six live under the single `$evo` entry point and load only on demand—never polluting `<skills>` with six always-loaded skills (`0 B` ambient cost):**

| Explicit Command (EN / ZH Aliases) | Recurring Pain Solved | Read-Only Output (Stops at Confirmation Gate) |
|---|---|---|
| `$evo status` / `evo 状态` | Cold-starting or returning to a repo: unclear progress, tangled branches/worktrees/dirty files, or docs claiming features that don't exist in code | 5-part status sheet: plain-language stage + branch/worktree/dirty classification + `Claim-vs-Code` reconciliation + top gap + next self-contained directive |
| `$evo kickoff` / `evo 初始化` | Over-documenting day 0 while missing core invariants, or inheriting a bare repo with no lean contract | Dual mode: minimal greenfield scaffold + Day-1 domain anti-pitfall contracts + Reference Slice directive; or reverse-scan a bare repo into `<= 4 KiB` `AGENTS.md` + `DOMAIN_MAP.md` |
| `$evo checkup` / `evo 体检` | After several iterations: duplicated calculation paths, tangled modules, or zero-consumer legacy shims | 4-axis health & complexity ablation audit (`SSOT` single-writer matrix / import cycles / dead-shim ablation / non-empty gate denominators) + cleanup directive |
| `$evo ops` / `evo 运维` | Verifying whether live production services are healthy, diagnosing anomalies, and isolating root causes | 4-part read-only diagnostic: service state & observed evidence (flagging unverified items) → anomalies & ruled-out paths → root-cause analysis → tiered options (impact & recommended first step) |
| `$evo handoff` / `evo 移交` | Moving to a fresh context window or delegating to another agent without losing constraints or getting fake "done" reports | Stateless 6-element handoff packet (absolute paths & `SHA` + ruled-out dead ends + **Hard Contract vs. Soft Playbook split** + `Receipt-to-Diff` reconciliation template) |
| `$evo closeout` / `evo 收口` | Pre-release finish line: avoiding regressions, UI jargon leaks, stale docs, or stray temporary files | 5-point release preflight (main-path rollback/switch / clean-room zero-jargon UI scan / evidence-tier check / SSOT minimal doc sync / temp file & stale worktree cleanup) + safe commit handoff |

`ops` is strictly read-only. To apply live config, firewall, routing, mount, or service changes after diagnosis, invoke `$evo <specific change>`—or selecting a recommended fix in the same thread automatically transitions into Mode A to compile appropriate safety guardrails and stop at a confirmation gate.

---

## 3. Live Compilation Examples (Before → `$evo` → Compiled Directive)

### Example 1: Multi-Branch Enterprise Form & Batch Processing

**Your raw prompt:**
```text
$evo I want to redesign the monthly store performance and staffing form. The cards are huge and unreadable, a single new hire missing a bank card freezes the entire payroll batch, and I don't want branch managers seeing the total bonus pool cap or they'll spend right up to the limit.
```

**`$evo` compiled output:**
> **Concept Anchors & Pitfalls:**
> - **High-Density Data Grid Ergonomics & Progressive Disclosure**: stops the AI from wrapping operational tables in oversized marketing cards that fit 3 rows per screen;
> - **Partial-Success Isolation, Ingest-Then-Flag & Alert-by-Exception**: stops the AI from making every column `NOT NULL` or wrapping all branches in one transaction that deadlocks on a single missing field;
> - **Anti-Gaming Role-Scoped Information Disclosure**: stops the backend API from leaking cap totals and remaining headroom to branch-level responses.
>
> ```markdown
> [Aligned Directive] Refactor Monthly Branch Staffing & Performance Entry (grounded in current repo):
> 1. Core Engineering Contracts:
>    - High-Density Data Grid Ergonomics: replace oversized cards with a compact table using sticky header + frozen employee column, `tabular-nums` alignment for currency, and Progressive Disclosure (fold confirmed/clean rows and low-frequency manual override columns by default).
>    - Partial-Success Isolation + Ingest-Then-Flag: isolate batch readiness per branch/employee so one incomplete store never blocks finished stores; classify late-arriving fields (bank card) as soft-missing (persist submitted data in "recorded / pending document" state with a dedicated top-up slot) and enforce Alert-by-Exception (highlight only real deltas; allow frontline explanations escalated to HQ).
>    - Anti-Gaming Role-Scoped Disclosure: strip bonus pool caps and remaining balance at the API response layer for branch roles (return only boolean `within_cap / exceeded`); expose full pool totals and auditable override escape hatches to HQ reviewers only (recording before/after/actor snapshots).
>    - UI Copy Isolation: use plain operational language in all store/HR labels, prompts, and errors—zero internal field names or engineering jargon.
> 2. Explicit Non-Goals:
>    - Do not introduce a custom formula DSL or alter historical locked payroll snapshots.
> 3. Verification & Acceptance Criteria:
>    - Add concurrent fixtures ("Store A complete", "Store B 1 employee missing bank card", "Store C exceeds bonus cap") verifying Store A advances independently, Store B persists and tops up cleanly, branch network responses leak zero cap values, plus desktop screenshot review of above-the-fold density.
> ```
>
> Proceed with this aligned directive in the current session? (Reply "execute" to start / reply with adjustments / or copy the block to another window)

---

### Example 2: AIGC Character Video & Voiceover Pipeline

**Your raw prompt:**
```text
$evo Character video test runs are way too slow, the mascot's face mutates when it blinks and turns around at 6s, and our carefully corrected domain terms in the voiceover get mispronounced again after passing through the video model.
```

**`$evo` compiled output:**
> **Concept Anchors & Pitfalls:**
> - **Proxy-First Iterative Rendering & Quality-Gated Upscaling** + **Zero-VRAM Recipe Preflight**: prevents burning GPU hours on full-resolution upscaling during test loops;
> - **First-Last Frame Conditioning & Prior-Reset Guard**: prevents single-keyframe I2V from snapping back to generic photorealistic priors during occlusions/blinks;
> - **Authoritative Audio & Passthrough Remux**: locks the verified TTS track as sole audio truth and remuxes losslessly (`-c:a copy`) instead of letting the video model re-synthesize speech.
>
> *(Outputs self-contained directive block + stops at confirmation gate)*

---

## 4. Quick Install & Day-0 Setup

### 1. Install the Skill

Clone into your global personal skills directory (available across all repos) or into any repository's `.agents/skills/evo`:

```bash
mkdir -p ~/.agents/skills
git clone https://github.com/huanmeiliuguang/evo.git ~/.agents/skills/evo
```

### 2. Three Zero-Friction Starting Paths

#### Path A: 3-Minute Quick-Start Mining (Recommended if you have local AI logs or Git history)

Evo ships a zero-dependency offline scrubbing miner ([scripts/mine_human_dialogues.py](scripts/mine_human_dialogues.py)) and a one-command personal lexicon scaffolder ([scripts/build_index.mjs](scripts/build_index.mjs)). The miner scans **Claude Code, Codex, Gemini/Antigravity, Pi, Cursor, Cline, and Roo Code** session logs (supporting per-message ISO-8601 `--since` filtering and automatic exclusion of single-turn machine-dispatched workers), and optionally mines local Git `fix/revert` rework commits via `--git-repos`:

```bash
# 1. Scaffold your editable personal lexicon in 1 second (defaults to ~/.config/evo/knowledge, physically isolated from the engine)
node ~/.agents/skills/evo/scripts/build_index.mjs --init

# 2. Mine & scrub local dialogues offline (optional --git-repos <code-root> adds Git rework hotspots)
python3 ~/.agents/skills/evo/scripts/mine_human_dialogues.py \
  --out ~/.config/evo/mining_output \
  --git-repos ~/Projects

# 3. Invoke inside your AI agent: reads only the <30 KB quick_start_pack.md to distill your initial personal lexicon in ~3 minutes
$evo init
```

- **Want a full deep dive?** Once you've seen Quick-Start in action, run `$evo mine --full` to read all `pure_human_shards/` slices. See [references/init-and-mining-guide.md](references/init-and-mining-guide.md).

#### Path B: Sparse History? Scaffold First & Grow as You Work

Even on a brand-new machine with zero chat logs, running `node ~/.agents/skills/evo/scripts/build_index.mjs --init` turns the 40 universal starter seeds into your editable personal Markdown glossary and wires up `~/.config/evo/config.json`. Every time you win a tough debugging or design tug-of-war, run `$evo learn` to fold your own phrasing into the lexicon.

#### Path C: Zero-Config Instant Trial (Starter Seed Fallback)

Right after cloning—without running a single setup script—you can invoke `$evo <request>` or `$evo status`. When no personal lexicon is found, Evo falls back automatically to the built-in **40-entry cross-domain starter index** ([references/starter-canonical-index.md](references/starter-canonical-index.md)).

---

## 5. Continuous Evolution & Anti-Rot Safeguards

A living lexicon decays quickly if it only grows or gets edited in two places. Evo enforces three safeguards:

1. **Single-Source Compilation ([scripts/build_index.mjs](scripts/build_index.mjs))**
   Human-readable Markdown glossaries are the **sole source of truth**. The agent-facing `evo-canonical-index.md` is compiled deterministically by `node scripts/build_index.mjs` (supports `--check` for CI/repo contracts: validates `#L` anchors, duplicate IDs, and `SKILL.md <= 4 KB`).
2. **Merge Synonyms Before Adding Entries (`$evo learn`)**
   When capturing a new lesson via `$evo learn`, if the underlying mechanism already exists under different wording, **append the new colloquial trigger to the existing entry** instead of creating a duplicate—raising recall without bloating index size.
3. **Incremental Mining & Rule Deduplication (`--since` + `$evo rules-audit`)**
   After major milestones or monthly cycles, run `mine_human_dialogues.py --since YYYY-MM-DD` (or an exact ISO-8601 timestamp) to scan only new messages for fresh rework loops, and run `$evo rules-audit` periodically to strip drift between global rules and project `AGENTS.md`.

---

## 6. Repository Layout & Privacy Isolation

```text
evo/
├── SKILL.md                              # Explicit compiler core protocol (strictly <= 4 KB, 0 ambient load)
├── README.md                             # Main English README (this file)
├── README.{zh-CN,fr,de,ja,ko}.md         # Chinese / French / German / Japanese / Korean READMEs
├── LICENSE                               # MIT License
├── agents/
│   └── openai.yaml                       # Explicit invocation lock (allow_implicit_invocation: false)
├── references/
│   ├── lifecycle-presets.md              # 6 on-demand lifecycle & ops presets (status / kickoff / checkup / ops / handoff / closeout)
│   ├── init-and-mining-guide.md          # Day-0 mining, pure-human extraction & lexicon distillation SOP
│   ├── rule-adaptation-guide.md          # 4-Way Triage Funnel: global rules / project AGENTS.md / code gates
│   └── starter-canonical-index.md        # 40-entry ready-to-use cross-domain starter index & template
└── scripts/
    ├── mine_human_dialogues.py           # Zero-dependency offline miner (7 AI tools + per-message --since + Git rework fallback)
    └── build_index.mjs                   # Zero-dependency single-source index compiler, --init scaffolder & budget/anchor validator
```

- **Strict Engine / Personal-Data Separation**: `evo/` contains zero private repo names, hostnames, business data, or hardcoded paths. Your personal lexicon lives independently in `~/.config/evo/` or your own knowledge repo, connected via dynamic lookup.
