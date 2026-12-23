# Evo (Evolutionstheorie · Theory of Evolution, `ToE`)

[English](README.md) | [简体中文](README.zh-CN.md) | [Français](README.fr.md) | **Deutsch** | [日本語](README.ja.md) | [한국어](README.ko.md)

> Das Standardverhalten hat sich geändert. Aktueller Stand: [englische README](README.md).

> **Verwandle schmerzhafte Mensch-KI-Nachbesserungsschleifen in ein mitwachsendes persönliches Fachlexikon und einen Prompt-Compiler ohne Kontext-Ballast.**

---

## 1. Leitgedanke: Warum brauchen wir „Theory of Evolution (`ToE`)“?

Sobald Codegenerierung und parallele Multi-Agenten-Workflows alltäglich werden, stoßen intensive KI-Nutzer gegen dieselbe Wand: **Selbst mit nahezu unbegrenztem Token-Budget steckt man immer wieder 5–6 Runden lang an demselben Problem fest – und jeder Patch macht das System unübersichtlicher.**

Die Auswertung tausender realer Mensch-KI-Sitzungen zeigt **drei wiederkehrende Fallen**:

1. **Die Alltagsformulierungs-Falle (Colloquial Ambiguity Trap)**
   Menschen spüren intuitiv sofort, wenn etwas nicht stimmt, beschreiben Symptome aber umgangssprachlich: *„nicht falsch abrechnen“*, *„eine fehlende Kontonummer darf nicht die gesamte Lohnrunde blockieren“*, *„mach mal ein Top-Level-Design“*, *„beim Blinzeln in Sekunde 6 verändert sich das Gesicht der Figur“*.
   Im Wahrscheinlichkeitsraum eines LLM führen solche Sätze zu Dutzenden mittelmäßiger Flicklösungen. Ein präziser **kanonischer Fachbegriff (`Canonical Term`)** – etwa `Principal-Bonus FIFO Bucketing`, `Ingest-Then-Flag & Alert-by-Exception` oder `First-Last Frame Conditioning` – kondensiert Jahrzehnte industrieller Erfahrung auf wenige Token und verriegelt sofort das richtige Architekturmuster samt verbotener Anti-Patterns.

2. **Die Lehrbuch-Amnesie-Falle (Textbook Amnesia Trap)**
   Wenn *Vokabular gleich Leistungsfähigkeit* ist, reicht es dann, ein fertiges Informatik-Glossar auswendig zu lernen?
   In der Praxis kaum. **Fremde Fachbegriffe ohne eigenen Schmerzpunkt lassen sich im Ernstfall nicht abrufen.** Ein Lexikon mit echtem Muskelgedächtnis trägt links **deine eigenen spontanen Alltags- und Zurückweisungsformulierungen** und schweißt sie rechts an den branchenüblichen `Canonical Term`.

3. **Die Prompt-Aufblähungs- und Überanpassungs-Falle (Prompt Bloat & Robotic Overfitting Trap)**
   Der dritte Fehler entsteht, sobald man alles festhalten will: **Jede Lektion, jede Gewohnheit und Dutzende Architekturbegriffe landen in globalen `CLAUDE.md` / `AGENTS.md`-Dateien oder in einem dauerhaft aktiven Mega-Skill.**
   Die Folgen sind gravierend:
   - 20–30 KB Regeltext vor der ersten Frage erzeugen massiven **Context Rot** (Aufmerksamkeitsverlust) und Token-Verschwendung;
   - Die KI plappert mechanisch Architektur-Buzzwords herunter – selbst bei einer winzigen Button-Korrektur;
   - Globale Regeln, Projekt-`AGENTS.md` und Skills duplizieren und widersprechen sich.

**Evo (`ToE`)** durchbricht alle drei Fallen gleichzeitig: **Rohmaterial aus deinen eigenen Gesprächslogs schürfen, über einen 4-Wege-Triage-Trichter sauber einordnen, im Normalbetrieb `0` Kontext-Overhead halten, vage Intuition nur bei explizitem Aufruf in repo-verankerte Anweisungen kompilieren und im Alltag kontinuierlich weiterentwickeln.**

