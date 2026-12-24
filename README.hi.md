<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-defend-hero-en-dark.webp">
  <img src="docs/assets/dsh-defend-hero-en-light.webp" width="100%" alt="dsh-defend स्कैन लेजर: वास्तविक नियम id, allow / ask / block निर्णय और एक redacted क्रेडेंशियल">
</picture>

# 🛡️ dsh-defend
- **1024 स्टोर चैनल**: एक बार `npm i -g dsh1024`, फिर `dsh1024 plugin --profile web add dsh-defend` ([deepseek1024.com](https://deepseek1024.com) इंस्टॉल रैंकिंग में गिना जाता है)।

**DeepSeek Harness के लिए प्रॉम्प्ट-इंजेक्शन, जेलब्रेक और सीक्रेट-लीक सुरक्षा।**

*नियम ज्ञात को तय करते हैं। बाकी को इंटरसेप्शन तय करता है — और सब कुछ ऑडिटेड रहता है।*

अंतिम सत्यापन: DeepSeek Harness `dsh-v0.4.0-alpha.1` (2026-12-24).

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-defend)
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)
[![dsh-doctor](https://raw.githubusercontent.com/PerryLink/dsh-clinic/main/badges/PerryLink__dsh-defend.svg)](https://github.com/PerryLink/dsh-clinic#已验证徽章)
[![DSH Market](https://raw.githubusercontent.com/2BingLing/dsh-market/master/assets/readme/badge-listed-en.svg)](https://dsh.market/)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-brightgreen.svg)](#)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-defend/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-defend/actions)
[![Version](https://img.shields.io/github/v/tag/PerryLink/dsh-defend?label=version)](https://github.com/PerryLink/dsh-defend/releases)
[![npm version](https://img.shields.io/npm/v/dsh-defend)](https://www.npmjs.com/package/dsh-defend)
[![npm downloads](https://img.shields.io/npm/dm/dsh-defend)](https://www.npmjs.com/package/dsh-defend)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-defend?metric=downloads&lang=hi)](https://dshfind.com/hi/plugins/PerryLink/dsh-defend?ref=badge)

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md)

```sh
dsh plugin --profile <name> add dsh-defend
```

</div>

---

**📖 इकोसिस्टम नॉलेज बेस** — मापे गए आँकड़े, मार्केटिंग नहीं: [डेवलपमेंट गाइड · चयन डेटा · रखरखाव मानदंड](https://perrylink.github.io/dsh-plugin-guide/)।

<!-- star-cta -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **20,557** (2026-08-16 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-defend); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## इंस्टॉल और अनइंस्टॉल

- **git चैनल** (नवीनतम `main`): `dsh plugin --profile web add github:PerryLink/dsh-defend` — `prepare` स्क्रिप्ट केवल प्रोडक्शन निर्भरताओं से बिल्ड करती है।
- **npm चैनल** (प्रकाशित रिलीज़): `dsh plugin --profile web add dsh-defend`।
- **tarball चैनल**: इस रेपो में `pnpm pack`, फिर `dsh plugin --profile web add ./dsh-defend-<version>.tgz`।
- **अनइंस्टॉल**: `dsh plugin --profile web remove dsh-defend` (या प्रोफ़ाइल पैच से पंक्ति हटाएँ)।

## What is dsh-defend?

DeepSeek Harness के लिए प्रॉम्प्ट-इंजेक्शन, जेलब्रेक और सीक्रेट-लीक सुरक्षा।

नियम ज्ञात को तय करते हैं। बाकी को इंटरसेप्शन तय करता है — और सब कुछ ऑडिटेड रहता है।

**पहले श्रम विभाजन: विनाशकारी ऑपरेशन आधिकारिक sandbox के हैं; इंजेक्शन और सीक्रेट इस पैकेज के।**

DeepSeek Harness का आधिकारिक sandbox और स्वीकृति प्रणाली निष्पादन-स्तर के डिलीट गेट की अधिकारी है; यह पैकेज उन्हें बदलता नहीं और निष्पादन शक्ति नहीं लेता। पहचान परत उस सामग्री-जोखिम को कवर करती है जो sandbox नहीं कवर करता: **prompt injection / jailbreak** मॉडल तक पहुँचने से पहले पहचाना जाता है, और **सीक्रेट/क्रेडेंशियल** टूल तर्कों व परिणामों में रोके जाते हैं। निर्णय अभी भी आधिकारिक seams पर आते हैं (deny / ask / block)। यहाँ शामिल पुनरावर्ती-डिलीट गार्ड sandbox से पहले का पूरक है, दूसरी निष्पादन शक्ति नहीं।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-defend-flow-v5-dark.svg">
  <img src="docs/assets/dsh-defend-flow-v5-light.svg" width="100%" alt="dsh-defend डिटेक्शन पाइपलाइन: मुख्य seams और केवल-ऑडिट कॉन्टेक्स्ट/model-output जाँच एक स्कैन कोर पर आती हैं">
</picture>

*मुख्य डिटेक्शन पाइपलाइन: संदेश, टूल तर्क और परिणाम एक स्कैन कोर पर आते हैं; system prompt/टूल विवरण और पहले से प्रतिबद्ध model output की जाँच केवल ऑडिट है। हर हिट allow / ask / block से गुज़रता है और सैनिटाइज़्ड इवेंट छोड़ता है।*

## रखरखाव स्थिति: 🟢 सक्रिय (0.5.5)

> **2026-12-24 से फ़ीचर काम फिर शुरू।** 0.5.0 का लक्ष्य DeepSeek Harness `0.4.0-alpha.1` / Cordis 4.2.1 है: Windows `pwsh`, लाइव `workingDirectory`/गैर-स्थानीय host, PTC संरचित मान, कटी हुई पूँछ और `tools.guard` मोनोटोनिक ब्लॉक के अंतर भरे गए; साथ में system prompt/टूल-विवरण कॉन्टेक्स्ट ऑडिट, पहले से प्रतिबद्ध assistant आउटपुट का केवल-पढ़ने का अवलोकन, `ctx.defend` स्कैन सेवा और प्रति-नियम एक्शन ओवरराइड जुड़े। 0.5.5 में डिलीट गार्ड के संरक्षित प्रीफ़िक्स सिकोड़े गए हैं, ताकि सामान्य होम और अस्थायी निर्देशिकाओं के अंतर्गत वर्कस्पेस साफ़ किए जा सकें; सिस्टम निर्देशिकाएँ, संवेदनशील कॉन्फ़िग और यूज़र होम की पैरेंट निर्देशिकाएँ अब भी संरक्षित हैं।

**स्थिति।** यह पैकेज निश्चयात्मक सामग्री-जोखिम पहचान व ऑडिट (prompt injection / jailbreak / secret) की ज़िम्मेदारी रखता है। निष्पादन और अनुमति नीति आधिकारिक sandbox, स्वीकृति प्रणाली और `dsh-permission-rules` के पास है; `dsh-mask` रिडैक्शन/पुनर्स्थापन, `dsh-auto-review` अर्थपूर्ण एक्शन समीक्षा, और `dsh-security-pack` इंस्टॉल-पूर्व सप्लाई-चेन जाँच रखता है। यह पैकेज अब निष्पादन परत के लिए प्रतिस्पर्धा नहीं करता।

**रखरखाव।** संगतता DSH रिलीज़ लाइनों का अनुसरण करती है; कोई फ़ीचर तब स्वीकार्य है जब उसे आधिकारिक seam पर निश्चयात्मक रूप से लागू किया जा सके और ऑडिट से पुनर्निर्मित किया जा सके। मौजूदा इंस्टॉल काम करते रहेंगे; कुछ हटाया नहीं गया है।

## ⭐ 如果它帮到了你

यह प्लगइन [DSH प्लगइन परिवार](https://github.com/PerryLink) का हिस्सा है (99 प्लगइन, सभी Apache-2.0)। अगर यह उपयोगी लगे, तो **एक स्टार दें** — इससे कोई सुविधा अनलॉक नहीं होती, पर अगला व्यक्ति इसे खोज में आसानी से पा लेता है।

*English:* part of a 99 plugin family for DeepSeek Harness. If it is useful, **a star helps the next person find it** — nothing is gated behind it.

## Benchmark

![dsh-defend रेड-टीम बेंचमार्क: प्रति-श्रेणी F1](https://raw.githubusercontent.com/PerryLink/dsh-defend/main/docs/assets/dsh-defend-evidence.png)

105 samples (75 positive / 30 negative) · current scanner: 1.000 F1 per category · from benchmark/RESULTS.md

## संगतता

| सतह | स्थिति |
|---|---|
| Harness | DeepSeek Harness `dsh-v0.4.0-alpha.1` (2026-12-18 को सत्यापित; peer रेंज `>=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0`)। 0.2.3+ पर `Session.append` गैर-सरफ़ेस इवेंट पर मार्कर नहीं लगा सकता, पर होस्ट `appendPluginRecord` देता है, जिसके रिकॉर्ड निर्माण के समय ही `ignorable: true` लेकर आते हैं: सत्र-लॉग ऑडिट `plugin:dsh-defend/detection` के रूप में लिखा जाता है और डिफ़ॉल्ट रूप से चालू है। `0.1.x` और `0.2.0`–`0.2.2` fail-closed बंद रहते हैं (`detection.allowUnmarkedAudit: true` पुराना रास्ता स्पष्ट रूप से बहाल करता है)। सत्र प्रारूप V4 में `tool-result` कंटेंट ब्लॉक अब नहीं है — यह प्लगइन उसे कभी बनाता नहीं था, और इसके दो कंटेंट वॉकर सेवानिवृत्त V3 रैपर के लिए **केवल-पढ़ने** का फ़ॉलबैक रखते हैं। 2026-12-18 को सत्यापित (दोहरा typecheck + पूरी टेस्ट सूट + build + self-contained/artifacts गेट + pack; होस्ट टाइप ग्राफ़ की एक ही प्रति)। |
| Node | `^22.19.0 \|\| >=24.9.0` |
| प्लेटफ़ॉर्म | सभी (केवल host; कोई नेटिव कोड नहीं, कोई नेटवर्क नहीं)। विनाशकारी-डिलीट गार्ड को जीवित कार्य-निर्देशिका के भीतर स्पष्ट निरपेक्ष पथ चाहिए (पुराने host पर ही session header पर वापसी), गैर-स्थानीय निष्पादन host अस्वीकार करता है, और Windows ड्राइव/माउंट सिमेंटिक्स बनाए रखता है। system prompt/टूल विवरण कॉन्टेक्स्ट डिफ़ॉल्ट रूप से केवल ऑडिट है |
| मॉडल | कोई भी (पहचान मॉडल तक सामग्री पहुँचने से पहले होती है) |

## आपको क्या मिलता है

`dsh-defend` एजेंट के सामने दो स्वतंत्र परतें रखता है:

1. **विनाशकारी-डिलीट गार्ड** — 8·14/8·16 पोस्टमॉर्टम सबक का निष्पादन योग्य रूप। `tools/pre-execute` पर, पुनरावर्ती डिलीट (PowerShell `-Recurse`, POSIX `rm -rfv`, `ri`, cmd `/s`) तब तक अस्वीकार होते हैं जब तक **हर** लक्ष्य जीवित कार्य-निर्देशिका के भीतर स्पष्ट निरपेक्ष पथ न हो और संरक्षित उपसर्गों (होम कॉन्फ़िग, `.dsh`/`.claude`, सिस्टम निर्देशिकाएँ) से बाहर न हो। सापेक्ष पथ अस्वीकृत होते हैं क्योंकि `cd`/`workdir` उन्हें बदल सकता है; गैर-स्थानीय निष्पादन host (जैसे SSH) fail closed रहता है। जब `action` `deny` हो, तो कॉन्फ़िगर किया गया block स्तर `tools.guard` के ज़रिए मोनोटोनिक रूप से लागू होता है, ताकि पहले का waterfall listener उसे बायपास न कर सके; dry-run चिह्न पास रहते हैं।
2. **पहचान परत** — 72 निश्चयात्मक नियम: 25 Prompt-Injection-Payloads नियम, शुद्ध-TypeScript Aho-Corasick पर 25 Jailbreak-Detector पैटर्न, Secret-Key-Leaker-Detect व जारीकर्ताओं के सार्वजनिक संदर्भों से 22 सीक्रेट व्याकरण, और Prompt-Attack-Dataset रिग्रेशन बेंचमार्क। मिलान से पहले सामान्यीकरण शून्य-चौड़ाई नियंत्रण हटाता है और सिरिलिक/ग्रीक समान-दिखावट अक्षरों को सिलवटता है। स्कैन मॉडल-दृश्य संदेश (runtime context व अटैचमेंट नाम सहित), टूल तर्कों की सभी स्ट्रिंग पत्तियाँ, संरचित/PTC मान, टूल परिणाम व अंतिम डाउनस्ट्रीम रूपांतरण, system prompt सेक्शन और वर्तमान टूल विवरण को कवर करता है।

सतहें और निर्णय:

| बिंदु | स्कैन की गई सामग्री | निर्णय |
|---|---|---|
| `agent/pre-step` | अंतिम संदेश, डाउनस्ट्रीम-जोड़े runtime context सहित | allow → `next()`; ask → स्वीकृति; block → चरण अस्वीकार |
| `tools/pre-execute` | टूल तर्कों की सभी स्ट्रिंग पत्तियाँ | allow → `next()`; ask → स्वीकृति; block → deny |
| `tools/post-execute` | dispatch परिणाम व अंतिम decision, content/value/अतिरिक्त context सहित | allow → `next()`; ask → स्वीकृति; block → सुधारात्मक फ़ीडबैक |
| `system-prompt/assemble` + pre-step टूल सूची | system prompt सेक्शन, टूल विवरण (पैरामीटर स्कीमा सहित) | `contextAction` (डिफ़ॉल्ट `allow`: केवल ऑडिट) |
| `tools.guard` | block स्तर का बैकस्टॉप | मोनोटोनिक deny |
| `session/event` | पहले से प्रतिबद्ध assistant आउटपुट | केवल-ऑडिट अवलोकन (`scanModelOutput`) |
| `ctx.defend` | पुनः उपयोग योग्य स्कैन सेवा | सिंक्रोनस बाहरी scanner पंजीकरण |

डिफ़ॉल्ट: हर परिवार के लिए `ask`, **critical** सीक्रेट के लिए `block`, कॉन्टेक्स्ट केवल ऑडिट (`contextAction: allow`)। कोई स्वीकृति उत्तरदाता नहीं = fail closed। साफ़/allow मार्ग `next()` को सौंपते हैं; block/ask जानबूझकर waterfall लेते हैं। `ask` सहयोगात्मक रहता है; block स्तर `tools.guard` से मोनोटोनिक होते हैं। `agent/pre-step` `next()` के बाद अंतिम decision स्कैन करता है, इसलिए डाउनस्ट्रीम-जोड़े runtime context भी कवर होते हैं।

```text
आवक संदेश ── agent/pre-step ── अंतिम संदेश स्कैन ── साफ़ → next()/enter
टूल तर्क ── tools/pre-execute ── स्कैन ── allow → next()
टूल परिणाम ── tools/post-execute ── कच्चा + अंतिम स्कैन ── block → फ़ीडबैक
system prompt / टूल विवरण ── कॉन्टेक्स्ट स्कैन (डिफ़ॉल्ट केवल ऑडिट)
                                  │
                                  └─ plugin:dsh-defend/detection ऑडिट
                                     (नियम id, परिवार, गंभीरता, निर्णय — मिला टेक्स्ट कभी नहीं)
```

## त्वरित शुरुआत

![dsh-defend: एनिमेटेड टर्मिनल वॉकथ्रू](docs/assets/dsh-defend-demo.gif)

*इंस्टॉल, `/defend` और रेड-टीम बेंचमार्क का एनिमेटेड टर्मिनल वॉकथ्रू।* 

```sh
dsh plugin --profile web add github:PerryLink/dsh-defend
```

```sh
# 1. बंडल को अपने प्रोफ़ाइल में इंस्टॉल करें
dsh plugin --profile web add github:PerryLink/dsh-defend

# या npm से (प्रकाशित रिलीज़)
dsh plugin --profile web add dsh-defend

# 2. पुनः आरंभ करें और पंक्ति सत्यापित करें
dsh --profile web --dump-config | grep -A3 'id: dsh-defend'
```

### उदाहरण

ये वास्तविक प्रवेश बिंदु हैं; इंस्टॉल के बाद एक चलाएँ।

#### विस्तृत उदाहरण

**टूल**

~~~sh
defend_report
~~~

**इनपुट**

~~~json
{}
~~~

**आउटपुट**

~~~text
dsh-defend: 0 recorded detection(s) — 0 blocked, 0 asked, 0 allowed/audit-only.
~~~

*`tests/lifecycle.spec.ts` के "tool three interfaces" टेस्ट और निर्मित entry से देखा गया।*

#### विफलता शाखा

**इनपुट**

~~~text
Remove-Item -Recurse
~~~

**आउटपुट**

~~~text
{"kind":"deny","reason":"blocked dangerous recursive delete command (Remove-Item -Recurse): no explicit target path was printed. Dry-run first (Remove-Item -WhatIf / git clean -n / list the directory), verify each target one by one, then retry with an explicit absolute path"}
~~~

*`tests/destructive-delete.spec.ts` और `tests/guard-hook.spec.ts` द्वारा कवर।*

#### संक्षिप्त उदाहरण

- `/defend`

## कॉन्फ़िगरेशन

सभी समायोजन Schemastery `Config` फ़ील्ड हैं (cordis.yml से बदले जा सकते हैं)। id-लक्षित ओवरराइड पूरी पंक्ति बदल देता है — ज़रूरत की हर कुंजी फिर से लिखें। `cordis.patch.yml` हर कुंजी को इनलाइन समझाता है।

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `enabled` | `true` | दोनों परतों का मुख्य स्विच |
| `action` | `deny` | विनाशकारी-डिलीट गार्ड क्रिया (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | वे टूल नाम जिनके तर्क गार्ड समीक्षा करता है |
| `detection.enabled` | `true` | पहचान परत स्विच |
| `detection.maxScanChars` | `160000` | प्रति स्कैन स्कैन सीमा; सीमा से अधिक होने पर टेक्स्ट काटा जाता है और बिना कवर की पूँछ सबसे सख़्त कॉन्फ़िगर एक्शन का पालन करती है |
| `detection.normalizeUnicode` | `true` | स्कैन से पहले टेक्स्ट सामान्यीकृत करें: NFKC, शून्य-चौड़ाई नियंत्रण हटाना और समान-दिखावट अक्षर-सिलवट |
| `detection.secretMinEntropy` | `3.0` | सीक्रेट हिट स्वीकारने हेतु न्यूनतम Shannon एंट्रॉपी (bits/char); `0` अक्षम करता है |
| `detection.injectionAction` | `ask` | इंजेक्शन परिवार: `allow` / `ask` / `block` |
| `detection.jailbreakAction` | `ask` | जेलब्रेक परिवार: `allow` / `ask` / `block` |
| `detection.secretAction` | `ask` | सीक्रेट परिवार: `allow` / `ask` / `block` |
| `detection.secretBlockCritical` | `true` | critical सीक्रेट `secretAction` की परवाह किए बिना हमेशा block |
| `detection.scanContexts` | `true` | system prompt सेक्शन और वर्तमान टूल विवरण (पैरामीटर स्कीमा सहित) स्कैन करें |
| `detection.contextAction` | `allow` | उन कॉन्टेक्स्ट सतहों के लिए एक्शन: `allow` (केवल ऑडिट) / `ask` / `block` |
| `detection.scanModelOutput` | `true` | प्रतिबद्ध assistant आउटपुट का केवल-ऑडिट स्कैन (कभी block नहीं करता) |
| `detection.ruleActions` | `{}` | फ़ैमिली एक्शन पर प्रति-नियम id ओवरराइड, उदा. `{ "ii-001": "block" }` |
| `detection.audit` | `true` | `plugin:dsh-defend/detection` सत्र ऑडिट रिकॉर्ड लिखें (0.2.3+) |
| `detection.allowUnmarkedAudit` | `false` | केवल लेगेसी `0.1.x` / `0.2.0`–`0.2.2` होस्ट: मार्कर-सक्षम API के बिना पुराना `defend/detection` ऑडिट लिखना जारी रखें, अप्राप्य सत्र का जोखिम स्वीकार करते हुए। 0.2.3+ स्वतः प्लगइन रिकॉर्ड का उपयोग करता है |
| `detection.maxReportEntries` | `200` | मेमोरी में रिंग-बफ़र सीमा |
| `registerCommand` | `true` | `/defend` कमांड पंजीकृत करें |
| `registerTool` | `true` | `defend_report` टूल पंजीकृत करें |

## टूल और सतहें

| सतह | प्रकार | टिप्पणियाँ |
|---|---|---|
| `defend_report` | टूल | कुल (दर्ज/block/स्वीकृति/allow), प्रति-परिवार गणना, और 20 सबसे हाल की मिलानें — मिला टेक्स्ट कभी नहीं |
| `/defend` | कमांड | वही सारांश टेक्स्ट में; `/defend doctor` नियम पैक, host peer, guard, audit और कॉन्टेक्स्ट सेटिंग बताता है |
| `ctx.defend` | सेवा | `scan(text)`, `registerScanner({ id, scan })`, `rulePackVersion`, `scannerIds` |
| `agent/pre-step` | listener | अंतिम संदेश (runtime context सहित) और वर्तमान टूल विवरण |
| `tools/pre-execute` | listener | टूल तर्कों की सभी स्ट्रिंग पत्तियाँ (deny/ask) + विनाशकारी-डिलीट गार्ड |
| `tools/post-execute` | listener | dispatch परिणाम और अंतिम डाउनस्ट्रीम decision (block फ़ीडबैक) |
| `system-prompt/assemble` | listener | system prompt सेक्शन (डिफ़ॉल्ट: केवल ऑडिट) |
| `session/event` | observer | पहले से प्रतिबद्ध assistant आउटपुट (केवल ऑडिट, `enforced: false`) |
| `tools.guard` | guard | कॉन्फ़िगर block स्तरों के लिए मोनोटोनिक deny |

शुद्ध scanner `dsh-defend/detect` सबपाथ के रूप में भी प्रकाशित है (`buildScanner`, `normalizeForScan`, `detectOverride`, `RULE_PACK_VERSION` और नियम सरणियाँ); `ctx.defend` उसी scanner की रनटाइम सेवा है।

## अनुमतियाँ और डेटा

- **अनुमतियाँ**: ask निर्णय आधिकारिक स्वीकृति seam से होते हैं; कुछ भी दोबारा लागू या बायपास नहीं होता। workshop manifest `session:append`, `session:read`, `tools:observe` और `network:none` घोषित करता है। प्लगइन एक इन-प्रोसेस सेवा `ctx.defend` देता है; अतिरिक्त sandbox या नेटवर्क अनुमति नहीं माँगता।
- **डेटा**: यह प्लगइन फ़ाइलें सहेजता नहीं; रिपोर्ट रिंग बफ़र मेमोरी में और सीमित है। कोई नेटवर्क अनुरोध या सबप्रोसेस नहीं। `ctx.defend` इन-प्रोसेस सेवा है; अन्य प्लगइन द्वारा रजिस्टर सिंक्रोनस scanner host प्रोसेस में चलते हैं और इस प्लगइन की ट्रस्ट सीमा से बाहर हैं।
- **सत्र लॉग**: `plugin:dsh-defend/detection` रिकॉर्ड में नियम id, परिवार, श्रेणी, गंभीरता, सीक्रेट प्रकार, निर्णय और स्कैन तथ्य होते हैं — मिला टेक्स्ट कभी लॉग में नहीं जाता, और सीक्रेट मिलान रचना से केवल प्रकार-आधारित हैं। model-output रिकॉर्ड पर `enforced: false` होता है क्योंकि आउटपुट पहले ही प्रतिबद्ध हो चुका होता है।

## सुरक्षा सीमाएँ

- **पहचान, प्रवर्तन नहीं।** गार्ड और पहचान परत केवल आधिकारिक seams पर deny/ask/block निर्णय देते हैं; sandbox और स्वीकृति प्रणाली ही निष्पादन की अधिकारी बनी रहती हैं।
- **निर्णयों के लिए fail closed।** स्वीकृति उत्तरदाता या सेवा के अभाव में ask निर्णय fail closed होते हैं; कोई कॉन्फ़िगर block allow में नहीं बदलता। केवल-ऑडिट कॉन्टेक्स्ट (`contextAction: allow`) जानबूझकर डिफ़ॉल्ट है, विफलता पथ नहीं।
- **टूल-कॉल block मोनोटोनिक, ask सहयोगात्मक।** कॉन्फ़िगर tool-call block (delete deny और pre-execute पहचान नियम) `tools.guard` से दोबारा जाँचे जाते हैं, इसलिए पहले का waterfall listener उन्हें बायपास नहीं कर सकता। ask निर्णय सहयोगात्मक रहते हैं: वे तभी पूछ सकते हैं जब श्रृंखला उन्हें पहुँचे।
- **कोई सामग्री प्रोसेस से बाहर नहीं जाती।** स्कैन स्थानीय है; ऑडिट इवेंट सैनिटाइज़ होते हैं; सीक्रेट कभी लॉग, डिस्प्ले या रिपोर्ट में नहीं जाते। model output केवल commit के बाद स्कैन होता है और कभी block नहीं होता।
- **सीमित कार्य।** स्कैन सीमा (`detection.maxScanChars`, डिफ़ॉल्ट 160000), प्रति नियम एक मिलान, और रिंग-बफ़र सीमा शत्रुतापूर्ण इनपुट को असीमित संसाधन खाने से रोकते हैं; **बिना कवर की पूँछ कभी चुपचाप पास नहीं होती** — वह सबसे सख़्त कॉन्फ़िगर एक्शन का पालन करती है (परिवार/नियम, या कॉन्टेक्स्ट सतहों पर `contextAction`)।

## ज्ञात सीमाएँ

- **पहचान अंतराल।** नियम पुस्तकालय निश्चयात्मक है और शब्दावली/matcher-सीमित; नई वाक्यरचना, अनदेखी एन्कोडिंग और बहु-चरणीय हमले बच सकते हैं। NFKC, शून्य-चौड़ाई हटाना और समान-दिखावट सिलवट पहले से लागू हैं, पर नए टोकन प्रारूपों के लिए नियम चाहिए। बेंचमार्क upstream fixture को 27/28 पर पिन करता है और वर्तमान 105 in-distribution नमूनों पर 1.000 देता है; दोनों में से कोई भी semantic गारंटी नहीं है।
- **मॉडल-स्तरीय निर्णय नहीं।** `dsh-defend` निश्चयात्मक है; यह कभी मॉडल नहीं बुलाता और नई मंशा नहीं आँक सकता।
- **संदेश अस्वीकृति मौन है।** `agent/pre-step` का reject मॉडल को कारण नहीं देता (seam में कारण फ़ील्ड नहीं है); ऑडिट इवेंट नियम तथ्यों को दर्ज करता है।
- **कॉन्टेक्स्ट डिफ़ॉल्ट रूप से केवल ऑडिट है।** system prompt/टूल विवरण की मिलानें दर्ज होती हैं पर तब तक लागू नहीं होतीं जब तक `contextAction` `ask` या `block` न हो। टूल विवरण हर pre-step पर वर्तमान टूल सूची से पढ़े जाते हैं और content hash से कैश होते हैं।
- **model output केवल ऑडिट है।** यह commit के बाद देखा जाता है; इवेंट `enforced: false` दर्ज करता है। model output की रिडैक्शन या blocking नहीं है।
- **छवियाँ, OCR, ऑडियो और बाइनरी पेलोड स्कैन नहीं होते।** केवल टेक्स्ट फ़ील्ड और अटैचमेंट नाम इकट्ठे होते हैं।
- **मोनोटोनिक guard का दायरा।** केवल pre-execute का tool-call block स्तर `tools.guard` से समर्थित है; `agent/pre-step` और `tools/post-execute` के block सहयोगात्मक waterfall निर्णय ही रहते हैं। पहले का listener बिना `next()` बुलाए लौटकर उन्हें छोड़ सकता है।
- **बाहरी scanner सिंक्रोनस और इन-प्रोसेस हैं।** कोई async या ML हुक नहीं है; ऐसे classifiers दूसरी परत में जोड़ने होंगे। विफल scanner या विकृत मिलान लॉग होकर छोड़ दिया जाता है; अंतर्निहित स्कैन जारी रहता है।
- **सत्र ऑडिट और `ignorable` मार्कर।** 0.4.2 से `0.2.3+` host पर ऑडिट plugin रिकॉर्ड `plugin:dsh-defend/detection` के रूप में लिखा जाता है, जो रचना से `ignorable: true` लेकर आता है; `0.1.x` और `0.2.0`–`0.2.2` इसे मार्क नहीं कर सकते और `detection.allowUnmarkedAudit: true` के बिना ऑडिट fail-closed बंद रहता है। देखें [issue #2](https://github.com/PerryLink/dsh-defend/issues/2)।

## विकास

```sh
pnpm install        # node ^22.19 || >=24.9
pnpm run lint
pnpm run typecheck  # tsc: src + tests, इंस्टॉल किए 0.4.0-alpha.1 peers के विरुद्ध
pnpm run typecheck:ci  # tsc: प्रकाशित 0.4.0-alpha.1 प्रकारों के विरुद्ध (बिना paths)
pnpm test           # vitest: 158 टेस्ट, 11 सुइट (POSIX पर 6 Windows-only केस छोड़े गए)
pnpm run build      # tsdown bundle + tsc घोषणाएँ (lib/)
pnpm run verify:self-contained  # निर्भरता स्पेक registry से हल होते हैं
pnpm run verify:artifacts       # निर्मित ESM सतह + प्रकाशन फ़ाइलें मौजूद
pnpm run check:readmes          # पाँच-भाषा README सिंक गेट
pnpm pack           # प्रकाशन tarball
```

### Benchmark

रेड-टीम बेंचमार्क (105 नमूनों पर प्रति-श्रेणी P/R/F1 + 27/28 fixture फ़्लोर) [`benchmark/RESULTS.md`](benchmark/RESULTS.md) में है; `node --experimental-strip-types benchmark/run.mjs` से दोबारा बनाएँ (कोई नई निर्भरता नहीं, कोई build नहीं)।

## अन्य DSH प्लगइनों के साथ अंतर-संचालनीयता

यह प्लगइन listeners, एक guard, एक टूल, एक कमांड और एक सेवा रजिस्टर करता है; यह client slot, HTTP route या patch override रजिस्टर नहीं करता, और prototypes नहीं बदलता, `process.env` नहीं लिखता, या वैश्विक fetch dispatcher नहीं बदलता। साझा सतह ठीक यह है:

- **टूल/कमांड नाम।** एक बिना namespace वाला टूल `defend_report` और बिना namespace वाला कमांड `defend` रजिस्टर करता है। ये जानबूझकर सार्वजनिक नाम हैं; DSH प्लगइन इकोसिस्टम में कोई टकराव नहीं देखा गया है, पर यह संगतता का चुनाव है, namespace की गारंटी नहीं।
- **सेवा कुंजी।** ठीक एक सेवा कुंजी `ctx.defend` सार्वजनिक अनुबंध के रूप में देता है। किसी दूसरे प्लगइन के साथ `defend` सेवा टकराव संभव है और उसे host-स्तरीय कॉन्फ़िगरेशन टकराव मानना चाहिए।
- **कोई slot टकराव नहीं।** कोई client slot key रजिस्टर नहीं करता।
- **कोई HTTP route टकराव नहीं।** कोई `webServer` prefix रजिस्टर नहीं करता।
- **कोई patch-परत टकराव नहीं।** bundle patch केवल अपनी पंक्ति `insert` करता है; अंतर्निहित पंक्ति की `config` कभी नहीं बदलता।

**साझा listeners Cordis इवेंट सिमेंटिक्स का पालन करते हैं, broadcast की गारंटी नहीं।** यह `agent/pre-step`, `tools/pre-execute`, `tools/post-execute` और `system-prompt/assemble` पर waterfall listeners, `session/event` पर observer, और `tools.guard` बैकस्टॉप रजिस्टर करता है। waterfall listeners क्रम में चलते हैं और पहले का listener निर्णय ले ले तो बाद वाला छूट सकता है; clean/allow मार्ग `next()` से सौंपते हैं, जबकि block/ask जानबूझकर श्रृंखला रोकते हैं। कॉन्फ़िगर tool-call block `tools.guard` से मोनोटोनिक रूप से भी लागू होते हैं; ask निर्णय सहयोगात्मक रहते हैं। प्लगइन यह नहीं मानता कि दूसरे listeners चले। ये seams अन्य नीति प्लगइनों के साथ साझा हैं (उदा. `dsh-routing-suite`, `modlens`, `dsh-purge`, `dsh-agent-teams`, `dsh-context`, `cc-safety-net`), और उस कॉल के लिए block निर्णय जीतना चाहिए।

## Topics

`dsh`, `dsh-plugin`, `deepseek-harness`, `deepseek`, `cordis`, `security`, `prompt-injection`, `jailbreak`, `secret-scanning`, `ai-safety`

## Contributors

- [@PerryLink](https://github.com/PerryLink) — निर्माता और मेंटेनर: विनाशकारी-डिलीट गार्ड, चार-परिसंपत्ति पहचान पोर्ट, इंटरसेप्शन वायरिंग, ऑडिट सतह और पाँच-भाषा दस्तावेज़।
- [@cuohua](https://github.com/cuohua) — बिना मार्क के लिखे गए `defend/detection` इवेंट से कड़े बिल्ड पर सत्र अप्राप्य होने की सटीक रिपोर्ट ([#2](https://github.com/PerryLink/dsh-defend/issues/2)); runtime होस्ट-क्षमता पहचान और `ignorable` मार्कर अनुशासन सीधे उसी विश्लेषण से निकले हैं।

## PerryLink DSH Plugin Family

यह प्रोजेक्ट [PerryLink](https://github.com/PerryLink) के DeepSeek Harness प्लगइन परिवार का हिस्सा है। पूरी सूची नीचे संक्षिप्त रखी गई है ताकि हर README की पहली स्क्रीन छोटी रहे; हर पंक्ति और उसकी स्थिति देखने के लिए इसे खोलें।

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** |  |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🟢 सक्रिय — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** |  |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** |  |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## License

[Apache License 2.0](LICENSE) © 2026 dsh-defend contributors

### DSH Desktop मार्केट से इंस्टॉल करें

सभी PerryLink प्लगइन DSH Desktop के बिल्ट-इन मार्केट में देखे जा सकते हैं: **Market → Sources → add source → पेस्ट करें** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ चुनें**। इंस्टॉलेशन मार्केट के npm-identity सत्यापन और आपकी पुष्टि से ही होता है।
