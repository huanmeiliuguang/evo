# Evo（進化論 · Theory of Evolution, `ToE`）

[English](README.md) | [简体中文](README.zh-CN.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **日本語** | [한국어](README.ko.md)

> 既定の動作が変わりました。最新の説明は[英語版 README](README.md) を参照してください。

> **人間と AI の泥沼なやり直しループを、呼び出せば即座に効く個人の専門語彙辞書とゼロ肥大化プロンプトコンパイラへ進化させる。**

---

## 1. 思想の背景：なぜ「進化論（`ToE`）」が必要なのか

コード生成やマルチエージェント並列実行が当たり前になると、ヘビーユーザーほど同じ壁にぶつかります。**どれだけ大量のトークンを持っていても、同じ課題で AI と 5〜6 往復も押し問答を繰り返し、直すほどコードが崩れていく**という壁です。

数千件に及ぶ実戦の対話ログを振り返ると、品質の上限を塞いでいる原因は**3 つの罠**に集約されます。

1. **曖昧な口語表現の罠（Colloquial Ambiguity Trap）**
   人間は直感で「何かおかしい」とすぐ気づけますが、つい日常の言い回しで症状を伝えがちです。*「計算を間違えないで」「1 人分の口座番号が抜けただけで全体の給与処理を止めないで」「トップレベル設計をして」「6 秒目で瞬きするとキャラの顔が変わる」*。
   こうした口語は LLM の確率空間で何十通りもの場当たり的な局所パッチに対応してしまいます。一方、精度の高い**標準専門用語（`Canonical Term`）**——たとえば `Principal-Bonus FIFO Bucketing`、`Ingest-Then-Flag & Alert-by-Exception`、`First-Last Frame Conditioning`——は、業界が何十年もかけて踏んだ地雷を数トークンに圧縮した高次元座標です。その一言で成熟した設計パターンと禁止すべきアンチパターンを一気に固定できます。

2. **外部用語集の忘却罠（Textbook Amnesia Trap）**
   「語彙力こそ能力の境界（*Vocabulary is Capability*）」なら、既製の技術用語集を丸暗記すればよいのでしょうか？
   現場ではほぼ機能しません。**自分の実体験の痛みと結び付いていない外部の用語は、いざ問題が起きた瞬間に思い出せないからです。** 本当に身体に染み込む辞書は、左列に**あなた自身が普段とっさに口にする口語や差し戻しフレーズ**を置き、右列に業界標準の `Canonical Term` を溶接した構造でなければなりません。

3. **プロンプト肥大化と機械的当てはめの罠（Prompt Bloat & Robotic Overfitting Trap）**
   教訓を言語化する効果を知ると、次に陥るのが**あらゆる失敗談・習慣・何十もの概念をグローバルの `CLAUDE.md` / `AGENTS.md` や常時発火する巨大スキルに詰め込む**ことです。
   その結果は悲惨です。
   - 挨拶する前から 20〜30 KB のルールが毎回流し込まれ、深刻な**注意希釈（Context Rot）**とトークン浪費が起きる；
   - ボタン文言を 1 行直すだけなのに重厚なアーキテクチャ用語を機械的に振り回すようになる；
   - グローバル規則・プロジェクト `AGENTS.md`・スキル間で記述が重複し矛盾する。

**Evo（`ToE`）** はこの 3 つの罠を同時に打ち破ります。**あなた自身の過去ログから原石を掘り起こし、4 系統の「自然選択」トリアージで適所へ振り分け、平時はコンテキスト負荷 `0` を保ち、明示的に呼び出した瞬間だけ曖昧な直感をリポジトリ事実に基づく正確な指示書へコンパイルして進化し続けます。**

---

## 2. コアアーキテクチャ：進化ループと 4 系統トリアージ

```mermaid
flowchart LR
    A["ローカル AI 対話ログ<br>(Claude / Codex / Gemini / Pi)"] -->|"1. 発掘 (mine)"| B["純粋な人間の痛み表現<br>& 複数往復のやり直し断片"]
    B -->|"2. 4系統トリアージ"| C1["機械判定できる禁止事項<br>-> コード Lint / テスト門番"]
    B --> C2["常に守る共通協業ルール<br>-> グローバル規則 (<12KB)"]
    B --> C3["単一リポジトリ固有の事実と検証<br>-> プロジェクト AGENTS.md (3-4KB)"]
    B --> C4["曖昧な症状 -> 専門解空間アンカー<br>-> Evo 個人用語辞書"]
    C4 -->|"単一ソースコンパイル (build_index)"| D["1行コンパクト索引<br>(canonical-index.md)"]
    E["自由記述の依頼<br>$evo 要望 / $evo turbo 要望"] -->|"動的インデックス解決"| D
    D --> F{"リポジトリ確認 & rg 抽出<br>turbo 直行条件を満たすか？"}
    F -->|"標準または降格"| G["自己完結した指示書を出力<br>確認ゲートで停止"]
    F -->|"条件合致"| H["ロック契約ヘッダを出力"]
    G -->|"ユーザー承認"| I["実行して検証"]
    H -->|"ローカル可逆変更を直接実行"| I
    I -->|"実戦の新教訓 ($evo learn)"| C4
    O["$evo ops"] --> P["読み取り専用点検<br>4ブロック診断シート"]
    P --> Q["確認ゲートで停止<br>修正項目の選択を待機"]
```

### 1. ルール体系との棲み分け：4 系統トリアージ漏斗

Evo は何でも辞書に詰め込みません。過去ログから掘り出した知見は 4 つの篩で正しい置き場所へ配分します。

| 知見の種別 | 判定基準 | 正しい格納先 | 常駐トークン負荷 |
|---|---|---|---|
| **① 決定的レッドライン** | 正規表現・AST・SQL・テストアサーションで真偽を機械判定できる | **コードテスト / Lint / リポジトリ契約スクリプト**（文章から引退） | `0` |
| **② 横断的な協業規律** | 分野を問わず毎会話の最初から効かせるべき行動境界（検討時は読み取り専用、推奨案先出し、手動編集を上書きしない等） | **ユーザーグローバル規則**（`~/.codex/AGENTS.md`、`~/.claude/CLAUDE.md`、`~/.gemini/GEMINI.md`） | 極小かつ一定（目安 `< 12 KB`） |
| **③ プロジェクト固有差分** | 当該リポジトリ固有のディレクトリ責務・例外・検証コマンド | **リポジトリ直下 `AGENTS.md`**（グローバルと重複ゼロ） | 最小（目安 `3–4 KB`） |
| **④ ドメイン解空間アンカー** | 直感的な違和感や多義的なマクロ語（「全体設計」「フロー整理」）を業界標準の設計/UX/メディア規範へ固定したい | **Evo 詳細辞書（人間用）＋ 1 行索引（`$evo` 時に `rg` 参照）** | **平時 `0`**（呼び出し時のみ `1–3` 行注入、`< 1.5 KB`） |

詳細は [references/rule-adaptation-guide.md](references/rule-adaptation-guide.md) を参照してください。

### 2. 標準の確認ゲートと明示的 `$evo turbo`

`agents/openai.yaml` で `allow_implicit_invocation: false` を強制しています。`$evo` は文頭・文中・文末のいずれにも置け、スクリーンショット添付や実装／レビュー担当モデルの指定にも対応します。どちらのモードもまず読み取り専用で索引を解決し、現在の `AGENTS.md` と対象コードを確認したうえで `rg` により関連 `Canonical Term` を `1〜3` 個厳選します。単純な作業に無理やり専門語を貼ることはなく、指示更新のみを求められた場合はコードブロックを直接更新します。

| 呼び出し | コンパイル後の挙動 |
|---|---|
| `$evo <要望>` | 概念マッピングと落とし穴、自己完結した指示書コードブロック、確認ゲートを出力。承認してその場で実行するか、調整・別ウィンドウへ貼り付け可能。 |
| `$evo turbo <要望>` | モード A の自由記述のみ対象。変更前に**ロック契約ヘッダ**（該当用語・中核契約・明示的非目標・検証基準）を出力し、現在ワークスペース内のローカル可逆変更を直接実行して検証結果まで報告。 |

本番／リモート書き込み、データ削除・上書き、破壊的 Git 操作（`reset --hard`・`push`・remote 変更）、公開リリース、外部送信、大きな課金、本質的な方針曖昧さ、未コミットの手動編集との競合、ワークスペース外・不可逆操作に当たる場合、`turbo` は自動的に **Fail-Closed 降格**して確認ゲートで停止します。

6 種のプリセットや `rules-audit` に `turbo` を付けた場合は理由を説明して通常の読み取り専用確認へ戻り、`init` / `mine` / `learn` に付けた場合は停止して元のコマンド利用を案内します。

### 3. 6 つの高頻度ライフサイクル＆運用プリセット

自由記述に加え、開発と運用で頻出する 6 場面のオンデマンド・プリセットを内蔵しています（詳細は [references/lifecycle-presets.md](references/lifecycle-presets.md)）。**すべて単一の `$evo` 入口に束ねて必要なときだけ読み込むため、`<skills>` 一覧を汚さず平時コストは厳密に `0 B` です。**

| 明示コマンド（EN / ZH エイリアス） | 解決する頻出課題 | 読み取り専用出力（実行前は必ず確認停止） |
|---|---|---|
| `$evo status` / `evo 状态` | 久々に開いたリポジトリの進捗不明、ブランチ／worktree 散乱、ドキュメントと実装の乖離 | 5 欄コールドスタート診断：現在地＋Git/worktree 分類＋`Claim-vs-Code` 突合＋最優先ギャップ＋次の一手 |
| `$evo kickoff` / `evo 初始化` | 立ち上げ初日に死文書を量産して不変条件を落とす、または既存裸リポジトリに規約がない | 2 モード：最小骨格＋Day-1 防坑契約＋`Reference Slice` 指示、または既存リポジトリから `<= 4 KiB` `AGENTS.md`＋`DOMAIN_MAP.md` を逆生成 |
| `$evo checkup` / `evo 体检` | 反復後に計算ロジック重複・循環依存・利用者ゼロの互換層が溜まった | 4 軸アーキテクチャ点検＆複雑さ削減（`SSOT` 単一書込行列／循環依存／死んだシム棚卸し／空集合ゲート検査）＋収束指示 |
| `$evo ops` / `evo 运维` | 本番サービスの稼働確認、障害切り分け、根本原因の特定 | 4 ブロック読み取り専用診断：実測状態（未検証項目明記）→異常と除外済み仮説→根本原因→優先度付き対策案 |
| `$evo handoff` / `evo 移交` | コンテキスト上限での別窓引き継ぎや外部委譲で前提やレッドラインが抜ける | 無状態 6 要素引き継ぎパック（絶対パス＆`SHA`＋否定済み袋小路＋**ハード契約 vs ソフト手順分離**＋`Receipt-to-Diff` 検収テンプレート） |
| `$evo closeout` / `evo 收口` | リリース前の最終仕上げで主経路破壊・UI への技術用語漏れ・一時ファイル残存を防ぐ | 5 項目プリフライト（主経路切戻し／UI ゼロ専門語スキャン／証拠レベル確認／最小限ドキュメント同期／一時物＆不要 worktree 清掃） |

`ops` は終始読み取り専用です。本番設定・ファイアウォール変更や再起動を行う場合は `$evo <具体的な変更内容>` で起動するか、診断結果から項目を選ぶと自動的にモード A へ遷移し安全ガード付きで確認ゲートに停止します。

---

## 3. 実戦コンパイル例

### 例 1：多店舗向け業務フォームとバッチ処理

**元の入力：**
```text
$evo 各店舗の月次評価・人員入力画面を直したい。カードが大きすぎて見づらいし、新人の口座番号が1件抜けただけで給与バッチ全体が止まる。あと店舗側にボーナス原資の上限額は見せたくない（上限ギリギリまで使い切るのを防ぎたい）。
```

**`$evo` のコンパイル出力：**
> **概念アンカーと落とし穴：**
> - **High-Density Data Grid Ergonomics & Progressive Disclosure**：業務テーブルを巨大なマーケティング風カードで囲ってしまう失敗を防止；
> - **Partial-Success Isolation, Ingest-Then-Flag & Alert-by-Exception**：全カラム `NOT NULL` や全店舗一括トランザクションで 1 件の欠損が全体を止める失敗を防止；
> - **Anti-Gaming Role-Scoped Information Disclosure**：API レスポンス層で店舗ロールから上限額・残枠を除去し、超過有無の真偽値のみ返却。
>
> *（現在リポジトリの実パスに基づく自己完結した実行指示コードブロックを出力し、確認ゲートで停止）*

### 例 2：AIGC キャラクター動画・音声合成パイプライン

**元の入力：**
```text
$evo キャラ動画のテストが遅すぎるし、6秒目で瞬きして振り向くと顔が変わってしまう。さらに校正済みの専門用語ナレーションが動画モデルを通すとまた読み間違えられる。
```

**`$evo` のコンパイル出力：**
> - **Proxy-First Iterative Rendering & Quality-Gated Upscaling** ＋ **Zero-VRAM Recipe Preflight**
> - **First-Last Frame Conditioning & Prior-Reset Guard**
> - **Authoritative Audio & Passthrough Remux**（`-c:a copy`）

---

## 4. クイックインストールと Day-0 セットアップ

### 1. スキルの導入

```bash
mkdir -p ~/.agents/skills
git clone https://github.com/huanmeiliuguang/evo.git ~/.agents/skills/evo
```

### 2. 状況に応じた 3 つの開始ルート

#### ルート A：3 分高速マイニングで個人辞書を構築（ローカル対話ログや Git 履歴がある場合に推奨）

外部依存ゼロのオフライン脱敏マイナー（[scripts/mine_human_dialogues.py](scripts/mine_human_dialogues.py)）と私設辞書スキャフォールド（[scripts/build_index.mjs](scripts/build_index.mjs)）を同梱しています。**Claude Code、Codex、Gemini/Antigravity、Pi、Cursor、Cline、Roo Code** を自動スキャン（メッセージ単位の ISO-8601 `--since` 絞り込み、単発機械ディスパッチの自動除外、`--git-repos` による `fix/revert` コミット補完に対応）：

```bash
# 1. 編集可能な個人辞書の骨格を1秒で生成（~/.config/evo/knowledge に分離配置）
node ~/.agents/skills/evo/scripts/build_index.mjs --init

# 2. ローカル対話ログをオフラインで脱敏発掘（任意で --git-repos ~/Projects を追加）
python3 ~/.agents/skills/evo/scripts/mine_human_dialogues.py \
  --out ~/.config/evo/mining_output \
  --git-repos ~/Projects

# 3. AI エージェントで実行：30KB 未満の quick_start_pack.md のみを読み、約3分で初版を蒸留
$evo init
```

全量発掘したい場合は `$evo mine --full` で `pure_human_shards/` を分割精読できます。詳細は [references/init-and-mining-guide.md](references/init-and-mining-guide.md) を参照してください。

#### ルート B：履歴が少ない場合は先に骨格を作り使いながら育てる

`node ~/.agents/skills/evo/scripts/build_index.mjs --init` だけで 40 項目の汎用シードが編集可能な Markdown 母本として展開されます。以降は難所を越えるたびに `$evo learn` で自分の表現を育てられます。

#### ルート C：設定ゼロで今すぐ試す（Starter Seed Fallback）

クローン直後にそのまま `$evo <要望>` や `$evo status` を呼ぶだけで、内蔵の **40 項目クロスドメイン初期索引**（[references/starter-canonical-index.md](references/starter-canonical-index.md)）へ自動フォールバックします。

---

## 5. 継続進化と劣化防止メカニズム

1. **単一ソースコンパイル（[scripts/build_index.mjs](scripts/build_index.mjs)）**：人間が読む Markdown 辞書を唯一の編集源とし、`evo-canonical-index.md` を決定論的に生成（`--check` で `#L` 行番号・重複 ID・`SKILL.md <= 4 KB` を自動検証）。
2. **新規追加より同義統合を優先（`$evo learn`）**：同じ仕組みに新しい口語表現が増えただけなら既存項目のトリガー列へ統合し、サイズ肥大を防ぎつつ再現率を向上。
3. **差分マイニングとルール重複監査（`--since` ＋ `$evo rules-audit`）**：節目ごとに新規メッセージのみを抽出し、グローバル規則と `AGENTS.md` の重複堆積を定期的に掃除。

---

## 6. ディレクトリ構成とプライバシー分離

```text
evo/
├── SKILL.md                              # 明示コンパイラ中核規約（厳密に <= 4 KB、平時 0 ロード）
├── README.md                             # 英語メインドキュメント
├── README.{zh-CN,fr,de,ja,ko}.md         # 中国語 / フランス語 / ドイツ語 / 日本語 / 韓国語ドキュメント
├── LICENSE                               # MIT ライセンス
├── agents/openai.yaml                    # 明示呼び出し固定（allow_implicit_invocation: false）
├── references/
│   ├── lifecycle-presets.md              # 6 種のライフサイクル＆運用プリセット
│   ├── init-and-mining-guide.md          # Day-0 マイニングと蒸留手順書
│   ├── rule-adaptation-guide.md          # 4 系統トリアージ運用ガイド
│   └── starter-canonical-index.md        # 40 項目スターター索引＆テンプレート
└── scripts/
    ├── mine_human_dialogues.py           # 依存ゼロ・オフラインマイナー（7 ツール＋--since＋Git 対応）
    └── build_index.mjs                   # 単一ソース索引コンパイラ・--init 生成・整合性検証
```

- **エンジンと個人データの物理分離**：`evo/` 内には個人のリポジトリ名・ホスト名・業務データを一切含めず、個人辞書は `~/.config/evo/` や独自のナレッジリポジトリに独立保管します。
