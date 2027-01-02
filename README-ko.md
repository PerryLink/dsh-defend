> **상태 안내(2026-12-29)**: 핵심 방어 기능은 `dsh-security-pack`(`dsh-security-pack -> dsh-mask` 순서 유지)으로 통합될 예정입니다. 이 단독 저장소는 `DSH 0.4.1-alpha.1` 및 기본 PTC `run_code` 호환성 유지를 계속하며, 신규 설치는 `dsh-security-pack` 사용을 권장합니다.

# dsh-defend

**DeepSeek Harness용 프롬프트 인젝션, 탈옥(Jailbreak) 및 비밀키 유출 방어 플러그인.**

*알려진 위협은 규칙이 판정하고, 나머지는 가드가 지키며, 모든 결정은 감사 기록으로 남깁니다.*

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-defend
```

## 개요

`dsh-defend`는 DeepSeek Harness를 위한 결정론적 보안 스캐너 플러그인입니다. 실행 권한은 공식 샌드박스와 승인 체계에 두고, 모델 도달 전 콘텐츠 위험을 탐지하며 실행 전 fail-closed 재귀 삭제 가드를 제공합니다.

![dsh-defend 탐지 파이프라인](docs/assets/dsh-defend-flow-v5-light.svg)

## 프로젝트 지원

Apache-2.0 라이선스의 PerryLink DSH 플러그인 패밀리 일원입니다. 유용했다면 저장소에 스타를 남겨주세요.

## 벤치마크

![dsh-defend 레드팀 벤치마크](docs/assets/dsh-defend-evidence.png)

105개 샘플(양성 75 / 음성 30) · 전 범주 F1 1.000(`benchmark/RESULTS.md` 참고).

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`(`dsh-v0.4.1-alpha.1` 및 기본 PTC `run_code` 검증).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **플랫폼**: 전 플랫폼(순수 호스트, 네이티브 의존성 없음, `network:none`).

## 핵심 기능

1. **위험 삭제 가드**: 실시간 워크스페이스 밖의 상대 경로, 보호 디렉터리, 비로컬 SSH 대상 재귀 삭제를 `tools/pre-execute`와 `tools.guard`에서 차단.
2. **72개 결정론 규칙 스캐너**: 인젝션 25개, 탈옥 25개(순수 TS Aho-Corasick), 비밀키 22개 패턴을 NFKC 정규화·제로폭 문자 제거·유사 문자 폴딩과 함께 스캔.

![dsh-defend 데모](docs/assets/dsh-defend-demo.gif)

## 유지보수 상태

호환성 유지 모드(v0.5.6, `DSH 0.4.1-alpha.1` 정렬). 신규 기능은 `dsh-security-pack`에서 이어집니다.

## 빠른 시작

1. `dsh plugin --profile web add dsh-defend`로 설치합니다.
2. 프로필 재시작 후 안전한 세션에서 더미 키(`sk-test-1234567890`)를 입력해 차단을 확인합니다.
3. `/defend` 또는 `/defend doctor`로 상태와 비식별 감사 기록을 확인합니다.

## 설치 및 제거

```sh
dsh plugin --profile web add dsh-defend
dsh plugin --profile web remove dsh-defend
```

## 설정

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| `enabled` | `true` | 두 방어 계층의 마스터 스위치 |
| `action` | `deny` | 위험 삭제 가드 동작(`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | 삭제 가드가 검사하는 셸 도구 이름 |
| `detection.enabled` | `true` | 탐지 계층 활성화 |
| `detection.maxScanChars` | `160000` | 회당 최대 스캔 문자 수(초과 꼬리는 최엄격 동작 적용) |
| `detection.normalizeUnicode` | `true` | NFKC + 제로폭 제거 + 유사 문자 폴딩 |
| `detection.secretMinEntropy` | `3.0` | 비밀키 최소 섀넌 엔트로피(`0` 비활성화) |
| `detection.injectionAction` | `ask` | 인젝션 판정(`allow` / `ask` / `block`) |
| `detection.jailbreakAction` | `ask` | 탈옥 판정(`allow` / `ask` / `block`) |
| `detection.secretAction` | `ask` | 비밀키 판정(`allow` / `ask` / `block`) |
| `detection.secretBlockCritical` | `true` | critical 비밀키는 항상 `block` |
| `detection.scanContexts` | `true` | system prompt 및 도구 설명 스캔 |
| `detection.contextAction` | `allow` | 컨텍스트 탐지 시 동작(`allow` / `ask` / `block`) |
| `detection.scanModelOutput` | `true` | 커밋된 모델 출력 감사 전용 스캔 |
| `detection.ruleActions` | `{}` | 규칙 ID별 동작 재정의 |
| `detection.audit` | `true` | `plugin:dsh-defend/detection` 감사 기록 작성 |
| `detection.allowUnmarkedAudit` | `false` | 0.2.3 미만 구버전 호스트용 폴백 |
| `detection.maxReportEntries` | `200` | 인메모리 링 버퍼 최대 항목 수 |
| `registerCommand` | `true` | `/defend` 명령어 등록 |
| `registerTool` | `true` | `defend_report` 도구 등록 |

## 도구 및 인터페이스

- `defend_report`: 패밀리별 통계와 최근 20건의 비식별 기록 요약.
- `/defend`, `/defend doctor`: 상태 요약 및 규칙팩/호스트 진단.
- `ctx.defend`, `dsh-defend/detect`: 프로세스 내 스캐너 서비스 및 독립 서브패스 익스포트.

## 권한 및 데이터

`session:append`, `session:read`, `tools:observe`, `network:none`만 선언합니다. 디스크 쓰기·외부 통신·원본 비밀키 저장이 전혀 없습니다.

## 보안 경계

- 집행 권한이 아닌 탐지 계층이며 공식 샌드박스가 우선합니다.
- 승인 응답기 부재 시 fail-closed, `tools.guard`로 `block` 우회 방지.
- `detection.maxScanChars` 기반 유계 스캔 및 미스캔 꼬리 엄격 처리.

## 알려진 제한 사항

- 결정론적 규칙은 신종 난독화 공격에 대한 의미론적 검토를 대체하지 않습니다.
- 모델 출력 감사는 커밋 후 감사 전용(`enforced: false`)입니다.

## 개발

```sh
pnpm install
pnpm run check
```

## 다른 DSH 플러그인과의 상호운용성

`ctx.defend` 서비스와 세션 감사 이벤트를 통해 `dsh-mask`, `dsh-security-pack`과 연동합니다.

## 토픽

`dsh`, `dsh-plugin`, `deepseek-harness`, `prompt-injection`, `jailbreak`, `secret-scanning`, `llm-security`.

## 기여자

PerryLink 및 커뮤니티 기여자가 유지관리합니다.

## PerryLink DSH 플러그인 패밀리

PerryLink Apache-2.0 DSH 플러그인 생태계의 일원입니다(`docs/compatibility.md`, `CHANGELOG.md` 참고).

## 라이선스

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
