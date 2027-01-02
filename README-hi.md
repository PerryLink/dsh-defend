> **स्थिति नोट (2026-12-29)**: मुख्य सुरक्षा क्षमताएँ `dsh-security-pack` (`dsh-security-pack -> dsh-mask` क्रम) में समेकित की जा रही हैं। यह रिपॉज़िटरी `DSH 0.4.1-alpha.1` और डिफ़ॉल्ट PTC `run_code` स्कैनिंग के साथ संगतता रखरखाव में बनी हुई है; नए इंस्टॉलेशन के लिए `dsh-security-pack` चुनने की सलाह दी जाती है।

# dsh-defend

**DeepSeek Harness के लिए प्रॉम्प्ट-इंजेक्शन, जेलब्रेक और सीक्रेट-लीक सुरक्षा।**

*नियम ज्ञात खतरों का निर्णय करते हैं, गार्ड बाकी की रक्षा करते हैं — और हर निर्णय ऑडिट होता है।*

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-defend
```

## परिचय

`dsh-defend` DeepSeek Harness के लिए एक नियतात्मक सुरक्षा स्कैनर प्लगइन है। आधिकारिक सैंडबॉक्स और अनुमोदन प्रणाली निष्पादन प्राधिकारी बने रहते हैं; यह प्लगइन मॉडल तक पहुँचने से पहले सामग्री जोखिमों की पहचान करता है और निष्पादन से पहले fail-closed विनाशकारी-डिलीट गार्ड जोड़ता है।

![dsh-defend पहचान पाइपलाइन](docs/assets/dsh-defend-flow-v5-light.svg)

## परियोजना का समर्थन करें

यह Apache-2.0 PerryLink DSH प्लगइन परिवार का हिस्सा है। यदि यह उपयोगी लगे तो रिपॉज़िटरी को स्टार दें।

## बेंचमार्क

![dsh-defend रेड-टीम बेंचमार्क](docs/assets/dsh-defend-evidence.png)

105 नमूने (75 सकारात्मक / 30 नकारात्मक) · प्रत्येक श्रेणी F1 1.000 (`benchmark/RESULTS.md` देखें)।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`dsh-v0.4.1-alpha.1` और डिफ़ॉल्ट PTC `run_code` सत्यापित)।
- **Node.js**: `^24.22.3 || >=26.13.1`।
- **प्लेटफ़ॉर्म**: सभी प्लेटफ़ॉर्म (शुद्ध होस्ट, कोई नेटिव कोड नहीं, `network:none`)।

## मुख्य क्षमताएँ

1. **विनाशकारी डिलीट गार्ड**: सापेक्ष पथ, संरक्षित निर्देशिका और गैर-स्थानीय SSH पर पुनरावर्ती डिलीट को `tools/pre-execute` और `tools.guard` पर अस्वीकार करता है।
2. **72-नियम नियतात्मक स्कैनर**: 25 इंजेक्शन, 25 जेलब्रेक (शुद्ध TS Aho-Corasick) और 22 सीक्रेट पैटर्न, NFKC सामान्यीकरण और ज़ीरो-विड्थ सफ़ाई के साथ।

![dsh-defend डेमो](docs/assets/dsh-defend-demo.gif)

## रखरखाव स्थिति

संगतता रखरखाव (v0.5.6, `DSH 0.4.1-alpha.1` संरेखित)। नई सुविधाएँ `dsh-security-pack` में विकसित होती हैं।

## त्वरित शुरुआत

1. `dsh plugin --profile web add dsh-defend` चलाएँ।
2. प्रोफ़ाइल पुनः प्रारंभ करें और सुरक्षित सत्र में प्लेसहोल्डर कुंजी (`sk-test-1234567890`) भेजकर अवरोधन जाँचें।
3. `/defend` या `/defend doctor` से नियम-पैक और सैनिटाइज़्ड ऑडिट देखें।

## इंस्टॉल और अनइंस्टॉल

```sh
dsh plugin --profile web add dsh-defend
dsh plugin --profile web remove dsh-defend
```

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | अर्थ |
| --- | --- | --- |
| `enabled` | `true` | दोनों सुरक्षा परतों का मुख्य स्विच |
| `action` | `deny` | विनाशकारी डिलीट गार्ड क्रिया (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | डिलीट गार्ड द्वारा जाँचे जाने वाले शेल टूल |
| `detection.enabled` | `true` | डिटेक्शन लेयर स्विच |
| `detection.maxScanChars` | `160000` | प्रति पेलोड अधिकतम स्कैन वर्ण |
| `detection.normalizeUnicode` | `true` | NFKC + ज़ीरो-विड्थ हटाना + होमोग्लिफ़ फ़ोल्डिंग |
| `detection.secretMinEntropy` | `3.0` | सीक्रेट मिलान हेतु न्यूनतम शैनन एन्ट्रॉपी (`0` बंद) |
| `detection.injectionAction` | `ask` | इंजेक्शन क्रिया (`allow` / `ask` / `block`) |
| `detection.jailbreakAction` | `ask` | जेलब्रेक क्रिया (`allow` / `ask` / `block`) |
| `detection.secretAction` | `ask` | सीक्रेट क्रिया (`allow` / `ask` / `block`) |
| `detection.secretBlockCritical` | `true` | critical सीक्रेट हमेशा `block` |
| `detection.scanContexts` | `true` | system prompt और टूल विवरण स्कैन करें |
| `detection.contextAction` | `allow` | संदर्भ मिलान क्रिया (`allow` / `ask` / `block`) |
| `detection.scanModelOutput` | `true` | प्रतिबद्ध मॉडल आउटपुट का केवल-ऑडिट स्कैन |
| `detection.ruleActions` | `{}` | नियम ID के अनुसार क्रिया ओवरराइड |
| `detection.audit` | `true` | `plugin:dsh-defend/detection` सत्र ऑडिट लिखें |
| `detection.allowUnmarkedAudit` | `false` | 0.2.3 से पुराने होस्ट हेतु फ़ॉलबैक |
| `detection.maxReportEntries` | `200` | इन-मेमोरी रिंग बफ़र सीमा |
| `registerCommand` | `true` | `/defend` कमांड पंजीकृत करें |
| `registerTool` | `true` | `defend_report` टूल पंजीकृत करें |

## टूल और इंटरफ़ेस

- `defend_report`: श्रेणीवार आँकड़े और हाल के 20 सैनिटाइज़्ड रिकॉर्ड।
- `/defend` और `/defend doctor`: सारांश और होस्ट/नियम निदान।
- `ctx.defend` और `dsh-defend/detect`: इन-प्रोसेस सेवा और सबपाथ एक्सपोर्ट।

## अनुमतियाँ और डेटा

केवल `session:append`, `session:read`, `tools:observe`, `network:none` घोषित। कोई नेटवर्क कॉल या कच्चा सीक्रेट लॉग नहीं।

## सुरक्षा सीमाएँ

- पहचान परत, निष्पादन प्राधिकारी नहीं; आधिकारिक सैंडबॉक्स सर्वोपरि है।
- अनुमोदन अनुपस्थित होने पर fail-closed; `tools.guard` `block` बाईपास रोकता है।
- `detection.maxScanChars` के साथ सीमित कार्य और शेष भाग पर सख्त नीति।

## ज्ञात सीमाएँ

- नियतात्मक नियम नए अस्पष्ट हमलों की सिमेंटिक समीक्षा का विकल्प नहीं हैं।
- मॉडल आउटपुट केवल प्रतिबद्ध होने के बाद ऑडिट होता है (`enforced: false`)।

## विकास

```sh
pnpm install
pnpm run check
```

## अन्य DSH प्लगइनों के साथ अंतर-संचालन

`ctx.defend` और सत्र ऑडिट के माध्यम से `dsh-mask` और `dsh-security-pack` के साथ काम करता है।

## विषय

`dsh`, `dsh-plugin`, `deepseek-harness`, `prompt-injection`, `jailbreak`, `secret-scanning`, `llm-security`।

## योगदानकर्ता

PerryLink और सामुदायिक योगदानकर्ताओं द्वारा अनुरक्षित।

## PerryLink DSH प्लगइन परिवार

PerryLink Apache-2.0 DSH प्लगइन परिवार का सदस्य; विवरण हेतु `docs/compatibility.md` और `CHANGELOG.md` देखें।

## लाइसेंस

[Apache-2.0](LICENSE) लाइसेंस के अंतर्गत उपलब्ध।