---

## 2. Kernarchitektur: Evolutionsschleife & 4-Wege-Triage

```mermaid
flowchart LR
    A["Lokale KI-Sitzungslogs<br>(Claude / Codex / Gemini / Pi)"] -->|"1. Mining (mine)"| B["Reine Nutzer-Prompts<br>& Nachbesserungsschleifen"]
    B -->|"2. 4-Wege-Triage"| C1["Deterministische Regeln<br>-> Lint / Test-Gates im Code"]
    B --> C2["Projektübergreifende Disziplin<br>-> Globale Regeln (<12 KB)"]
    B --> C3["Repo-Fakten & Prüfbefehle<br>-> Projekt-AGENTS.md (3-4 KB)"]
    B --> C4["Vage Symptome -> Lösungsanker<br>-> Evo-Fachlexikon"]
    C4 -->|"Single-Source-Compile (build_index)"| D["Kompakter 1-Zeilen-Index<br>(canonical-index.md)"]
    E["Freitext-Anfrage<br>$evo Bedarf / $evo turbo Bedarf"] -->|"Dynamische Indexsuche"| D
    D --> F{"Repo-Fakten prüfen & rg-Treffer<br>Für turbo-Direktlauf zulässig?"}
    F -->|"Standard oder Rückfall"| G["Autarke Anweisung ausgeben<br>Stopp am Bestätigungstor"]
    F -->|"Zulässig"| H["Vertragskopf fixieren"]
    G -->|"Nutzer bestätigt"| I["Ausführen & verifizieren"]
    H -->|"Lokale reversible Änderung direkt"| I
    I -->|"Neue Praxislektion ($evo learn)"| C4
    O["$evo ops"] --> P["Schreibgeschützte Prüfung<br>4-teiliger Diagnosebogen"]
    P --> Q["Stopp am Bestätigungstor<br>Auswahl der Maßnahme durch Nutzer"]
```

### 1. Einbettung in dein Regelsystem: Der 4-Wege-Triage-Trichter

Evo kippt nicht jede Erfahrung ins Lexikon. Jeder Befund durchläuft vier Filter:

| Erfahrungstyp | Entscheidungskriterium | Richtiger Zielort | Dauerhafte Token-Kosten |
|---|---|---|---|
| **1. Deterministische rote Linien** | Lässt sich per Regex, AST, SQL oder Test-Assertion eindeutig prüfen | **Code-Tests / Lint / Repo-Vertragsskripte** (raus aus Prosa-Doku) | `0` |
| **2. Projektübergreifende Disziplin** | Domänenunabhängige Grundregeln vor jedem Gespräch (z. B. Read-only in der Exploration, Empfehlung zuerst, manuelle Edits nie überschreiben) | **Globale Nutzerregeln** (`~/.codex/AGENTS.md`, `~/.claude/CLAUDE.md`, `~/.gemini/GEMINI.md`) | Sehr klein & konstant (`< 12 KB`) |
| **3. Projektspezifisches Delta** | Verzeichnisbesitz, echte Risikoausnahmen und Verifikationsbefehle dieses einen Repos | **Projekt-`AGENTS.md`** (null Wiederholung globaler Defaults) | Minimal (`3–4 KB`) |
| **4. Domänen-Lösungsanker** | Diffuses Störgefühl, mehrdeutige Makrobegriffe (*„Top-Level-Design“*, *„Prozess glätten“*) oder anspruchsvolle Architektur-/UX-/Medien-Muster | **Evo-Langglossar + kompilierter 1-Zeilen-Index (`rg` bei Bedarf)** | **`0` im Ruhezustand** (`1–3` Trefferzeilen bei `$evo`, `< 1,5 KB`) |

Details siehe [references/rule-adaptation-guide.md](references/rule-adaptation-guide.md).

### 2. Bestätigungstor als Standard & explizites `$evo turbo`

