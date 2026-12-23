# Evo（진화론 · Theory of Evolution, `ToE`）

[English](README.md) | [简体中文](README.zh-CN.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [日本語](README.ja.md) | **한국어**

> 기본 동작이 변경되었습니다. 최신 설명은 [영문 README](README.md)를 참고하세요.

> **AI 와의 고통스러운 재작업 루프를 필요할 때만 호출하는 개인 전문 용어 사전과 컨텍스트 부담 0 의 프롬프트 컴파일러로 진화시키세요.**

---

## 1. 철학: 왜「진화론(`ToE`)」이 필요한가?

코드 생성과 멀티 에이전트 병렬 실행이 흔해질수록, 헤비 유저들은 똑같은 벽에 부딪힙니다. **토큰을 거의 무제한으로 쥐고 있어도 같은 문제로 AI 와 5~6차례 줄다리기를 벌이고, 고칠수록 코드가 더 꼬이는 현상**입니다.

수천 건의 실제 인간-AI 협업 세션을 분석해 보니 품질 상한을 막는 원인은 **세 가지 함정**으로 압축되었습니다.

1. **모호한 일상어 함정 (Colloquial Ambiguity Trap)**
   사람은 직감적으로 “뭔가 이상하다”는 걸 금방 느끼지만 증상을 일상어로 말합니다. *“돈 계산 틀리지 마”, “한 명 계좌번호가 빠졌다고 전체 급여 배치를 멈추지 마”, “톱레벨 설계 좀 해줘”, “영상 6초에 눈 깜빡일 때 캐릭터 얼굴이 바뀌어”*.
   이런 일상어는 LLM 확률 공간에서 수십 가지 어설픈 국소 땜질 해법으로 이어집니다. 반면 정확한 **표준 전문 용어(`Canonical Term`)**——예컨대 `Principal-Bonus FIFO Bucketing`, `Ingest-Then-Flag & Alert-by-Exception`, `First-Last Frame Conditioning`——는 업계가 수십 년간 겪은 시행착오를 몇 개의 토큰으로 압축한 고차원 좌표입니다. 그 단어 하나만으로 성숙한 아키텍처 패턴과 금지해야 할 안티패턴을 단번에 고정할 수 있습니다.

2. **외부 교과서 암기 실패 함정 (Textbook Amnesia Trap)**
   어휘력이 곧 역량의 경계(*Vocabulary is Capability*)라면 기성 CS·영상 용어집을 외우면 되지 않을까요?
   실전에서는 거의 통하지 않습니다. **직접 겪은 고통과 연결되지 않은 남의 용어는 새 문제가 터졌을 때 머릿속에서 떠오르지 않습니다.** 진짜 근육 기억이 되는 사전은 왼쪽 열에 **내가 평소 무심코 내뱉는 원초적 표현과 반려 문구**가 있고, 오른쪽 열에 업계 표준 `Canonical Term` 이 용접되어 있어야 합니다.

3. **프롬프트 비대화와 기계적 과적합 함정 (Prompt Bloat & Robotic Overfitting Trap)**
   경험 정리의 맛을 보고 나면 빠지는 세 번째 함정은 **모든 교훈과 습관, 수십 개의 아키텍처 개념을 전역 `CLAUDE.md` / `AGENTS.md` 나 상시 자동 트리거 스킬에 한꺼번에 쑤셔 넣는 것**입니다.
   그 결과는 치명적입니다.
   - 말문을 열기도 전에 매번 20~30 KB 규칙이 주입되어 심각한 **주의력 희석(Context Rot)** 과 토큰 낭비가 발생합니다.
   - AI 가 단순한 버튼 문구 수정에도 무거운 아키텍처 대용어를 억지로 끼워 맞추는 앵무새가 됩니다.
   - 전역 규칙, 프로젝트 `AGENTS.md`, 스킬 간 내용이 중복되고 서로 충돌합니다.

**Evo(`ToE`)** 는 이 세 함정을 동시에 돌파합니다. **내 실제 대화 로그에서 원광을 채굴해 4갈래 자연선택 분류를 거치고, 평소에는 컨텍스트 비용 `0` 을 유지하다가 명시적으로 호출할 때만 모호한 직감을 저장소 사실 기반의 정밀 실행 지시서로 컴파일하며 실전에서 계속 진화합니다.**

---

## 2. 핵심 아키텍처: 진화 루프와 4갈래 분류 모델

```mermaid
flowchart LR
    A["로컬 AI 세션 로그<br>(Claude / Codex / Gemini / Pi)"] -->|"1. 채굴 (mine)"| B["순수 인간 고통 표현<br>& 다회 재작업 구간"]
    B -->|"2. 4갈래 분류 (Triage)"| C1["기계 판별 가능한 금지선<br>-> 코드 Lint / 테스트 게이트"]
    B --> C2["항상 지킬 공통 협업 규율<br>-> 전역 사용자 규칙 (<12KB)"]
    B --> C3["단일 저장소 고유 사실·검증<br>-> 프로젝트 AGENTS.md (3-4KB)"]
    B --> C4["모호한 증상 -> 해법 공간 앵커<br>-> Evo 개인 전문 사전"]
    C4 -->|"단일 소스 컴파일 (build_index)"| D["1줄 압축 인덱스<br>(canonical-index.md)"]
    E["자유 요청<br>$evo 요청 / $evo turbo 요청"] -->|"동적 인덱스 탐색"| D
    D --> F{"저장소 확인 & rg 용어 선별<br>turbo 직행 조건 충족?"}
    F -->|"기본 또는 강등"| G["자기완결 지시서 출력<br>확인 게이트에서 정지"]
    F -->|"충족"| H["잠금 계약 헤더 출력"]
    G -->|"사용자 승인"| I["실행 및 검증"]
    H -->|"로컬 가역 변경 즉시 실행"| I
    I -->|"실전 새 교훈 ($evo learn)"| C4
    O["$evo ops"] --> P["읽기 전용 점검<br>4블록 진단 시트"]
    P --> Q["확인 게이트에서 정지<br>수정 항목 선택 대기"]
```

### 1. 규칙 체계와의 역할 분담: 4갈래 분류 깔때기

Evo 는 모든 경험을 사전에 밀어 넣지 않습니다. 채굴된 모든 교훈은 네 개의 체를 거쳐 제자리를 찾습니다.

| 경험 유형 | 판단 기준 | 올바른 배치 | 상시 토큰 비용 |
|---|---|---|---|
| **① 결정론적 레드라인** | 정규식·AST·SQL·테스트 단언으로 참/거짓을 기계 판별 가능 | **코드 테스트 / Lint / 저장소 계약 스크립트** (산문 문서에서 퇴역) | `0` |
| **② 범프로젝트 협업 기본선** | 도메인 무관하게 매 대화 시작부터 작동해야 하는 행동 경계(탐색 시 읽기 전용, 권장안 우선, 수동 수정 덮어쓰기 금지 등) | **사용자 전역 규칙** (`~/.codex/AGENTS.md`, `~/.claude/CLAUDE.md`, `~/.gemini/GEMINI.md`) | 극소·일정 (`< 12 KB` 권장) |
| **③ 프로젝트 전용 차분** | 해당 저장소에만 성립하는 디렉터리 소유권, 실제 예외, 검증 명령 | **프로젝트 루트 `AGENTS.md`** (전역 기본값 중복 기재 금지) | 최소 (`3–4 KB` 권장) |
| **④ 도메인 해법 앵커** | 직관적 위화감, 다의적 거대 표현(“톱레벨 설계”, “흐름 정리”), 깊은 아키텍처/UX/미디어 패턴 고정 | **Evo 상세 사전(사람용) + 컴파일된 1줄 인덱스(`$evo` 호출 시 `rg` 조회)** | **평소 `0`** (호출 시 적중 `1–3` 줄만 주입, `< 1.5 KB`) |

자세한 기준은 [references/rule-adaptation-guide.md](references/rule-adaptation-guide.md) 를 참고하세요.

### 2. 기본 확인 게이트와 명시적 `$evo turbo`

`agents/openai.yaml` 에 `allow_implicit_invocation: false` 가 잠겨 있습니다. `$evo` 는 문장 앞·중간·끝 어디든 넣을 수 있으며 스크린샷 첨부나 작성/리뷰 모델 지정도 지원합니다. 두 모드 모두 먼저 읽기 전용으로 인덱스를 찾고 현재 저장소의 `AGENTS.md` 와 대상 코드를 확인한 뒤 `rg` 로 관련 `Canonical Term` `1~3` 개를 고릅니다. 단순한 작업에는 전문 용어를 억지로 붙이지 않으며, 지시서 갱신만 요청하면 코드 블록을 바로 갱신합니다.

| 호출 | 컴파일 후 동작 |
|---|---|
| `$evo <요청>` | 개념 매핑과 함정, 자기완결 지시서 코드 블록, 확인 게이트를 출력합니다. 현재 세션에서 바로 실행하거나 다듬거나 다른 창/에이전트로 복사할 수 있습니다. |
| `$evo turbo <요청>` | 모드 A 자유 요청 전용. 파일 수정 전 **잠금 계약 헤더**(적중 용어, 핵심 계약, 명시적 비목표, 검증 기준)를 출력하고 현재 워크스페이스의 로컬 가역 변경을 즉시 수행·검증해 근거를 보고합니다. |

운영/원격 쓰기, 데이터 삭제·덮어쓰기, 파괴적 Git 작업(`reset --hard`, `push`, remote 변경), 공개 배포, 외부 메시지 발송, 큰 비용, 실질적 방향 모호성, 미커밋 수동 수정과의 충돌, 워크스페이스 외부 또는 비가역 작업이 감지되면 `turbo` 는 **Fail-Closed** 로 자동 강등되어 확인 게이트에 정지합니다.

6대 프리셋이나 `rules-audit` 에 `turbo` 를 붙이면 사유를 설명하고 기본 읽기 전용 확인 모드로 돌아가며, `init` / `mine` / `learn` 에 붙이면 중단하고 원래 명령 사용을 안내합니다.

### 3. 6대 고빈도 라이프사이클 & 운영 프리셋

자유 요청 컴파일 외에도 개발·운영에서 반복되는 6개 관문을 위한 온디맨드 프리셋을 내장했습니다([references/lifecycle-presets.md](references/lifecycle-presets.md)). **모두 단일 `$evo` 진입점 아래 필요할 때만 로드되므로 `<skills>` 목록을 어지럽히지 않으며 평소 추가 비용은 `0 B` 입니다.**

| 명시 명령 (EN / ZH 별칭) | 해결하는 반복 고통 | 읽기 전용 진단 출력 (실행 전 확인 게이트 정지) |
|---|---|---|
| `$evo status` / `evo 状态` | 저장소 복귀 시 진행 상황 불명, 브랜치/worktree/dirty 파일 혼선, 문서와 코드 괴리 | 5칸 콜드스타트 진단표: 현 단계 + Git/worktree 분류 + `Claim-vs-Code` 대조 + 최우선 공백 + 다음 지시서 |
| `$evo kickoff` / `evo 初始化` | 프로젝트 첫날 죽은 문서만 쌓고 불변조건 누락, 또는 규칙 없는 기존 저장소 인수 | 이중 모드: 최소 골격 + Day-1 방어 계약 + `Reference Slice` 지시, 또는 기존 저장소 역스캔으로 `<= 4 KiB` `AGENTS.md` + `DOMAIN_MAP.md` 생성 |
| `$evo checkup` / `evo 体检` | 여러 차례 반복 후 중복 계산, 순환 의존, 소비자 0인 호환 계층 누적 | 4축 아키텍처 점검 & 복잡도 소거(`SSOT` 단일 쓰기 매트릭스 / 순환 의존 / 죽은 심 제거 / 비공집합 게이트 검증) + 정리 지시서 |
| `$evo ops` / `evo 运维` | 운영 서비스 정상 여부 확인, 장애 분리 및 근본 원인 규명 | 4블록 읽기 전용 진단: 실측 상태(미검증 항목 표기) → 이상 및 배제 가설 → 근본 원인 → 단계별 대안 |
| `$evo handoff` / `evo 移交` | 새 창 전환이나 위임 시 맥락 누락, 레드라인 훼손, 가짜 완료 보고 방지 | 무상태 6요소 인수인계 패키지(절대 경로 & `SHA` + 반증된 막다른 길 + **하드 계약 vs 소프트 절차 분리** + `Receipt-to-Diff` 검수 템플릿) |
| `$evo closeout` / `evo 收口` | 배포 직전 주 경로 회귀, UI 내부 용어 노출, 임시 파일·worktree 잔류 방지 | 5항목 프리플라이트(주 경로 롤백/스위치 + UI 무전문어 스캔 + 증거 등급 확인 + 최소 문서 동기화 + 임시물 정리) + 안전 커밋 지시 |

`ops` 는 전 과정 읽기 전용입니다. 진단 후 운영 설정·방화벽 변경이나 서비스 재시작이 필요하면 `$evo <구체 변경>` 으로 실행하거나 진단 제안 중 하나를 선택하면 자동으로 모드 A 로 전환되어 안전 가드레일을 컴파일한 뒤 다시 확인 게이트에 정지합니다.

---

## 3. 실전 컴파일 예시

### 예시 1: 다지점 업무 폼 및 배치 처리

**원본 입력:**
```text
$evo 지점별 월간 성과·인원 입력 화면을 고치고 싶어. 카드가 너무 커서 한눈에 안 들어오고, 신입 한 명 계좌번호가 빠졌다고 전체 급여 배치가 멈춰. 그리고 지점장이 상여금 풀 총액을 보고 한도 끝까지 채워 쓰지 못하게 상한은 숨기고 싶어.
```

**`$evo` 컴파일 출력:**
> **개념 앵커 & 주의할 함정:**
> - **High-Density Data Grid Ergonomics & Progressive Disclosure**: 업무 테이블을 한 화면에 3줄만 보이는 대형 카드로 감싸는 실수 방지
> - **Partial-Success Isolation, Ingest-Then-Flag & Alert-by-Exception**: 전체 컬럼 `NOT NULL` 이나 전 지점 단일 트랜잭션으로 한 건 누락이 전체를 막는 실수 방지
> - **Anti-Gaming Role-Scoped Information Disclosure**: API 응답 계층에서 지점 권한의 상한·잔여 한도 필드를 제거하고 초과 여부 불리언만 반환
>
> *(현재 저장소 경로에 맞춘 자기완결 실행 지시서 출력 후 확인 게이트 정지)*

### 예시 2: AIGC 캐릭터 영상 및 더빙 파이프라인

**원본 입력:**
```text
$evo 캐릭터 영상 테스트가 너무 느리고, 6초에 눈 깜빡이고 고개 돌릴 때 얼굴이 변해. 또 어렵게 교정한 전문 용어 내레이션이 영상 모델을 거치면 다시 틀리게 발음돼.
```

**`$evo` 컴파일 출력:**
> - **Proxy-First Iterative Rendering & Quality-Gated Upscaling** + **Zero-VRAM Recipe Preflight**
> - **First-Last Frame Conditioning & Prior-Reset Guard**
> - **Authoritative Audio & Passthrough Remux** (`-c:a copy`)

---

## 4. 빠른 설치 및 Day-0 초기화

### 1. 스킬 설치

```bash
mkdir -p ~/.agents/skills
git clone https://github.com/huanmeiliuguang/evo.git ~/.agents/skills/evo
```

### 2. 상황에 맞는 3가지 시작 경로

#### 경로 A: 3분 초고속 마이닝으로 개인 사전 구축 (로컬 AI 로그나 Git 이력이 있을 때 추천)

외부 의존성 없는 오프라인 비식별 마이너([scripts/mine_human_dialogues.py](scripts/mine_human_dialogues.py))와 원클릭 사전 스캐폴더([scripts/build_index.mjs](scripts/build_index.mjs))가 포함되어 있습니다. **Claude Code, Codex, Gemini/Antigravity, Pi, Cursor, Cline, Roo Code** 로그를 자동 스캔하며 메시지 단위 ISO-8601 `--since` 필터링, 단일 턴 기계 파견 워커 자동 제외, `--git-repos` 기반 `fix/revert` 커밋 보강을 지원합니다.

```bash
# 1. 편집 가능한 개인 사전 골격을 1초 만에 생성 (~/.config/evo/knowledge 에 분리 저장)
node ~/.agents/skills/evo/scripts/build_index.mjs --init

# 2. 로컬 대화 로그 오프라인 비식별 채굴 (선택: --git-repos ~/Projects)
python3 ~/.agents/skills/evo/scripts/mine_human_dialogues.py \
  --out ~/.config/evo/mining_output \
  --git-repos ~/Projects

# 3. AI 에이전트에서 실행: 30KB 미만 quick_start_pack.md 만 읽어 약 3분 만에 초판 증류
$evo init
```

전체 로그를 깊이 파려면 `$evo mine --full` 로 `pure_human_shards/` 전체를 분할 분석하세요([references/init-and-mining-guide.md](references/init-and-mining-guide.md)).

#### 경로 B: 로그가 적다면 골격부터 만들고 일하면서 키우기

`node ~/.agents/skills/evo/scripts/build_index.mjs --init` 한 줄로 40개 범용 시드를 편집 가능한 Markdown 사전으로 만들고, 이후 난관을 돌파할 때마다 `$evo learn` 으로 내 표현을 축적하세요.

#### 경로 C: 설정 없이 바로 체험 (Starter Seed Fallback)

클론 직후 별도 설정 없이 `$evo <요청>` 이나 `$evo status` 를 호출해도 내장 **40개 범도메인 초기 인덱스**([references/starter-canonical-index.md](references/starter-canonical-index.md))로 자동 폴백됩니다.

---

## 5. 지속적 진화와 부패 방지 장치

1. **단일 소스 컴파일 ([scripts/build_index.mjs](scripts/build_index.mjs))**: 사람이 읽는 Markdown 사전이 유일한 원본이며 `evo-canonical-index.md` 는 자동 생성됩니다(`--check` 로 `#L` 앵커, 중복 ID, `SKILL.md <= 4 KB` 검증).
2. **신규 추가보다 동의어 병합 우선 (`$evo learn`)**: 이미 있는 메커니즘에 새 일상어 표현만 추가된 경우 기존 항목의 트리거 열에 병합해 크기 팽창 없이 적중률을 높입니다.
3. **증분 마이닝 & 규칙 중복 감사 (`--since` + `$evo rules-audit`)**: 마일스톤마다 신규 메시지만 스캔하고 전역 규칙과 `AGENTS.md` 간 중복 누적을 주기적으로 정리합니다.

---

## 6. 디렉터리 구조 및 프라이버시 분리

```text
evo/
├── SKILL.md                              # 명시 컴파일러 핵심 규약 (<= 4 KB, 평소 0 로드)
├── README.md                             # 영문 메인 문서
├── README.{zh-CN,fr,de,ja,ko}.md         # 중국어 / 프랑스어 / 독일어 / 일본어 / 한국어 문서
├── LICENSE                               # MIT 라이선스
├── agents/openai.yaml                    # 명시 호출 잠금 (allow_implicit_invocation: false)
├── references/
│   ├── lifecycle-presets.md              # 6대 라이프사이클 & 운영 프리셋
│   ├── init-and-mining-guide.md          # Day-0 마이닝 및 증류 가이드
│   ├── rule-adaptation-guide.md          # 4갈래 분류 적용 가이드
│   └── starter-canonical-index.md        # 40개 범용 스타터 인덱스 및 템플릿
└── scripts/
    ├── mine_human_dialogues.py           # 무의존 오프라인 마이너 (7개 AI 도구 + --since + Git)
    └── build_index.mjs                   # 단일 소스 인덱스 컴파일러, --init 생성기 및 검증기
```

- **엔진과 개인 데이터의 물리적 분리**: `evo/` 에는 개인 저장소명, 호스트명, 업무 데이터가 전혀 포함되지 않으며 개인 사전은 `~/.config/evo/` 나 별도 지식 저장소에 독립 보관됩니다.
