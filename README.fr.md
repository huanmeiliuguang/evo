# Evo (Théorie de l'Évolution, `ToE`)

[English](README.md) | [简体中文](README.zh-CN.md) | **Français** | [Deutsch](README.de.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

> Le comportement par défaut a changé : voir le [README anglais](README.md) pour la version à jour.

> **Transformez vos allers-retours pénibles avec l'IA en un lexique canonique personnel évolutif et un compilateur de directives sans surcharge de contexte.**

---

## 1. Philosophie : pourquoi une « Théorie de l'Évolution (`ToE`) » ?

Lorsque la génération de code et les agents multiples deviennent abondants, les utilisateurs intensifs d'IA se heurtent au même mur : **même avec des tokens quasi illimités, on reste coincé pendant 5 à 6 tours sur le même problème, et le code se dégrade à chaque correctif.**

L'analyse de milliers de sessions réelles révèle **trois pièges récurrents** qui plafonnent la qualité :

1. **Le piège de l'ambiguïté familière (Colloquial Ambiguity Trap)**
   L'humain repère vite qu'un détail « cloche », mais décrit le symptôme en langage courant : *« ne te trompe pas dans les calculs »*, *« un RIB manquant ne doit pas bloquer toute la paie »*, *« fais une architecture globale »*, *« le visage du personnage change quand il cligne des yeux à la 6e seconde »*.
   Dans l'espace probabiliste d'un LLM, ces formulations mènent à des dizaines de rustines fragiles. Un **terme canonique précis (`Canonical Term`)** — comme `Principal-Bonus FIFO Bucketing`, `Ingest-Then-Flag & Alert-by-Exception` ou `First-Last Frame Conditioning` — agit comme une coordonnée condensant des décennies d'ingénierie : en quelques tokens, il verrouille le bon patron d'architecture et ses anti-patrons interdits.

2. **Le piège du lexique de manuel (Textbook Amnesia Trap)**
   Si *le vocabulaire définit la capacité*, suffit-il d'apprendre un glossaire prêt à l'emploi ?
   Sur le terrain, presque jamais. **Un terme étranger sans douleur vécue ne remonte pas en mémoire face à un nouveau problème.** Un vrai lexique réflexe associe dans la colonne de gauche **vos propres formulations brutes et remarques de rejet**, soudées dans la colonne de droite au `Canonical Term` standard de l'industrie.

3. **Le piège de l'obésité des prompts et du sur-ajustement mécanique (Prompt Bloat & Robotic Overfitting Trap)**
   Le troisième piège consiste à **entasser toutes ses leçons, habitudes et dizaines de concepts dans les fichiers globaux `CLAUDE.md` / `AGENTS.md` ou dans un méga-skill toujours actif.**
   Résultat :
   - 20 à 30 Ko de règles injectées dès le bonjour provoquent un **Context Rot** (dilution d'attention) et un gaspillage de quota ;
   - L'IA devient un perroquet rigide qui plaque des termes d'architecture lourds sur un simple bouton ;
   - Les règles globales, `AGENTS.md` de projet et skills finissent par se répéter et se contredire.

**Evo (`ToE`)** brise ces trois pièges simultanément : **extraire la matière première de vos propres historiques, la filtrer par un triage en 4 voies, maintenir `0` surcharge de contexte au repos, compiler vos intuitions en directives précises uniquement sur invocation explicite, et évoluer au fil du terrain.**

---

## 2. Architecture centrale : boucle d'évolution et triage en 4 voies

```mermaid
flowchart LR
    A["Journaux IA locaux<br>(Claude / Codex / Gemini / Pi)"] -->|"1. Minage (mine)"| B["Prompts humains purs<br>& boucles de retouche"]
    B -->|"2. Triage en 4 voies"| C1["Règles déterministes<br>-> Lint / Tests automatisés"]
    B --> C2["Discipline transversale<br>-> Règles globales (<12 Ko)"]
    B --> C3["Faits & commandes du dépôt<br>-> AGENTS.md projet (3-4 Ko)"]
    B --> C4["Symptômes flous -> Ancres métiers<br>-> Lexique personnel Evo"]
    C4 -->|"Compilation source unique (build_index)"| D["Index compact 1 ligne<br>(canonical-index.md)"]
    E["Demande libre<br>$evo besoin / $evo turbo besoin"] -->|"Résolution dynamique"| D
    D --> F{"Vérifier le dépôt & rg termes<br>Éligible au mode turbo ?"}
    F -->|"Par défaut ou repli"| G["Produire directive autonome<br>Arrêt à la porte de validation"]
    F -->|"Éligible"| H["Afficher l'en-tête de contrat verrouillé"]
    G -->|"Confirmation utilisateur"| I["Exécuter et vérifier"]
    H -->|"Modification locale réversible directe"| I
    I -->|"Nouvelle leçon ($evo learn)"| C4
    O["$evo ops"] --> P["Inspection en lecture seule<br>Diagnostic en 4 blocs"]
    P --> Q["Arrêt à la porte de validation<br>Choix utilisateur du correctif"]
```

### 1. Adaptation au système de règles : l'entonnoir de triage en 4 voies

Evo ne fourre pas tout dans le lexique. Chaque leçon issue de l'historique passe par quatre filtres :

| Type d'expérience | Critère de décision | Destination adaptée | Coût de contexte permanent |
|---|---|---|---|
| **1. Lignes rouges déterministes** | Vérifiable mécaniquement (regex, AST, SQL, assertion de test) | **Tests / Lint / Scripts de contrat du dépôt** (retiré de la prose) | `0` |
| **2. Discipline inter-projets** | Limites de comportement actives avant toute discussion (lecture seule en exploration, recommandation d'abord, respect des éditions manuelles) | **Règles globales utilisateur** (`~/.codex/AGENTS.md`, `~/.claude/CLAUDE.md`, `~/.gemini/GEMINI.md`) | Infime et constant (`< 12 Ko`) |
| **3. Différentiel projet** | Ownership de répertoires, exceptions réelles et commandes de vérification propres au dépôt | **`AGENTS.md` à la racine du projet** (zéro duplication du global) | Minimal (`3–4 Ko`) |
| **4. Ancres de domaine** | Intuitions floues, verbes macro ambigus (*« architecture globale »*, *« clarifier le flux »*) ou sujets profonds d'architecture/UX/média | **Glossaire humain Evo + index compilé 1 ligne (interrogé via `rg` à la demande)** | **`0` au repos** (`1–3` lignes injectées sur `$evo`, `< 1,5 Ko`) |

Voir [references/rule-adaptation-guide.md](references/rule-adaptation-guide.md).

### 2. Confirmation par défaut et mode explicite `$evo turbo`

`agents/openai.yaml` impose `allow_implicit_invocation: false`. `$evo` peut être placé en début, milieu ou fin de message, accompagné de captures d'écran ou d'un choix de modèles d'exécution/revue. Les deux modes commencent par une compilation en lecture seule : recherche de l'index, vérification de `AGENTS.md` et du code cible, puis sélection via `rg` de `1–3` `Canonical Terms`. Les demandes simples restent simples. Si vous demandez uniquement de mettre à jour une directive, Evo rafraîchit directement le bloc de code.

| Invocation | Comportement après compilation |
|---|---|
| `$evo <besoin>` | Affiche la cartographie des concepts/pièges, un bloc de directive autonome et une porte de confirmation. Répondez pour lancer dans la session, ajustez ou copiez le bloc ailleurs. |
| `$evo turbo <besoin>` | Mode A (demandes libres) uniquement. Affiche un **en-tête de contrat verrouillé** (termes, contrat central, non-objectifs explicites, critères vérifiables), applique directement les modifications locales réversibles dans l'espace de travail, vérifie et rapporte les preuves. |

`turbo` **échoue en sécurité (Fail-Closed)** et retombe sur la porte de confirmation dès qu'il rencontre : écriture en production ou distante, suppression/écrasement de données, Git destructif (`reset --hard`, `push`, changement de remote), publication publique, message externe, coût notable, ambiguïté de direction, conflit avec une édition manuelle non commitée, action hors dépôt ou irréversible.

Associer `turbo` à l'un des six préréglages ou à `rules-audit` explique le repli et revient à la sortie en lecture seule avec confirmation. L'associer à `init`, `mine` ou `learn` s'arrête et invite à utiliser la commande d'origine.

### 3. Six préréglages de cycle de vie et d'exploitation

En plus des demandes libres, Evo embarque six protocoles préréglés chargés à la demande (voir [references/lifecycle-presets.md](references/lifecycle-presets.md)), **tous regroupés sous l'unique point d'entrée `$evo` (`0 octet` de coût au repos)** :

| Commande explicite (alias EN / ZH) | Douleur traitée | Diagnostic en lecture seule (arrêt avant action) |
|---|---|---|
| `$evo status` / `evo 状态` | Reprendre un dépôt : avancement flou, branches/worktrees/fichiers sales, écart entre doc et code | Fiche en 5 volets : étape en langage clair + état Git/worktree + audit `Claim-vs-Code` + priorité n°1 + prochaine directive |
| `$evo kickoff` / `evo 初始化` | Sur-documenter un projet neuf en oubliant les invariants, ou reprendre un dépôt nu | Double mode : squelette minimal + contrats Day-1 + tranche de référence (`Reference Slice`) ; ou rétro-scan d'un dépôt nu vers `AGENTS.md` (`<= 4 Kio`) + `DOMAIN_MAP.md` |
| `$evo checkup` / `evo 体检` | Après plusieurs itérations : calculs dupliqués, couplage fort, couches de compatibilité mortes | Audit 4 axes et ablation de complexité (matrice `SSOT` / cycles / shims morts / dénominateurs non vides) + directive de nettoyage |
| `$evo ops` / `evo 运维` | Vérifier la santé en production, investiguer un incident et isoler la cause racine | Diagnostic lecture seule en 4 blocs : état observé (avec items non vérifiés) → anomalies & pistes écartées → cause racine → options graduées |
| `$evo handoff` / `evo 移交` | Changer de fenêtre ou déléguer sans perdre les lignes rouges ni subir de faux rapports « terminé » | Paquet de transfert sans état en 6 éléments (chemins absolus + `SHA` + impasses écartées + **Contrat dur vs Playbook souple** + modèle `Receipt-to-Diff`) |
| `$evo closeout` / `evo 收口` | Finalisation avant mise en ligne : éviter régressions, jargon technique en UI ou fichiers temporaires | Contrôle pré-vol en 5 points (bascule/rollback + scan UI zéro jargon + niveaux de preuve + synchro doc minimale + nettoyage temporaires/worktrees) + commande de commit sûr |

`ops` est strictement en lecture seule. Pour modifier une configuration en ligne, un pare-feu ou redémarrer un service après diagnostic, lancez `$evo <modification précise>` ; sélectionner une option dans le même fil repasse automatiquement en mode A avec garde-fous et porte de confirmation.

---

## 3. Exemples réels de compilation

### Exemple 1 : Formulaire multi-sites et traitement par lots

**Entrée brute :**
```text
$evo Je veux refaire la page mensuelle des performances et effectifs par agence : les cartes sont énormes et illisibles, un seul RIB manquant bloque tout le lot de paie, et je ne veux pas que les responsables d'agence voient le plafond global de prime pour éviter qu'ils ne le consomment ras bord.
```

**Sortie compilée par `$evo` :**
> **Ancres conceptuelles & pièges à éviter :**
> - **High-Density Data Grid Ergonomics & Progressive Disclosure** : évite les cartes marketing géantes à 3 lignes par écran ;
> - **Partial-Success Isolation, Ingest-Then-Flag & Alert-by-Exception** : évite les `NOT NULL` globaux ou transactions monolithiques bloquant tout le groupe pour un champ manquant ;
> - **Anti-Gaming Role-Scoped Information Disclosure** : retire plafond et reliquat de la réponse API côté agence (retourne uniquement un booléen `dans la limite / dépassé`).
>
> *(Produit le bloc de directive autonome ancré dans le dépôt + s'arrête à la porte de confirmation)*

### Exemple 2 : Pipeline vidéo AIGC et doublage

**Entrée brute :**
```text
$evo Les tests vidéo sont trop lents, le visage de la mascotte dérive quand elle cligne des yeux à 6s, et les termes métier corrigés dans la voix off sont de nouveau mal prononcés après passage dans le modèle vidéo.
```

**Sortie compilée par `$evo` :**
> - **Proxy-First Iterative Rendering & Quality-Gated Upscaling** + **Zero-VRAM Recipe Preflight**
> - **First-Last Frame Conditioning & Prior-Reset Guard**
> - **Authoritative Audio & Passthrough Remux** (`-c:a copy`)

---

## 4. Installation rapide et démarrage Day-0

### 1. Installer le skill

```bash
mkdir -p ~/.agents/skills
git clone https://github.com/huanmeiliuguang/evo.git ~/.agents/skills/evo
```

### 2. Trois chemins de démarrage sans friction

#### Chemin A : Minage express en 3 minutes (recommandé avec historique IA ou Git local)

Evo inclut un mineur hors ligne sans dépendance externe ([scripts/mine_human_dialogues.py](scripts/mine_human_dialogues.py)) et un générateur de lexique ([scripts/build_index.mjs](scripts/build_index.mjs)). Il scanne automatiquement **Claude Code, Codex, Gemini/Antigravity, Pi, Cursor, Cline et Roo Code** (avec filtrage par horodatage par message `--since`, exclusion automatique des workers mono-tour et option `--git-repos` pour les commits `fix/revert`) :

```bash
# 1. Créer en 1 seconde le squelette de votre lexique personnel (~/.config/evo/knowledge)
node ~/.agents/skills/evo/scripts/build_index.mjs --init

# 2. Miner et anonymiser hors ligne (ajoutez --git-repos ~/Projects si souhaité)
python3 ~/.agents/skills/evo/scripts/mine_human_dialogues.py \
  --out ~/.config/evo/mining_output \
  --git-repos ~/Projects

# 3. Dans votre agent IA : ne lit que quick_start_pack.md (<30 Ko) pour distiller votre v1 en ~3 min
$evo init
```

Pour un minage intégral sur tous les fragments `pure_human_shards/`, lancez `$evo mine --full`. Voir [references/init-and-mining-guide.md](references/init-and-mining-guide.md).

#### Chemin B : Peu d'historique ? Initialiser puis enrichir au fil de l'eau

Exécutez simplement `node ~/.agents/skills/evo/scripts/build_index.mjs --init` pour convertir les 40 graines universelles en base Markdown éditable, puis utilisez `$evo learn` après chaque victoire sur un problème difficile.

#### Chemin C : Essai immédiat sans configuration (Starter Seed Fallback)

Dès le `git clone`, vous pouvez appeler `$evo <besoin>` ou `$evo status` : en l'absence de lexique personnel, Evo bascule automatiquement sur les **40 entrées transversales intégrées** ([references/starter-canonical-index.md](references/starter-canonical-index.md)).

---

## 5. Évolution continue et garde-fous anti-dérive

1. **Compilation à source unique ([scripts/build_index.mjs](scripts/build_index.mjs))** : les glossaires Markdown sont l'unique source ; `evo-canonical-index.md` est généré automatiquement (`--check` vérifie ancres `#L`, doublons et budget `SKILL.md <= 4 Ko`).
2. **Fusion des synonymes avant tout ajout (`$evo learn`)** : si le mécanisme existe déjà, seule la nouvelle expression familière est ajoutée à la colonne déclencheur.
3. **Minage incrémental et audit des règles (`--since` + `$evo rules-audit`)** : scannez uniquement les nouveaux messages (`YYYY-MM-DD` ou ISO-8601) et éliminez régulièrement les doublons entre règles globales et `AGENTS.md`.

---

## 6. Structure du dépôt et séparation des données privées

```text
evo/
├── SKILL.md                              # Protocole du compilateur explicite (<= 4 Ko, 0 chargement au repos)
├── README.md                             # Documentation anglaise principale
├── README.{zh-CN,fr,de,ja,ko}.md         # Versions chinoise, française, allemande, japonaise, coréenne
├── LICENSE                               # Licence MIT
├── agents/openai.yaml                    # Verrou d'invocation explicite (allow_implicit_invocation: false)
├── references/
│   ├── lifecycle-presets.md              # 6 préréglages cycle de vie & ops
│   ├── init-and-mining-guide.md          # Guide de minage Day-0 et distillation
│   ├── rule-adaptation-guide.md          # Entonnoir de triage en 4 voies
│   └── starter-canonical-index.md        # Index d'amorçage (40 entrées) et modèle
└── scripts/
    ├── mine_human_dialogues.py           # Mineur hors ligne sans dépendance (7 outils IA + --since + Git)
    └── build_index.mjs                   # Compilateur d'index, échafaudage --init et validateur
```

- **Isolation stricte moteur / données personnelles** : `evo/` ne contient aucun nom de dépôt privé, d'hôte ou de donnée métier ; votre lexique réside dans `~/.config/evo/` ou votre propre base de connaissances.
