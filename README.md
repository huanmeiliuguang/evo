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
    E["Freeform Prompt<br>$evo request"] --> F["Check repo, preferences & lexicon"]
    D --> F
    F --> K{"What kind of request?"}
    K -->|"Question"| L1["Answer directly"]
    K -->|"Small change"| H["Give notice, then change"]
    K -->|"Other"| G["Plain-language card<br>with UI sketch"]
    G -->|"User confirms"| I["Execute & verify"]
    H --> I
    I -->|"User corrects & agrees to record"| C4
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
| **4. Domain Solution Anchors** | Vague intuition, overloaded macro verbs (*"top-level design"*, *"sort out the workflow"*), or deep-water domain work needing proven architecture/UX/media paradigms | **Evo Human Glossary + Compiled 1-Line Index (fuzzy lookup via `evo_cli.mjs`, `rg` fallback)** | **`0` at rest** (only top `1–5` matched lines injected on `$evo`, `< 1.5 KB`) |

See [references/rule-adaptation-guide.md](references/rule-adaptation-guide.md) for the full rubric.

### 2. Classify First, Then Decide Whether to Stop

`$evo` works at the start, middle, or end of a prompt. It reads the repo, your personal preference table, and the lexicon first, then acts by request type:

| Your request | What Evo does |
|---|---|
| Question or status check | Answers directly |
| Small, recoverable change with one reasonable reading | States its understanding in one line, makes the change, then reports what changed, how it was checked, and how to undo it |
| UI layout or workflow, business rules, permissions, data, or anything ambiguous | Shows a plain-language confirmation card and waits |

The card covers: what I think you want, **what applies from your past preferences/lessons** (in plain language, shown only when matched so you can see Evo actually recalled them), what you will see (with a sketch for UI work), what is out of scope, what I am guessing, and what you need to decide. Guesses never become requirements. The full technical directive is generated only when you ask for it, switch windows, or delegate to another model.

Deleting or overwriting data, destructive Git, push, deploy, production writes, external messages, and paid actions never count as small changes. "Don't execute yet" means no files change.

`$evo turbo <request>` is advance consent to proceed, including UI changes that carry none of those risks. Combined with a preset or `rules-audit`, it stays read-only.

After you correct it, Evo offers to record the lesson and writes only if you agree, following a 3-tier progression: **1st correction -> personal ledger (`evo-ledger.md`) -> 2nd recurrence -> promote to preferences (`<= 15` rows), glossary, or rules -> recurs after rules -> convert into a code test/check**. Use `node scripts/evo_cli.mjs doctor` to inspect config, preferences budget, pending promotions, and detected AI log roots.

### 3. Six High-Frequency Lifecycle & Ops Presets

Beyond freeform compilation, Evo bundles six on-demand preset protocols for recurring engineering and ops milestones (see [references/lifecycle-presets.md](references/lifecycle-presets.md)). **All six live under the single `$evo` entry point and load only on demand—never polluting `<skills>` with six separate skills (zero body loaded at rest):**

| Explicit Command (EN / ZH Aliases) | Recurring Pain Solved | Read-Only Output (Stops at Confirmation Gate) |
|---|---|---|
| `$evo status` / `evo 状态` | Cold-starting or returning to a repo: unclear progress, tangled branches/worktrees/dirty files, or docs claiming features that don't exist in code | 5-part status sheet: plain-language stage + branch/worktree/dirty classification + `Claim-vs-Code` reconciliation + top gap + next self-contained directive |
| `$evo kickoff` / `evo 立项` | Over-documenting day 0 while missing core invariants, or inheriting a bare repo with no lean contract | Dual mode: minimal greenfield scaffold + Day-1 domain anti-pitfall contracts + Reference Slice directive; or reverse-scan a bare repo into `<= 4 KiB` `AGENTS.md` + `DOMAIN_MAP.md` |
| `$evo checkup` / `evo 体检` | After several iterations: duplicated calculation paths, tangled modules, or zero-consumer legacy shims | 4-axis health & complexity ablation audit (`SSOT` single-writer matrix / import cycles / dead-shim ablation / non-empty gate denominators) + cleanup directive |
| `$evo ops` / `evo 运维` | Verifying whether live production services are healthy, diagnosing anomalies, and isolating root causes | 4-part read-only diagnostic: service state & observed evidence (flagging unverified items) → anomalies & ruled-out paths → root-cause analysis → tiered options (impact & recommended first step) |
| `$evo handoff` / `evo 移交` | Moving to a fresh context window or delegating to another agent without losing constraints or getting fake "done" reports | Stateless 6-element handoff packet (absolute paths & `SHA` + ruled-out dead ends + **Hard Contract vs. Soft Playbook split** + `Receipt-to-Diff` reconciliation template) |
| `$evo closeout` / `evo 收口` | Pre-release finish line: avoiding regressions, UI jargon leaks, stale docs, or stray temporary files | 5-point release preflight (main-path rollback/switch / clean-room zero-jargon UI scan / evidence-tier check / SSOT minimal doc sync / temp file & stale worktree cleanup) + safe commit handoff |