`agents/openai.yaml` setzt `allow_implicit_invocation: false`. `$evo` funktioniert am Anfang, mitten im Satz oder am Ende, auch mit Screenshots oder expliziter Modellwahl für Umsetzung/Review. Beide Modi kompilieren zunächst schreibgeschützt: Index auflösen, `AGENTS.md` und Zielcode prüfen, `1–3` passende `Canonical Terms` per `rg` auswählen. Klare Alltagsaufgaben bleiben schlicht. Bei reinen Anweisungs-Updates aktualisiert Evo direkt den Codeblock.

| Aufruf | Verhalten nach der Kompilierung |
|---|---|
| `$evo <Anliegen>` | Gibt Begriffszuordnung & typische KI-Fallen, einen autarken Anweisungsblock und ein Bestätigungstor aus. Danach in dieser Sitzung ausführen, feinjustieren oder in ein anderes Fenster kopieren. |
| `$evo turbo <Anliegen>` | Nur für Modus-A-Freitextanfragen. Gibt vor jeder Dateibearbeitung einen kompakten **Locked Contract Header** aus (Begriffe, Kernvertrag, explizite Nicht-Ziele, prüfbare Kriterien), führt lokale reversible Änderungen im Workspace direkt aus, verifiziert und liefert Nachweise. |

`turbo` arbeitet **Fail-Closed** und fällt automatisch auf das Bestätigungstor zurück bei: Produktions-/Remote-Schreibzugriffen, Datenlöschung/-überschreibung, destruktiven Git-Befehlen (`reset --hard`, `push`, Remote-Änderungen), öffentlichen Releases, externen Nachrichten, spürbaren Kosten, Richtungs-Unklarheit, Konflikten mit uncommitteten Handänderungen oder irreversiblen Aktionen.

Kombinationen von `turbo` mit den sechs Presets oder `rules-audit` erklären den Rückfall und bleiben im Read-only-Bestätigungsmodus; bei `init`, `mine` oder `learn` stoppt Evo mit Hinweis auf den Basisbefehl.

### 3. Sechs Lebenszyklus- & Ops-Presets

Zusätzlich zur Freitext-Kompilierung bietet Evo sechs bedarfsgeladene Protokolle (siehe [references/lifecycle-presets.md](references/lifecycle-presets.md)) – **alle gebündelt unter dem einzigen Einstieg `$evo` (`0 B` Ruhekosten)**:

| Expliziter Befehl (EN / ZH) | Gelöstes Kernproblem | Schreibgeschützte Ausgabe (Stopp vor Eingriff) |
|---|---|---|
| `$evo status` / `evo 状态` | Wiedereinstieg in ein Repo: unklarer Stand, unordentliche Branches/Worktrees/Dirty Files, Doku vs. Code-Lücke | 5-teiliger Kaltstart-Bericht: Klartext-Status + Git/Worktree-Einordnung + `Claim-vs-Code`-Abgleich + Top-Lücke + nächster Schritt |
| `$evo kickoff` / `evo 初始化` | Tag-0-Dokumentationsflut ohne echte Invarianten oder nacktes Bestandsrepo ohne schlanke Regeln | Dualmodus: Minimal-Grundgerüst + Day-1-Verträge + `Reference Slice`; oder Reverse-Scan zu `<= 4 KiB` `AGENTS.md` + `DOMAIN_MAP.md` |
| `$evo checkup` / `evo 体检` | Nach mehreren Runden: doppelte Rechenpfade, Modul-Zyklen oder tote Kompatibilitätsschichten | 4-Achsen-Architekturcheck & Komplexitätsablation (`SSOT`-Schreibmatrix / Zyklen / tote Shims / nicht-leere Gate-Nenner) + Aufräum-Anweisung |
| `$evo ops` / `evo 运维` | Produktivbetrieb prüfen, Störungen eingrenzen und Ursachen belegen | 4-teiliger Read-only-Diagnosebogen: Dienststatus & Belege (inkl. ungeprüfter Punkte) → Anomalien & Ausgeschlossenes → Ursachenanalyse → abgestufte Optionen |
| `$evo handoff` / `evo 移交` | Fensterwechsel oder Delegation ohne Kontextverlust, Regelbruch oder falsche „Fertig“-Meldungen | Zustandsloses 6-Elemente-Übergabepaket (absolute Pfade & `SHA` + widerlegte Sackgassen + **Hard Contract vs. Soft Playbook** + `Receipt-to-Diff`-Quittung) |
| `$evo closeout` / `evo 收口` | Release-Abschluss ohne Regressionen, Technik-Jargon in der UI oder liegengebliebene Temp-Dateien | 5-Punkte-Preflight (Hauptpfad/Rollback + UI-Jargon-Scan + Evidenzstufen + minimale Doku-Synchro + Temp-/Worktree-Bereinigung) + sicherer Commit-Übergang |

