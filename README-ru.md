> **Статус (2026-12-29)**: Базовые функции защиты консолидируются в `dsh-security-pack` (порядок `dsh-security-pack -> dsh-mask`). Этот репозиторий остаётся на поддержке совместимости (выровнен с `DSH 0.4.1-alpha.1` и сканированием PTC `run_code` по умолчанию); для новых установок рекомендуется `dsh-security-pack`.

# dsh-defend

**Защита DeepSeek Harness от промпт-инъекций, джейлбрейков и утечек секретов.**

*Правила решают известное, стражи закрывают остальное — и каждое решение фиксируется в аудите.*

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

```sh
dsh plugin --profile web add dsh-defend
```

## Что такое dsh-defend?

`dsh-defend` — детерминированный плагин защиты DeepSeek Harness от промпт-инъекций, джейлбрейков и утечек секретов. Официальная песочница и система подтверждений сохраняют полномочия исполнения; плагин закрывает риски контента до модели и добавляет fail-closed страж от рекурсивного удаления.

![Конвейер обнаружения dsh-defend](docs/assets/dsh-defend-flow-v5-light.svg)

## Поддержать проект

Входит в семейство плагинов PerryLink DSH под лицензией Apache-2.0. Если плагин полезен, поставьте репозиторию звезду.

## Бенчмарк

![Red-team бенчмарк dsh-defend](docs/assets/dsh-defend-evidence.png)

105 образцов (75 положительных / 30 отрицательных) · F1 1.000 по каждой категории (см. `benchmark/RESULTS.md`).

## Совместимость

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (проверено на `dsh-v0.4.1-alpha.1`, включая PTC `run_code` и аудит `appendPluginRecord`).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **Платформа**: Все (чистый хост, без нативного кода, `network:none`).

## Возможности

1. **Страж опасного удаления**: отклоняет рекурсивное удаление по относительным путям, защищённым каталогам и удалённым SSH-хостам на `tools/pre-execute` и `tools.guard`.
2. **Детерминированный сканер (72 правила)**: 25 правил инъекций, 25 джейлбрейков (чистый TS Aho-Corasick) и 22 шаблона секретов с нормализацией NFKC, очисткой невидимых символов и свёрткой гомоглифов.

![Демо dsh-defend](docs/assets/dsh-defend-demo.gif)

## Статус поддержки

Поддержка совместимости (v0.5.6, выровнено с `DSH 0.4.1-alpha.1`). Новые функции развиваются в `dsh-security-pack`.

## Быстрый старт

1. Установите плагин: `dsh plugin --profile web add dsh-defend`.
2. Перезапустите профиль и отправьте тестовый ключ-заглушку (`sk-test-1234567890`) в безопасной сессии.
3. Выполните `/defend` или `/defend doctor` для проверки правил и очищенного аудита.

## Установка и удаление

```sh
dsh plugin --profile web add dsh-defend
dsh plugin --profile web remove dsh-defend
```

## Конфигурация

| Ключ | По умолчанию | Описание |
| --- | --- | --- |
| `enabled` | `true` | Общий переключатель обоих слоёв |
| `action` | `deny` | Действие стража удаления (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | Shell-инструменты под контролем стража |
| `detection.enabled` | `true` | Включает детерминированный сканер |
| `detection.maxScanChars` | `160000` | Лимит символов на сканирование; хвост обрабатывается по самой строгой политике |
| `detection.normalizeUnicode` | `true` | NFKC + удаление zero-width + свёртка гомоглифов |
| `detection.secretMinEntropy` | `3.0` | Минимальная энтропия Шеннона для секретов (`0` отключает) |
| `detection.injectionAction` | `ask` | Действие при инъекции (`allow` / `ask` / `block`) |
| `detection.jailbreakAction` | `ask` | Действие при джейлбрейке (`allow` / `ask` / `block`) |
| `detection.secretAction` | `ask` | Действие при утечке секрета (`allow` / `ask` / `block`) |
| `detection.secretBlockCritical` | `true` | Всегда блокировать критичные секреты |
| `detection.scanContexts` | `true` | Сканировать system prompt и описания инструментов |
| `detection.contextAction` | `allow` | Действие для находок в контексте (`allow` / `ask` / `block`) |
| `detection.scanModelOutput` | `true` | Аудит зафиксированного вывода модели |
| `detection.ruleActions` | `{}` | Переопределение действий по ID правила |
| `detection.audit` | `true` | Писать события `plugin:dsh-defend/detection` |
| `detection.allowUnmarkedAudit` | `false` | Совместимость со старыми хостами до 0.2.3 |
| `detection.maxReportEntries` | `200` | Размер кольцевого буфера в памяти |
| `registerCommand` | `true` | Регистрировать команду `/defend` |
| `registerTool` | `true` | Регистрировать инструмент `defend_report` |

## Инструменты и интерфейсы

- `defend_report`: статистика по семействам и последние 20 очищенных записей.
- `/defend` и `/defend doctor`: сводка и диагностика правил/хоста.
- `ctx.defend` и `dsh-defend/detect`: внутрипроцессный сервис и подэкспорт.

## Права и данные

Заявлены только `session:append`, `session:read`, `tools:observe` и `network:none`. Без сетевых запросов, записи на диск и хранения сырых секретов.

## Границы безопасности

- Слой обнаружения, а не орган исполнения; приоритет у официальной песочницы.
- Fail-closed при отсутствии подтверждения; `tools.guard` исключает обход `block`.
- Ограниченное сканирование (`detection.maxScanChars`) без скрытого пропуска хвоста.

## Известные ограничения

- Детерминированные правила не заменяют семантический анализ новых видов обфускации.
- Вывод модели аудируется после фиксации (`enforced: false`).

## Разработка

```sh
pnpm install
pnpm run check
```

## Совместимость с другими плагинами DSH

Интегрируется с `dsh-mask` и `dsh-security-pack` через `ctx.defend` и аудит сессии.

## Темы

`dsh`, `dsh-plugin`, `deepseek-harness`, `prompt-injection`, `jailbreak`, `secret-scanning`, `llm-security`.

## Участники

Поддерживается PerryLink и участниками сообщества.

## Семейство плагинов DSH PerryLink

Часть экосистемы PerryLink Apache-2.0; подробнее в `docs/compatibility.md` и `CHANGELOG.md`.

## Лицензия

Распространяется по лицензии [Apache-2.0](LICENSE).