`ops` is strictly read-only. To apply live config, firewall, routing, mount, or service changes after diagnosis, invoke `$evo <specific change>`—or selecting a recommended fix in the same thread shows a confirmation card and stops again.

---

## 3. Example

**Your prompt:** `This entry page is painful to use, please fix it $evo`

**Evo's confirmation card** (excerpt):

```text
What I think you want: make payroll entry easy, without opening a drawer.

What you will see:
 Name     Base pay
 Zhang    [        ]   [Save row]
 Li       [        ]   [Save row]
                       [Save all]

Out of scope: pay calculation and existing data.

My guess: "painful" mainly means having to open a drawer to type a number.

You decide: also enter days worked? I suggest leaving it out for now.
```

---

## 4. Quick Install & Day-0 Setup

### 1. Install the Skill

Clone into your global personal skills directory (available across all repos) or into any repository's `.agents/skills/evo` (for tools such as Claude Code that scan `~/.claude/skills/`, symlink `~/.claude/skills/evo` to the same checkout):

```bash
mkdir -p ~/.agents/skills
git clone https://github.com/huanmeiliuguang/evo.git ~/.agents/skills/evo
```

### 2. Three Zero-Friction Starting Paths

#### Path A: 3-Minute Quick-Start Mining (Recommended if you have local AI logs or Git history)

Evo ships a zero-dependency offline scrubbing miner ([scripts/mine_human_dialogues.py](scripts/mine_human_dialogues.py)), a local fuzzy lookup/doctor/ledger CLI ([scripts/evo_cli.mjs](scripts/evo_cli.mjs)), and a one-command personal lexicon scaffolder ([scripts/build_index.mjs](scripts/build_index.mjs)). The miner scans **Claude Code, Codex, Gemini/Antigravity (including `~/.gemini/antigravity-cli/brain` and Orca-hosted `agy-sessions`), Pi, Cursor, Cline, and Roo Code** session logs (supporting non-destructive `--since auto` incremental runs under `runs/inc_*` and automatic exclusion of machine-dispatched workers), and optionally mines local Git `fix/revert` rework commits via `--git-repos`:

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

1. **Single-Source Compilation & Anti-Bloat Gates ([scripts/build_index.mjs](scripts/build_index.mjs))**
   Human-readable Markdown glossaries are the **sole source of truth**. `node scripts/build_index.mjs` compiles `evo-canonical-index.md` and enforces hard ceilings: `SKILL.md <= 4 KiB`, preferences `<= 15` rows, lexicon `<= 100` entries, and per-entry length caps (`<= 60` trigger chars, `<= 150` contract chars) so entries stay crisp and cannot be bundled into bloated mega-rows.
2. **1-In-1-Out Metabolism & Clear Exits (`$evo learn` + `ledger clean`)**
   Incremental `$evo mine` candidates enter the personal ledger first rather than bulk-writing the lexicon. Before adding a lexicon entry, run `lookup` to merge into an existing synonym row; at the 100-entry cap, trade 1-in-1-out (safety/money/data-loss guards are never first to retire). When a lesson graduates to an automated code check (`promote --to check`), delete the glossary entry; review and clear closed/stale ledger rows with `evo_cli.mjs ledger clean [--apply]`.
3. **Incremental Mining & Rule Deduplication (`--since auto` + `$evo rules-audit`)**
   After major milestones or monthly cycles, run `mine_human_dialogues.py --since auto --out ~/.config/evo/mining_output` (reads `last_mine.json` automatically and writes each incremental batch into `<out>/runs/inc_<timestamp>/` without overwriting prior full shards; explicit `YYYY-MM-DD` / ISO-8601 timestamps also work) to scan only new messages for fresh rework loops, and run `$evo rules-audit` periodically to strip drift between global rules and project `AGENTS.md`.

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
│   ├── commands.md                       # turbo, directive format, learn, mining and audit commands
│   ├── lifecycle-presets.md              # 6 on-demand lifecycle & ops presets (status / kickoff / checkup / ops / handoff / closeout)
│   ├── init-and-mining-guide.md          # Day-0 mining, pure-human extraction & lexicon distillation SOP
│   ├── rule-adaptation-guide.md          # 4-Way Triage Funnel: global rules / project AGENTS.md / code gates
│   └── starter-canonical-index.md        # 40-entry ready-to-use cross-domain starter index & template
├── scripts/
│   ├── evo_cli.mjs                       # Zero-dependency fuzzy lookup, doctor health check & 3-tier correction ledger CLI
│   ├── mine_human_dialogues.py           # Zero-dependency offline miner (7 AI tools + Orca agy-sessions + --since auto + Git rework)
│   └── build_index.mjs                   # Zero-dependency single-source index compiler, --init scaffolder & budget/prefs validator
└── tests/
    ├── test_evo_cli.mjs                  # Automated tests for fuzzy recall, ledger progression, prefs budget & doctor
    └── test_miner.py                     # Automated tests for Orca transcripts, --since auto watermark & secret redaction
```

- **Strict Engine / Personal-Data Separation**: `evo/` contains zero private repo names, hostnames, business data, or hardcoded paths. Your personal lexicon lives independently in `~/.config/evo/` or your own knowledge repo, connected via dynamic lookup.