`ops` bleibt strikt schreibgeschützt. Für spätere Eingriffe an Live-Konfiguration, Firewall oder Diensten starte `$evo <konkrete Änderung>` – oder wähle eine Option aus dem Diagnosebogen, worauf Evo automatisch über Modus A Schutzmechanismen kompiliert und erneut bestätigen lässt.

---

## 3. Praxisbeispiele für die Kompilierung

### Beispiel 1: Filialübergreifendes Geschäftsformular & Batch-Verarbeitung

**Rohe Eingabe:**
```text
$evo Ich möchte die monatliche Filial-Leistungs- und Personalmaske überarbeiten: Die Karten sind riesig und unübersichtlich, eine einzige fehlende Bankverbindung blockiert den gesamten Lohnlauf, und Filialleiter sollen die Gesamt-Prämienobergrenze nicht sehen, damit sie das Budget nicht gezielt ausreizen.
```

**Kompilierte Ausgabe von `$evo`:**
> **Begriffsanker & typische KI-Fallen:**
> - **High-Density Data Grid Ergonomics & Progressive Disclosure**: verhindert aufgeblasene Marketing-Karten mit nur drei Zeilen pro Bildschirm;
> - **Partial-Success Isolation, Ingest-Then-Flag & Alert-by-Exception**: verhindert globale `NOT NULL`-Sperren oder Monster-Transaktionen, die wegen eines fehlenden Feldes alle Filialen lahmlegen;
> - **Anti-Gaming Role-Scoped Information Disclosure**: entfernt Obergrenze und Restbudget bereits in der API-Antwort für Filialrollen (nur noch boolesch `im Rahmen / überschritten`).
>
> *(Gibt einen autarken, repo-verankerten Ausführungsblock aus und stoppt am Bestätigungstor)*

### Beispiel 2: AIGC-Charaktervideo- & Sprach-Pipeline

**Rohe Eingabe:**
```text
$evo Die Videotests laufen viel zu langsam, bei Sekunde 6 verändert sich das Gesicht beim Blinzeln, und korrekt eingespielte Fachbegriffe im Voiceover werden nach dem Videomodell wieder falsch ausgesprochen.
```

**Kompilierte Ausgabe von `$evo`:**
> - **Proxy-First Iterative Rendering & Quality-Gated Upscaling** + **Zero-VRAM Recipe Preflight**
> - **First-Last Frame Conditioning & Prior-Reset Guard**
> - **Authoritative Audio & Passthrough Remux** (`-c:a copy`)

---

## 4. Schnellinstallation & Day-0-Einrichtung

### 1. Skill installieren

```bash
mkdir -p ~/.agents/skills
git clone https://github.com/huanmeiliuguang/evo.git ~/.agents/skills/evo
```

### 2. Drei reibungsarme Einstiegswege

#### Weg A: 3-Minuten-Schnell-Mining (empfohlen bei vorhandenen KI-Logs oder Git-Historie)

Evo liefert einen Offline-Miner ohne Drittabhängigkeiten ([scripts/mine_human_dialogues.py](scripts/mine_human_dialogues.py)) sowie ein Ein-Befehl-Setup ([scripts/build_index.mjs](scripts/build_index.mjs)). Der Miner durchsucht **Claude Code, Codex, Gemini/Antigravity, Pi, Cursor, Cline und Roo Code** (inkl. nachrichtengenauem ISO-8601-`--since`-Filter, automatischem Ausschluss von Ein-Runden-Worker-Dispatches und optionalem `--git-repos` für `fix/revert`-Commits):

```bash
# 1. Persönliches, editierbares Lexikon-Gerüst in 1 Sekunde anlegen (~/.config/evo/knowledge)
node ~/.agents/skills/evo/scripts/build_index.mjs --init

# 2. Lokale Dialoge offline minen & bereinigen (optional --git-repos ~/Projects)
python3 ~/.agents/skills/evo/scripts/mine_human_dialogues.py \
  --out ~/.config/evo/mining_output \
  --git-repos ~/Projects

# 3. Im Agenten auslösen: liest nur quick_start_pack.md (<30 KB) und destilliert die Erstversion in ~3 Min.
$evo init
```

Für ein vollständiges Tiefen-Mining über alle `pure_human_shards/`-Dateien rufe `$evo mine --full` auf. Siehe [references/init-and-mining-guide.md](references/init-and-mining-guide.md).

#### Weg B: Wenig Historie? Erst anlegen, dann laufend erweitern

Mit `node ~/.agents/skills/evo/scripts/build_index.mjs --init` werden die 40 universellen Starter-Einträge als editierbares Markdown-Lexikon angelegt. Nach jeder gelösten Hürde genügt `$evo learn`, um deine eigene Formulierung einzubinden.

#### Weg C: Soforttest ohne Konfiguration (Starter Seed Fallback)

Direkt nach dem Klonen funktionieren `$evo <Anliegen>` und `$evo status` sofort über den eingebauten **40-Einträge-Starter-Index** ([references/starter-canonical-index.md](references/starter-canonical-index.md)).

---

## 5. Kontinuierliche Evolution & Verfallsschutz

1. **Single-Source-Kompilierung ([scripts/build_index.mjs](scripts/build_index.mjs))**: Menschenlesbare Markdown-Glossare sind die einzige Quelle; `evo-canonical-index.md` wird deterministisch erzeugt (`--check` prüft `#L`-Anker, doppelte IDs und `SKILL.md <= 4 KB`).
2. **Synonyme zusammenführen statt duplizieren (`$evo learn`)**: Existiert der Mechanismus bereits, wird nur der neue Alltags-Trigger an den bestehenden Eintrag angehängt.
3. **Inkrementelles Mining & Regel-Audit (`--since` + `$evo rules-audit`)**: Nur neue Nachrichten seit `YYYY-MM-DD` oder ISO-8601-Zeitstempel analysieren und Doppelungen zwischen Globalregeln und `AGENTS.md` regelmäßig abbauen.

---

## 6. Verzeichnisstruktur & Datenschutz-Trennung

```text
evo/
├── SKILL.md                              # Kernprotokoll des expliziten Compilers (<= 4 KB, 0 Ruhelast)
├── README.md                             # Englische Hauptdokumentation
├── README.{zh-CN,fr,de,ja,ko}.md         # Chinesische, französische, deutsche, japanische, koreanische Doku
├── LICENSE                               # MIT-Lizenz
├── agents/openai.yaml                    # Explizite Aufrufsperre (allow_implicit_invocation: false)
├── references/
│   ├── lifecycle-presets.md              # 6 Lebenszyklus- & Ops-Presets
│   ├── init-and-mining-guide.md          # Day-0-Mining & Destillations-SOP
│   ├── rule-adaptation-guide.md          # 4-Wege-Triage-Leitfaden
│   └── starter-canonical-index.md        # 40 universelle Starter-Einträge & Vorlage
└── scripts/
    ├── mine_human_dialogues.py           # Abhängigkeitsfreier Offline-Miner (7 KI-Tools + --since + Git)
    └── build_index.mjs                   # Single-Source-Index-Compiler, --init-Gerüst & Validator
```

- **Strikt getrennte Engine- und Privatdaten**: `evo/` enthält keinerlei private Repo-Namen, Hostnamen oder Geschäftsdaten; dein persönliches Lexikon liegt separat in `~/.config/evo/` oder in deiner eigenen Wissensbasis.
