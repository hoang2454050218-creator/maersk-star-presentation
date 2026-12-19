/* ============================================================================
   PROJECT MAERSK — CANONICAL PRESENTER ASSISTANCE DATA (SINGLE SOURCE OF TRUTH)
   Educational Cinematic Edition (26 Beats · Ver A Classroom Compact + Ver B Workshop Extended)
   Keyed strictly by stable sceneId + cueId. Zero hand-maintained duplicates.
   ============================================================================ */
(function (global) {
  'use strict';
  var DATA = {
  "schemaVersion": "cif-presenter-data/v1.0",
  "projectId": "proj-maersk-star-solo-definitive",
  "deckTitle": "The Story Behind the Maersk Star",
  "examDate": "Saturday, 19 December 2026",
  "frozenCommit": "feature/post-exam-storytelling-upgrade",
  "timing": {
    "versionA": {
      "shortLabel": "Classroom",
      "label": "Ver A · Classroom Compact",
      "beats": 26,
      "wordCount": 466,
      "targetSec": 240,
      "hardMaxSec": 250
    },
    "versionB": {
      "shortLabel": "Workshop",
      "label": "Ver B · Workshop Extended",
      "beats": 26,
      "wordCount": 793,
      "targetSec": 339,
      "hardMaxSec": 384,
      "skippedKeys": []
    }
  },
  "pronunciationDisclosure": {
    "vi": "Phiên âm tiếng Việt chỉ là công cụ hỗ trợ đọc gần đúng dễ nhớ trong lớp học, không phải ký hiệu phiên âm IPA chính xác tuyệt đối. Tên riêng Đan Mạch (Maersk, Peter Mærsk Møller, A.P. Møller, Valkyrien, Svendborg) được ghi rõ cách đọc gần đúng chuẩn tiếng Anh quốc tế tách biệt với phát âm Đan Mạch bản ngữ.",
    "en": "Vietnamese phonetics are approximate speaking aids, not strict phonetic transcriptions. Danish proper names distinguish English-friendly classroom approximations from authentic Danish pronunciation."
  },
  "pronunciationAuditLog": [
    {
      "item": "launched",
      "before": "lon-chđ",
      "after": "LON-cht",
      "reason": "Sau âm vô thanh /tʃ/, đuôi quá khứ -ed đọc là /t/ (/lɔːntʃt/), không đọc /d/."
    },
    {
      "item": "solved",
      "before": "xo-lđ",
      "after": "XÓL-vđ",
      "reason": "Bổ sung âm /v/ bị thiếu trong /sɒlvd/."
    },
    {
      "item": "clouds",
      "before": "c-lao-z",
      "after": "c-lao-đz",
      "reason": "Bổ sung âm /d/ trước số nhiều /z/ trong /klaʊdz/."
    },
    {
      "item": "founded",
      "before": "PHAO-địt",
      "after": "PHAON-địt",
      "reason": "Giữ rõ âm mũi /n/ trong /ˈfaʊndɪd/."
    },
    {
      "item": "behind it",
      "before": "bi-HAI-địt",
      "after": "bi-HAIN-địt",
      "reason": "Giữ rõ âm /n/ khi nối d sang it (/bɪˈhaɪnd ɪt/)."
    },
    {
      "item": "seven-pointed",
      "before": "XÉ-vần POI-tịt",
      "after": "XÉ-vần POIN-tịt",
      "reason": "Giữ rõ âm /n/ trong pointed (/ˈpɔɪntɪd/)."
    },
    {
      "item": "Danish",
      "before": "ĐÂY-nịt",
      "after": "ĐÂY-nis",
      "reason": "Âm cuối là /ʃ/ (/ˈdeɪnɪʃ/), tránh đọc nhầm thành /t/."
    },
    {
      "item": "flag",
      "before": "p-lẹc",
      "after": "f-lẹg",
      "reason": "Sửa phụ âm đầu /f/ (không phải /p/) và phụ âm cuối hữu thanh /ɡ/ (/flæɡ/)."
    },
    {
      "item": "scheduled",
      "before": "XKÉ-chuồn",
      "after": "XKÉ-chuồ-đ",
      "reason": "Giữ rõ đuôi quá khứ /d/ trong /ˈskedʒuːld/ (nhất quán chuẩn Anh-Mỹ)."
    },
    {
      "item": "sealed",
      "before": "XIU-lđ",
      "after": "XIL-đ",
      "reason": "Sửa nguyên âm dài /iː/ (/siːld/) thay vì 'iu'."
    },
    {
      "item": "break-bulk",
      "before": "BRÂY-k bâu-k",
      "after": "BRÂY-k băo-k",
      "reason": "Sửa nguyên âm /ʌ/ trong bulk (/bʌlk/) thay vì 'bâu'."
    },
    {
      "item": "ships (plural -s)",
      "before": "síp-s",
      "after": "SÍP-x",
      "reason": "Số nhiều sau âm vô thanh /p/ đọc rõ âm gió vô thanh /s/ (/ʃɪps/), phân biệt với đuôi hữu thanh /z/ ở vessels/containers."
    },
    {
      "item": "1886 & 1904/1928/1975",
      "before": "XÍCH-x / NAI-tin",
      "after": "XÍK-x / NAIN-tin",
      "reason": "Đọc đúng cụm /ks/ trong six (/sɪks/) và giữ âm /n/ trong nineteen (/ˌnaɪnˈtiːn/)."
    },
    {
      "item": "turning point & independent",
      "before": "poi-t / in-đi-PEN-đần",
      "after": "poi-nt / in-đi-PEN-đần-t",
      "reason": "Giữ rõ cụm phụ âm cuối /nt/."
    },
    {
      "item": "endures & remained",
      "before": "in-ĐUA-z / ri-MÂYND",
      "after": "in-ĐIUA-z / ri-MÂY-nđ",
      "reason": "Rõ bán nguyên âm /j/ trong /ɪnˈdjʊərz/ và cụm cuối /nd/ trong /rɪˈmeɪnd/."
    }
  ],
  "chapters": [
    {
      "index": 1,
      "id": "ch-01",
      "title": "CHAPTER 01 — A FAMILIAR SYMBOL",
      "titleVi": "Biểu tượng quen thuộc",
      "sceneId": "scn-01-familiar-symbol",
      "keywords": [
        "White 7-point star",
        "Ships & containers worldwide",
        "More than a century old"
      ]
    },
    {
      "index": 2,
      "id": "ch-02",
      "title": "CHAPTER 02 — THE COURAGE TO CHANGE",
      "titleVi": "Lòng dũng cảm thay đổi",
      "sceneId": "scn-02-courage-to-change",
      "keywords": [
        "1883 Peter Mærsk Møller (sail captain)",
        "Valkyrien wrecked off Scotland",
        "Lost ship & livelihood -> Chose steam",
        "Heat -> Steam -> Pistons -> Propeller",
        "Age 50: learned steam -> LAURA (1886)"
      ]
    },
    {
      "index": 3,
      "id": "ch-03",
      "title": "CHAPTER 03 — A STAR OF HOPE",
      "titleVi": "Ngôi sao hy vọng",
      "sceneId": "scn-03-star-of-hope",
      "keywords": [
        "Earlier voyage BEFORE 1883 storm",
        "Wife Anna seriously ill at sea",
        "Afraid, Peter prayed under dark clouds",
        "One star appeared -> Anna recovered -> Hope"
      ]
    },
    {
      "index": 4,
      "id": "ch-04",
      "title": "CHAPTER 04 — FROM MEMORY TO IDENTITY",
      "titleVi": "Từ ký ức đến bản sắc",
      "sceneId": "scn-04-memory-to-identity",
      "keywords": [
        "1886 Steamship LAURA (bought in Britain)",
        "White 7-point star honoured Anna (6 Oct 1886)",
        "1904 Father Peter + Son A.P. Møller -> Svendborg",
        "Personal hope -> Official company identity"
      ]
    },
    {
      "index": 5,
      "id": "ch-05",
      "title": "CHAPTER 05 — CHANGING WITH THE WORLD",
      "titleVi": "Thay đổi cùng thế giới (Logistics)",
      "sceneId": "scn-05-changing-with-the-world",
      "keywords": [
        "Tramp (no fixed route)",
        "1928 Ford → Scheduled Liner",
        "Break-bulk piece by piece",
        "1975 Adrian Mærsk · 385 containers (NOT TEU)",
        "Intermodal: ship→crane→truck/rail, NO repacking"
      ]
    },
    {
      "index": 6,
      "id": "ch-06",
      "title": "CHAPTER 06 — THE STAR THAT REMAINED",
      "titleVi": "Ngôi sao vẫn còn đó (Kết luận)",
      "sceneId": "scn-06-the-star-that-remained",
      "keywords": [
        "4 eras recall",
        "The world changed (HOLD 4.2s)",
        "Maersk changed with it",
        "But the star remained · Courage & Identity"
      ]
    }
  ],
  "cues": [
    {
      "key": "scn-01-familiar-symbol::beat-01-opening-star",
      "sceneId": "scn-01-familiar-symbol",
      "cueId": "beat-01-opening-star",
      "chapterIndex": 1,
      "chapter": "CHAPTER 01 — A FAMILIAR SYMBOL",
      "chapterVi": "CHƯƠNG 01 — BIỂU TƯỢNG QUEN THUỘC",
      "title": "Opening — The Familiar Star",
      "keywordCue": "White 7-point star · Hook question",
      "actualBeatIndex": 1,
      "versionA": true,
      "versionB": true,
      "verBIndex": 1,
      "englishScriptA": "Good morning, everyone. Look at this white seven-pointed star. What story stands behind it?",
      "englishScriptB": "Good morning, everyone. Look closely at this white seven-pointed star on blue marine steel. Today we use it to explore both maritime history and how visual storytelling works.",
      "wordCountA": 14,
      "wordCountB": 28,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Good morning, everyone.",
          "enStress": "Good **morning**, everyone.",
          "pron": "Gút MO-ning, É-vri-oăn.",
          "vi": "Chào buổi sáng thầy cô và các bạn.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Mỉm cười nhìn cả lớp"
        },
        {
          "id": "p2",
          "en": "Look at this white seven-pointed star.",
          "enStress": "Look at this **white seven-pointed star**.",
          "pron": "Lút-kẹt đít oai-t XÉ-vần POIN-tịt STA.",
          "vi": "Hãy nhìn vào ngôi sao trắng bảy cánh này.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Hướng mắt nhẹ về màn hình"
        },
        {
          "id": "p3",
          "en": "What story stands behind it?",
          "enStress": "What **story** stands **behind** it?",
          "pron": "Oắt XTO-ri xten-z bi-HAIN-địt?",
          "vi": "Câu chuyện nào đứng đằng sau nó?",
          "pauseAfterSec": 0.8,
          "pauseLabel": "NGHỈ 0.8s — tạo tò mò rồi bấm →"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Good morning, everyone. Look closely at this white seven-pointed star on blue marine steel.",
          "enStress": "Good morning, everyone. Look closely at this white seven-pointed star on blue marine steel.",
          "pron": "Gút MO-ning, É-vri-oăn. Lút-kẹt đít oai-t XÉ-vần POIN-tịt STA. Oắt XTO-ri xten-z bi-HAIN-địt?",
          "vi": "Chào buổi sáng thầy cô và các bạn. Hãy nhìn vào ngôi sao trắng bảy cánh này. Câu chuyện nào đứng đằng sau nó?",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Ngắt nhịp tự nhiên"
        },
        {
          "id": "p2",
          "en": "Today we use it to explore both maritime history and how visual storytelling works.",
          "enStress": "Today we use it to explore both maritime history and how visual storytelling works.",
          "pron": "(Đọc tự nhiên theo nhịp Workshop)",
          "vi": "Mở rộng bối cảnh Workshop",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "MORNING — WHITE SEVEN-POINTED STAR — STORY — BEHIND",
      "visualDescription": "Ánh sáng ban mai Bắc Âu quét qua vách thép xanh dương gợn sóng, làm lộ rõ ngôi sao trắng 7 cánh sắc nét (chưa hiện chữ MAERSK hay tiêu đề).",
      "actionSummary": "[CLICK 'Start Presentation with Sound'] → [WAIT 1.5s] để ánh sáng lộ rõ ngôi sao → [SPEAK] → [PAUSE 0.8s] → [NEXT]",
      "revealSec": 2.6,
      "waitSec": 1.5,
      "pauseSec": 0.8,
      "intendedSpeakingSecA": 6.2,
      "intendedSpeakingSecB": 12.4,
      "targetDurationA": 9,
      "targetDurationB": 11,
      "nextAction": "Bấm [→] NGAY KHI dứt câu hỏi '...stands behind it?' để kéo máy quay lùi ra cảng container.",
      "pauseGuidance": "Ngừng 0.4s sau 'everyone.' (mỉm cười nhìn cả lớp); dừng 0.8s sau câu hỏi để tạo tò mò trước khi bấm.",
      "recovery": {
        "en": "Good morning, everyone. Today I will share the real story behind the white Maersk star.",
        "pron": "Gút MO-ning, É-vri-oăn. Tờ-ĐÂY ai uyn se đờ ria-l XTO-ri bi-HAIN-đ đờ oai-t Mơ-sk STA.",
        "vi": "Chào buổi sáng mọi người. Hôm nay tôi sẽ kể câu chuyện thực sự đằng sau ngôi sao trắng của Maersk.",
        "facts": [
          "White 7-pointed star",
          "Opening hook question"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Maersk",
          "ipa": "/mɛərsk/",
          "pron": "Mơ-sk",
          "isDanishApprox": true,
          "danishNote": "Đan Mạch gốc [mɛɐ̯sk] (gần như 'Me-ớc', ngắn, không cuộn chữ r); trong lớp English for Logistics dùng chuẩn tiếng Anh quốc tế 'Mơ-sk'.",
          "meaningVi": "Tập đoàn hàng hải & logistics Maersk"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-01-familiar-symbol/beat-01-opening-star.jpg"
    },
    {
      "key": "scn-01-familiar-symbol::beat-02-modern-world",
      "sceneId": "scn-01-familiar-symbol",
      "cueId": "beat-02-modern-world",
      "chapterIndex": 1,
      "chapter": "CHAPTER 01 — A FAMILIAR SYMBOL",
      "chapterVi": "CHƯƠNG 01 — BIỂU TƯỢNG QUEN THUỘC",
      "title": "The Modern World — More Than a Logo",
      "keywordCue": "Ships & containers · Not just a logo",
      "actualBeatIndex": 2,
      "versionA": true,
      "versionB": true,
      "verBIndex": 2,
      "englishScriptA": "Today, we see this star on Maersk ships and containers worldwide. It looks like a modern logo—yet its story began over a century ago.",
      "englishScriptB": "Today we see this star on Maersk ships and containers across every major port. Most people assume it is simply a modern corporate logo—yet its real origin began in a personal struggle more than a century ago.",
      "wordCountA": 24,
      "wordCountB": 37,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Today, we see this star on Maersk ships and containers worldwide.",
          "enStress": "Today, we see this star on **Maersk** ships and **containers** **worldwide**.",
          "pron": "Tờ-ĐÂY, uy xi đít STA on MƠ-sk SÍP-x èn cần-TÂY-nơ-z UƠL-đ-oai-đ.",
          "vi": "Ngày nay, chúng ta thấy ngôi sao này trên các con tàu và container Maersk khắp thế giới.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Đón cảnh tàu Emma Mærsk mở rộng"
        },
        {
          "id": "p2",
          "en": "It looks like a modern logo—",
          "enStress": "It looks like a modern **logo**—",
          "pron": "Ít lúk-x lai-kờ MO-đần LÂU-gâu —",
          "vi": "Trông nó như một logo hiện đại —",
          "pauseAfterSec": 0.5,
          "pauseLabel": "NGHỈ 0.5s — tạo tương phản"
        },
        {
          "id": "p3",
          "en": "yet its story began over a century ago.",
          "enStress": "yet its story began over a **century** ago.",
          "pron": "dẹt ít-x XTO-ri bi-GEN ÂU-vơ ờ XEN-chơ-ri ơ-GÂU.",
          "vi": "nhưng câu chuyện của nó bắt đầu từ hơn một thế kỷ trước.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "SẴN SÀNG BẤM TIẾP → lịch lật về 1883"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Today we see this star on Maersk ships and containers across every major port.",
          "enStress": "Today we see this star on Maersk ships and containers across every major port.",
          "pron": "Tờ-ĐÂY, uy xi đít STA on MƠ-sk SÍP-x èn cần-TÂY-nơ-z UƠL-đ-oai-đ. Ít lúk-x lai-kờ MO-đần LÂU-gâu — dẹt ít-x XTO-ri bi-GEN ÂU-vơ ờ XEN-chơ-ri ơ-GÂU.",
          "vi": "Ngày nay, chúng ta thấy ngôi sao này trên các con tàu và container Maersk khắp thế giới. Trông nó như một logo hiện đại — nhưng câu chuyện của nó bắt đầu từ hơn một thế kỷ trước.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Ngắt nhịp tự nhiên"
        },
        {
          "id": "p2",
          "en": "Most people assume it is simply a modern corporate logo—yet its real origin began in a personal struggle more than a century ago.",
          "enStress": "Most people assume it is simply a modern corporate logo—yet its real origin began in a personal struggle more than a century ago.",
          "pron": "(Đọc tự nhiên theo nhịp Workshop)",
          "vi": "Mở rộng bối cảnh Workshop",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "MAERSK — CONTAINERS — WORLDWIDE — LOGO — CENTURY",
      "visualDescription": "Máy quay lùi liền mạch từ ngôi sao trên container ra hàng chồng container MAERSK và cần cẩu cảng (1.6s), chuyển sang toàn cảnh tàu Emma Mærsk trên biển (3.2s) và tiêu đề 'THE STORY BEHIND / The Maersk Star' (5.2s).",
      "actionSummary": "[CLICK] → [SPEAK NGAY] khi máy quay đang lùi ra chồng container → [PAUSE 0.6s] khi tàu Emma Mærsk & tiêu đề hiện đầy đủ → [NEXT]",
      "revealSec": 5.1,
      "waitSec": 0.3,
      "pauseSec": 0.6,
      "intendedSpeakingSecA": 10.7,
      "intendedSpeakingSecB": 16.4,
      "targetDurationA": 12,
      "targetDurationB": 14,
      "nextAction": "Bấm [→] sau '...a century ago.' để tờ lịch bắt đầu lật ngược thời gian về 1883.",
      "pauseGuidance": "Ngừng 0.5s sau 'modern logo—' đúng lúc tàu Emma Mærsk và tiêu đề lớn hiện trọn vẹn.",
      "recovery": {
        "en": "We see this star on containers everywhere, but its story is more than a century old.",
        "pron": "Uy xi đít STA on cần-TÂY-nơ-z É-vri-ue, bật ít-x XTO-ri i-z mo đen ờ XEN-chơ-ri âu-lđ.",
        "vi": "Ta thấy ngôi sao này trên container khắp nơi, nhưng câu chuyện của nó đã hơn một thế kỷ.",
        "facts": [
          "Modern global symbol",
          "Origin > 100 years ago"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Maersk",
          "ipa": "/mɛərsk/",
          "pron": "Mơ-sk",
          "isDanishApprox": true,
          "danishNote": "Đan Mạch gốc [mɛɐ̯sk] (gần như 'Me-ớc', ngắn, không cuộn chữ r); trong lớp English for Logistics dùng chuẩn tiếng Anh quốc tế 'Mơ-sk'.",
          "meaningVi": "Tập đoàn hàng hải & logistics Maersk"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-01-familiar-symbol/beat-02-modern-world.jpg"
    },
    {
      "key": "scn-02-courage-to-change::beat-03-arrival-1883",
      "sceneId": "scn-02-courage-to-change",
      "cueId": "beat-03-arrival-1883",
      "chapterIndex": 2,
      "chapter": "CHAPTER 02 — THE COURAGE TO CHANGE",
      "chapterVi": "CHƯƠNG 02 — LÒNG DŨNG CẢM ĐỂ THAY ĐỔI",
      "title": "1883 — Captain Peter Mærsk Møller (Age of Sail)",
      "keywordCue": "1883 · Peter Mærsk Møller · Wind & Sail",
      "actualBeatIndex": 3,
      "versionA": true,
      "versionB": true,
      "verBIndex": 3,
      "englishScriptA": "Let us go back to 1883. Danish captain Peter Mærsk Møller commanded a wooden sailing ship. His family lived on wind and sail.",
      "englishScriptB": "Let us rewind to 1883—the final decades of commercial sail. Danish captain Peter Mærsk Møller commanded a wooden barque, and his entire family livelihood depended on wind and sailing ships.",
      "wordCountA": 23,
      "wordCountB": 30,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Let us go back to 1883.",
          "enStress": "Let us go back to **1883**.",
          "pron": "Lét-x gâu bék tu ÂY-tin ÂY-ti THRI.",
          "vi": "Hãy quay ngược về năm 1883.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Nói đúng khi tờ lịch dừng ở 1883"
        },
        {
          "id": "p2",
          "en": "Danish captain Peter Mærsk Møller commanded a wooden sailing ship.",
          "enStress": "**Danish captain** **Peter Mærsk Møller** commanded a **wooden sailing ship**.",
          "pron": "ĐÂY-nis KÉP-tần PI-tơ Mơ-sk MƠ-lơ cờ-MEN-địt ờ U-đần XÂY-ling síp.",
          "vi": "Thuyền trưởng Đan Mạch Peter Mærsk Møller chỉ huy một con tàu buồm gỗ.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Hướng mắt theo con tàu buồm trên biển"
        },
        {
          "id": "p3",
          "en": "His family lived on wind and sail.",
          "enStress": "His family lived on **wind** and **sail**.",
          "pron": "Hít PHE-mơ-li li-vđ on UIN-đ èn XÂY-l.",
          "vi": "Gia đình ông sống dựa vào gió và cánh buồm.",
          "pauseAfterSec": 0.5,
          "pauseLabel": "Bấm → mở cơn bão Valkyrien"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Let us rewind to 1883—the final decades of commercial sail.",
          "enStress": "Let us rewind to **1883**—the final decades of **commercial sail**.",
          "pron": "Lét-x ri-OAI-nđ tu ÂY-tin ÂY-ti THRI — đờ PHAI-nồ ĐÉ-kây-đz ợp cờ-MƠ-sồ XÂY-l.",
          "vi": "Hãy tua ngược về 1883 — những thập kỷ cuối của tàu buồm thương mại.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Khớp tờ lịch dừng hẳn tại 1883"
        },
        {
          "id": "p2",
          "en": "Danish captain Peter Mærsk Møller commanded a wooden barque,",
          "enStress": "**Danish captain** **Peter Mærsk Møller** commanded a **wooden barque**,",
          "pron": "ĐÂY-nis KÉP-tần PI-tơ Mơ-sk MƠ-lơ cờ-MEN-địt ờ U-đần BA-k,",
          "vi": "Thuyền trưởng người Đan Mạch Peter Mærsk Møller lái một tàu buồm gỗ,",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Chuyển nhịp mượt sang cuộc sống gia đình"
        },
        {
          "id": "p3",
          "en": "and his entire family livelihood depended on wind and sailing ships.",
          "enStress": "and his entire family **livelihood** depended on **wind** and **sailing ships**.",
          "pron": "èn hít in-TAI-ơ PHE-mơ-li LAI-v-li-hút đi-PEN-địt on UIN-đ èn XÂY-ling SÍP-x.",
          "vi": "và toàn bộ kế sinh nhai của gia đình ông đều phụ thuộc vào gió và tàu buồm.",
          "pauseAfterSec": 0.5,
          "pauseLabel": "Bấm → mở cơn bão ngoài khơi Scotland"
        }
      ],
      "stress": "1883 — SAILING SHIPS — PETER MÆRSK MØLLER — TURNING POINT",
      "visualDescription": "Tờ lịch treo tường lật ngược từng năm dừng hẳn tại 1883 (3.5s) -> tàu buồm gỗ 1883 sống dậy kèm '1883 / Captain Peter Mærsk Møller / Sailing captain · His livelihood depended on wind and sail.'",
      "actionSummary": "[CLICK] → [WAIT 2.8s] để khán giả xem tờ lịch lật ngược dừng tại 1883 → [SPEAK] đúng lúc tàu 1883 sống dậy → [NEXT]",
      "revealSec": 5.6,
      "waitSec": 2.8,
      "pauseSec": 0.4,
      "intendedSpeakingSecA": 10.2,
      "intendedSpeakingSecB": 13.3,
      "targetDurationA": 11,
      "targetDurationB": 15,
      "nextAction": "Bấm [→] sau '...wind and sail.' để mở cơn bão Valkyrien.",
      "pauseGuidance": "Chờ 2.8s lúc tờ lịch đang xé (đừng nói đè lên tiếng xé lịch); nói 'In 1883' đúng khi lịch dừng hẳn ở 1883!",
      "recovery": {
        "en": "In 1883, Captain Peter Mærsk Møller faced a major turning point.",
        "pron": "In ÂY-tin ÂY-ti THRI, KÉP-tần PI-tơ Mơ-sk MƠ-lơ PHÂY-xt ờ MÂY-jơ TƠ-ning poi-nt.",
        "vi": "Năm 1883, Thuyền trưởng Peter Mærsk Møller đối mặt một bước ngoặt lớn.",
        "facts": [
          "Year: 1883",
          "Captain Peter Mærsk Møller (Denmark)"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Peter Mærsk Møller",
          "ipa": "/ˈpiːtər mɛərsk ˈmɜːlər/",
          "pron": "PI-tơ Mơ-sk MƠ-lơ",
          "isDanishApprox": true,
          "danishNote": "Cách đọc gần đúng tiếng Anh. Đan Mạch gốc [ˈpʰeːdɐ ˈmɛɐ̯sk ˈmølˀɐ] (chữ ø tròn môi như ơ).",
          "meaningVi": "Thuyền trưởng Peter Mærsk Møller (người sáng lập)"
        },
        {
          "word": "Maersk",
          "ipa": "/mɛərsk/",
          "pron": "Mơ-sk",
          "isDanishApprox": true,
          "danishNote": "Đan Mạch gốc [mɛɐ̯sk] (gần như 'Me-ớc', ngắn, không cuộn chữ r); trong lớp English for Logistics dùng chuẩn tiếng Anh quốc tế 'Mơ-sk'.",
          "meaningVi": "Tập đoàn hàng hải & logistics Maersk"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-02-courage-to-change/beat-03-arrival-1883.jpg"
    },
    {
      "key": "scn-02-courage-to-change::beat-04-lost-sailing-ship",
      "sceneId": "scn-02-courage-to-change",
      "cueId": "beat-04-lost-sailing-ship",
      "chapterIndex": 2,
      "chapter": "CHAPTER 02 — THE COURAGE TO CHANGE",
      "chapterVi": "CHƯƠNG 02 — LÒNG DŨNG CẢM ĐỂ THAY ĐỔI",
      "title": "1883 — Valkyrien Wrecked in a Storm off Scotland",
      "keywordCue": "Valkyrien · Storm off Scotland · Ship lost",
      "actualBeatIndex": 4,
      "versionA": true,
      "versionB": true,
      "verBIndex": 4,
      "englishScriptA": "Then disaster struck. In a severe storm off Scotland, his sailing ship, Valkyrien, was wrecked and lost at sea.",
      "englishScriptB": "Then, in December 1883, while sailing from Newport to Glasgow, disaster struck. A brutal gale off Scotland wrecked his sailing barque, Valkyrien—swallowing the ship beneath the North Sea.",
      "wordCountA": 19,
      "wordCountB": 28,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Then disaster struck.",
          "enStress": "Then **disaster** struck.",
          "pron": "Đen đi-ZÁT-xtơ x-trắk.",
          "vi": "Rồi biến cố ập đến.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Chờ sóng bắt đầu dâng mạnh"
        },
        {
          "id": "p2",
          "en": "In a severe storm off Scotland, his sailing ship, Valkyrien,",
          "enStress": "In a **severe storm** off **Scotland**, his sailing ship, **Valkyrien**,",
          "pron": "In ờ xờ-VIA XTO-ơm ọp X-CÓT-lần-đ, hít XÂY-ling síp, Vao-KI-ri-ần,",
          "vi": "Trong một cơn bão dữ ngoài khơi Scotland, con tàu buồm Valkyrien của ông,",
          "pauseAfterSec": 2.4,
          "pauseLabel": "IM LẶNG 2.4s — để sóng & mưa bão nuốt con tàu!",
          "stateHint": "HOLD_AFTER"
        },
        {
          "id": "p3",
          "en": "was wrecked and lost at sea.",
          "enStress": "was **wrecked** and **lost** at sea.",
          "pron": "uơ-z RÉK-t èn LÓ-xt ẹt xi.",
          "vi": "đã bị đắm và mất trắng trên biển.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Bấm → xem hậu quả & quyết định thay đổi (Beat 04B)"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Then, in December 1883, while sailing from Newport to Glasgow, disaster struck.",
          "enStress": "Then, in **December 1883**, while sailing from Newport to Glasgow, **disaster** struck.",
          "pron": "Đen, in đi-XEM-bơ ÂY-tin ÂY-ti THRI, oai-l XÂY-ling phrọm NIU-po-t tu GLÁT-x-gâu, đi-ZÁT-xtơ x-trắk.",
          "vi": "Tháng 12 năm 1883, trên hải trình từ Newport đến Glasgow, tai họa ập đến.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Vào cao trào cơn bão"
        },
        {
          "id": "p2",
          "en": "A brutal gale off Scotland wrecked his sailing barque, Valkyrien—",
          "enStress": "A brutal **gale** off **Scotland** wrecked his sailing barque, **Valkyrien**—",
          "pron": "Ờ BRU-tồ gây-l ọp X-CÓT-lần-đ RÉK-t hít XÂY-ling ba-k, Vao-KI-ri-ần —",
          "vi": "Cơn bão dữ ngoài khơi Scotland đã đánh đắm tàu buồm Valkyrien —",
          "pauseAfterSec": 2.4,
          "pauseLabel": "IM LẶNG 2.4s — khoảnh khắc con tàu biến mất vào bão!",
          "stateHint": "HOLD_AFTER"
        },
        {
          "id": "p3",
          "en": "swallowing the ship beneath the North Sea.",
          "enStress": "swallowing the ship beneath the **North Sea**.",
          "pron": "XO-lâu-ing đờ síp bi-NÍT đờ NO-th xi.",
          "vi": "nhấn chìm con tàu dưới lòng Biển Bắc.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Bấm → Beat 04B Hậu quả & Quyết định"
        }
      ],
      "stress": "STORM — SCOTLAND — LOST — VALKYRIEN — VESSELS — WIND",
      "visualDescription": "Cảnh điện ảnh 3D bão Biển Bắc (8.7s): Valkyrien chống sóng -> mưa bão che khuất -> mặt biển trống trải cùng '1883 · SCOTLAND / Valkyrien / Wrecked in a storm off Scotland.'",
      "actionSummary": "[CLICK] → [WAIT 0.8s] → [SPEAK] câu 1 khi tàu chống sóng → [HOLD / PAUSE 2.4s] để sóng & mưa bão nuốt chửng tàu → [SPEAK] câu 2 khi biển trống & chữ Valkyrien hiện ra → [NEXT]",
      "revealSec": 8.7,
      "waitSec": 0.8,
      "pauseSec": 2.4,
      "intendedSpeakingSecA": 8.4,
      "intendedSpeakingSecB": 12.4,
      "targetDurationA": 12,
      "targetDurationB": 16,
      "nextAction": "Bấm [→] sau '...lost at sea.' để chuyển sang Beat 04B giải thích hậu quả & quyết định học hơi nước.",
      "pauseGuidance": "KHOẢNH KHẮC ĐẮT GIÁ NHẤT CHƯƠNG II: Giữ im lặng trọn 2.4 giây khi sóng lớn & màn mưa bão nuốt chửng Valkyrien (giây 4.5–7.5). Nói câu 2 trầm, chắc khi mặt biển trống trải.",
      "recovery": {
        "en": "Peter lost his sailing ship in a storm off Scotland, showing how fragile sail power was.",
        "pron": "PI-tơ LÓ-xt hít XÂY-ling síp in ờ XTO-ơm ọp X-CÓT-lần-đ, SÂU-ing hao FRÉ-jồ xây-l PAO-ơ uơ-z.",
        "vi": "Peter mất tàu buồm trong cơn bão ngoài khơi Scotland, cho thấy tàu buồm phụ thuộc vào thời tiết thế nào.",
        "facts": [
          "Ship: Valkyrien",
          "Storm off Scotland (1883)",
          "Sail depended on wind"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Valkyrien",
          "ipa": "/vælˈkɪəriən/",
          "pron": "Vao-KI-ri-ần",
          "isDanishApprox": true,
          "danishNote": "Cách đọc gần đúng tiếng Anh (nhấn âm 2 'KI'). Đan Mạch gốc [vælˈkʰyːɐ̯jən] (âm y tròn môi gần 'uy').",
          "meaningVi": "Tên con tàu buồm gỗ bị mất ngoài khơi Scotland năm 1883"
        },
        {
          "word": "Scotland",
          "ipa": "/ˈskɒtlənd/",
          "pron": "X-CÓT-lần-đ",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Vùng biển Scotland nơi tàu Valkyrien gặp bão"
        },
        {
          "word": "Vessel",
          "ipa": "/ˈvesəl/",
          "pron": "VÉ-xồ",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Tàu biển (thuật ngữ hàng hải trang trọng)"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-02-courage-to-change/beat-04-lost-sailing-ship.jpg"
    },
    {
      "key": "scn-02-courage-to-change::beat-04b-cost-and-decision",
      "sceneId": "scn-02-courage-to-change",
      "cueId": "beat-04b-cost-and-decision",
      "chapterIndex": 2,
      "chapter": "CHAPTER 02 — THE COURAGE TO CHANGE",
      "chapterVi": "CHƯƠNG 02 — LÒNG DŨNG CẢM ĐỂ THAY ĐỔI",
      "title": "After the Wreck — Livelihood Lost & Courage to Learn Steam",
      "keywordCue": "Lost livelihood · Wife & 10 children · Why Steam?",
      "actualBeatIndex": 5,
      "versionA": true,
      "versionB": true,
      "verBIndex": 5,
      "englishScriptA": "He lost his ship and his livelihood. The family sailing business closed, yet he had a wife and ten children. So he made a bold choice: to start again with steam.",
      "englishScriptB": "Losing Valkyrien was not just losing one boat. Around the same time, his father-in-law passed away and the family sailing business closed—leaving Peter without his livelihood, while still supporting his wife and ten children. Instead of giving up, he chose to retrain and learn the new technology: steam.",
      "phrasesA": [
        {
          "id": "p1",
          "en": "He lost his ship and his livelihood.",
          "enStress": "He **lost** his **ship** and his **livelihood**.",
          "pron": "Hi LÓ-xt hít síp èn hít LAI-v-li-hút.",
          "vi": "Ông mất con tàu và mất cả kế sinh nhai.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Giọng trầm, nhấn rõ 'livelihood'"
        },
        {
          "id": "p2",
          "en": "The family sailing business closed, yet he had a wife and ten children.",
          "enStress": "The family sailing business **closed**, yet he had a **wife** and **ten children**.",
          "pron": "Đờ PHE-mơ-li XÂY-ling BÍ-z-nịt-x clâu-zđ, dẹt hi hét ờ OAI-ph èn TEN CHIU-đrần.",
          "vi": "Công ty tàu buồm gia đình đóng cửa, nhưng ông vẫn phải lo cho vợ và mười người con.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Chờ dòng vàng 'At 50, he chose...' hiện ra ở 2.8s"
        },
        {
          "id": "p3",
          "en": "So he made a bold choice: to start again with steam.",
          "enStress": "So he made a **bold choice**: to **start again** with **steam**.",
          "pron": "Xâu hi mây-đ ờ BÂU-lđ CHOI-x: tu XTA-t ơ-GEN uýt X-TIM.",
          "vi": "Vì thế ông đưa ra quyết định táo bạo: bắt đầu lại với tàu hơi nước.",
          "pauseAfterSec": 0.5,
          "pauseLabel": "Bấm → mở mặt cắt động cơ hơi nước (Why Steam?)"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Losing Valkyrien was not just losing one boat.",
          "enStress": "Losing **Valkyrien** was not just losing **one boat**.",
          "pron": "LU-zing Vao-KI-ri-ần uơ-z nót jớt LU-zing oăn bâu-t.",
          "vi": "Mất Valkyrien không chỉ đơn thuần là mất một con tàu.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Giải thích chiều sâu hoàn cảnh lịch sử"
        },
        {
          "id": "p2",
          "en": "Around the same time, his father-in-law passed away and the family sailing business closed—",
          "enStress": "Around the same time, his father-in-law passed away and the family sailing business **closed**—",
          "pron": "Ơ-RAO-nđ đờ xây-m tai-m, hít PHA-đơ in lo pát-xt ơ-UÂY èn đờ PHE-mơ-li XÂY-ling BÍ-z-nịt-x clâu-zđ —",
          "vi": "Cùng thời điểm đó, cha vợ ông qua đời và hãng tàu buồm gia đình đóng cửa —",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Tạo lực đẩy nhân quả"
        },
        {
          "id": "p3",
          "en": "leaving Peter without his livelihood, while still supporting his wife and ten children.",
          "enStress": "leaving Peter without his **livelihood**, while still supporting his **wife** and **ten children**.",
          "pron": "LI-ving PI-tơ uýt-ĐAO-t hít LAI-v-li-hút, oai-l xtiu xờ-PO-ting hít OAI-ph èn TEN CHIU-đrần.",
          "vi": "khiến Peter mất nguồn sống, trong khi vẫn phải gánh vác vợ và mười người con.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Đón ánh sáng đồng ấm hiện quyết định ở 2.8s"
        },
        {
          "id": "p4",
          "en": "Instead of giving up, he chose to retrain and learn the new technology: steam.",
          "enStress": "Instead of **giving up**, he chose to **retrain** and **learn** the new technology: **steam**.",
          "pron": "In-XTÉT ợp GÍV-ing ắp, hi châu-z tu ri-TRÂY-n èn LƠN đờ niu tek-NO-lơ-ji: X-TIM.",
          "vi": "Thay vì bỏ cuộc, ông chọn học lại từ đầu để làm chủ công nghệ mới: tàu hơi nước.",
          "pauseAfterSec": 0.5,
          "pauseLabel": "Bấm → mở mặt cắt động cơ hơi nước"
        }
      ],
      "stress": "LOST — LIVELIHOOD — CLOSED — WIFE AND TEN CHILDREN — BOLD CHOICE — STEAM",
      "visualDescription": "Biển bão trống tối dịu thành bản đồ hải đồ 1862 & chân dung tư liệu Peter (trái). Act I: 'He lost his ship — and his livelihood.' (0.5s) -> Act II (2.8s): ánh lửa ấm từ phải hé lên cùng 'Instead of giving up, he chose to start again with steam.' & cầu nối 'Sailing Career Ended -> Studied Steam Engineering -> Why Steam?'",
      "actionSummary": "[CLICK] → [SPEAK Act I] hậu quả mất sinh kế → [PAUSE 0.6s] đón Act II ánh lửa ấm hiện cầu nối 'Why Steam?' → [SPEAK Act II] → [NEXT]",
      "revealSec": 5.4,
      "waitSec": 0.4,
      "pauseSec": 0.6,
      "intendedSpeakingSecA": 13.8,
      "intendedSpeakingSecB": 21.3,
      "targetDurationA": 11,
      "targetDurationB": 19,
      "nextAction": "Bấm [→] ngay sau '...with steam.' để giải thích vì sao hơi nước thay đổi ngành hàng hải!",
      "pauseGuidance": "Nhịp này là CẦU NỐI NHÂN QUẢ quan trọng nhất: nghỉ 0.6s giữa hậu quả (mất tàu & sinh kế) và quyết định (chọn học hơi nước) để khán giả thấm lý do Peter buộc phải thay đổi.",
      "recovery": {
        "en": "He lost his ship and job, so he decided to learn steam power to support his family.",
        "pron": "Hi LÓ-xt hít síp èn jóp, xâu hi đi-XAI-địt tu lơn X-TIM PAO-ơ tu xờ-PO-t hít PHE-mơ-li.",
        "vi": "Ông mất tàu và việc làm, nên quyết định học công nghệ hơi nước để nuôi gia đình.",
        "facts": [
          "Lost Valkyrien & livelihood (1883)",
          "Wife + 10 children",
          "Chose to learn steam"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Livelihood",
          "ipa": "/ˈlaɪvlihʊd/",
          "pron": "LAI-v-li-hút",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Kế sinh nhai / nguồn sống"
        },
        {
          "word": "Technology",
          "ipa": "/tekˈnɒlədʒi/",
          "pron": "tek-NO-lơ-ji",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Công nghệ"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-02-courage-to-change/beat-04b-cost-and-decision.jpg",
      "wordCountA": 31,
      "wordCountB": 48
    },
    {
      "key": "scn-02-courage-to-change::beat-05-steam-engineering",
      "sceneId": "scn-02-courage-to-change",
      "cueId": "beat-05-steam-engineering",
      "chapterIndex": 2,
      "chapter": "CHAPTER 02 — THE COURAGE TO CHANGE",
      "chapterVi": "CHƯƠNG 02 — LÒNG DŨNG CẢM ĐỂ THAY ĐỔI",
      "title": "Why Steam? — Sequential Engine Propulsion",
      "keywordCue": "Heat -> Steam -> Pistons -> Propeller · Less wind dependence",
      "actualBeatIndex": 6,
      "versionA": true,
      "versionB": true,
      "verBIndex": 6,
      "englishScriptA": "Why steam? Unlike sailing ships, heat boils water into steam. Steam pushes pistons, turns the shaft, and spins the propeller—giving ships less dependence on wind and more predictable voyages.",
      "englishScriptB": "Why did steam change maritime logistics? A sailing ship waits for wind. Inside a steamship, coal heat boils water into pressurized steam, steam travels through the pipe to drive twin pistons and a crankshaft, and the bronze propeller pushes the vessel forward—reducing wind dependence and making voyages far more predictable.",
      "wordCountA": 29,
      "wordCountB": 50,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Why steam? Unlike sailing ships, heat boils water into steam.",
          "enStress": "Why **steam**? Unlike sailing ships, **heat** boils water into **steam**.",
          "pron": "Oai X-TIM? Ăn-lai-k XÂY-ling SÍP-x, HÍT boi-lz O-tơ in-tu X-TIM.",
          "vi": "Vì sao là hơi nước? Khác tàu buồm, nhiệt đun sôi nước thành hơi.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Đợi luồng hơi chạy qua ống đồng (giây 1.6–2.8)"
        },
        {
          "id": "p2",
          "en": "Steam pushes pistons, turns the shaft, and spins the propeller—",
          "enStress": "Steam pushes **pistons**, turns the **shaft**, and spins the **propeller**—",
          "pron": "X-TIM PÚ-sịt-z PÍT-xtần-z, tơn-z đờ SÁP-t, èn x-pin-z đờ prờ-PE-lơ —",
          "vi": "Hơi nước đẩy piston, làm quay trục và quay chân vịt —",
          "pauseAfterSec": 0.5,
          "pauseLabel": "Đúng lúc piston bắt đầu chạy & chân vịt đẩy nước (giây 3.0–5.0)"
        },
        {
          "id": "p3",
          "en": "giving ships less dependence on wind and more predictable voyages.",
          "enStress": "giving ships **less dependence on wind** and **more predictable voyages**.",
          "pron": "GÍV-ing SÍP-x LÉT-x đi-PEN-đần-x on UIN-đ èn MO prờ-ĐÍK-tơ-bồ VOI-ij-ịt-z.",
          "vi": "giúp tàu ít phụ thuộc vào gió hơn và có hải trình dễ dự đoán hơn.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Bấm → tuổi 50 vượt kỳ thi tàu hơi nước"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Why did steam change maritime logistics? A sailing ship waits for wind.",
          "enStress": "Why did **steam** change maritime **logistics**? A sailing ship waits for **wind**.",
          "pron": "Oai đít X-TIM chây-nj ME-ri-tai-m lơ-JÍT-xtík-x? Ờ XÂY-ling síp uây-tx phơ UIN-đ.",
          "vi": "Vì sao hơi nước thay đổi ngành hàng hải? Tàu buồm phải chờ gió.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Khớp dòng so sánh SAIL vs STEAM góc trái trên"
        },
        {
          "id": "p2",
          "en": "Inside a steamship, coal heat boils water into pressurized steam,",
          "enStress": "Inside a steamship, **coal heat** boils water into **pressurized steam**,",
          "pron": "In-XAI-đ ờ X-TIM-síp, CÂU-l HÍT boi-lz O-tơ in-tu PRÉ-sơ-rai-zđ X-TIM,",
          "vi": "Trong tàu hơi nước, nhiệt than đun sôi nước tạo hơi áp suất cao,",
          "pauseAfterSec": 0.5,
          "pauseLabel": "Khớp Bước 1 HEAT -> Bước 2 STEAM PRESSURE"
        },
        {
          "id": "p3",
          "en": "steam travels through the pipe to drive twin pistons and a crankshaft,",
          "enStress": "steam travels through the **pipe** to drive **twin pistons** and a **crankshaft**,",
          "pron": "X-TIM TRE-vồ-z thru đờ pai-p tu đrai-v tuyn PÍT-xtần-z èn ờ CRÉNK-sáp-t,",
          "vi": "hơi chạy qua ống đồng đẩy hai piston và trục khuỷu quay,",
          "pauseAfterSec": 0.5,
          "pauseLabel": "Khớp Bước 3 PISTONS & CRANK khởi động từ trạng thái đứng yên"
        },
        {
          "id": "p4",
          "en": "and the bronze propeller pushes the vessel forward—reducing wind dependence and making voyages far more predictable.",
          "enStress": "and the **propeller** pushes the vessel forward—reducing **wind dependence** and making voyages **more predictable**.",
          "pron": "èn đờ bron-z prờ-PE-lơ PÚ-sịt-z đờ VÉ-xồ FO-uơ-đ — ri-ĐIU-xing UIN-đ đi-PEN-đần-x èn MÂY-king VOI-ij-ịt-z fa MO prờ-ĐÍK-tơ-bồ.",
          "vi": "và chân vịt đồng đẩy tàu tiến tới — giảm phụ thuộc gió và giúp hải trình dễ dự báo hơn hẳn.",
          "pauseAfterSec": 0.5,
          "pauseLabel": "Bấm → cắt cảnh hơi nước sang AGE 50"
        }
      ],
      "stress": "GIVING UP — STEAM ENGINEERING — STEAM — PISTONS — PROPELLER — INDEPENDENT OF WIND",
      "visualDescription": "Mặt cắt động cơ hơi nước tuần tự chuẩn cơ học (v6.0): 1. HEAT (0–1.8s, piston ĐỨNG YÊN) -> 2. STEAM PRESSURE chạy dọc ống đồng (1.6–3.1s) -> 3. PISTONS & CRANK khởi động (2.9–4.5s) -> 4. PROPELLER THRUST đẩy nước (4.2–5.9s) -> hiện 'Less dependence on wind. More predictable voyages.'",
      "actionSummary": "[CLICK] → [WAIT 0.6s] khi lửa lò than bùng lên → [SPEAK] giải thích gọn nguyên lý hơi nước khớp 3 bộ phận trên màn hình → [NEXT]",
      "revealSec": 7.1,
      "waitSec": 0.6,
      "pauseSec": 0.3,
      "intendedSpeakingSecA": 12.9,
      "intendedSpeakingSecB": 22.2,
      "targetDurationA": 13,
      "targetDurationB": 20,
      "nextAction": "Bấm [→] sau '...predictable voyages.' để chân vịt cắt cảnh sang tàu hơi nước & tuổi 50.",
      "pauseGuidance": "Liếc mắt/chỉ tay nhẹ theo 3 bộ phận trên màn hình: lò hơi → piston → chân vịt quay.",
      "recovery": {
        "en": "Heat makes steam, steam moves the pistons and propeller, so ships depend less on wind.",
        "pron": "HÍT mâyk-x X-TIM, X-TIM mu-vz đờ PÍT-xtần-z èn prờ-PE-lơ, xâu SÍP-x đi-PEN-đ LÉT-x on UIN-đ.",
        "vi": "Nhiệt tạo hơi nước, hơi đẩy piston và chân vịt, giúp tàu ít phụ thuộc gió hơn.",
        "facts": [
          "1. Heat -> 2. Steam -> 3. Pistons & Crank -> 4. Propeller",
          "Less wind dependence (NOT zero weather risk!)"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Steam engineering",
          "ipa": "/stiːm ˌendʒɪˈnɪərɪŋ/",
          "pron": "X-TIM en-jờ-NIA-ring",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Kỹ thuật động cơ hơi nước"
        },
        {
          "word": "Propeller",
          "ipa": "/prəˈpelər/",
          "pron": "prờ-PE-lơ",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Chân vịt tàu biển"
        },
        {
          "word": "Propulsion",
          "ipa": "/prəˈpʌlʃən/",
          "pron": "prờ-PÂU-sần",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Hệ thống / động lực đẩy tàu (Q&A chuyên ngành)"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-02-courage-to-change/beat-05-steam-engineering.jpg"
    },
    {
      "key": "scn-02-courage-to-change::beat-06-age-fifty",
      "sceneId": "scn-02-courage-to-change",
      "cueId": "beat-06-age-fifty",
      "chapterIndex": 2,
      "chapter": "CHAPTER 02 — THE COURAGE TO CHANGE",
      "chapterVi": "CHƯƠNG 02 — LÒNG DŨNG CẢM ĐỂ THAY ĐỔI",
      "title": "Age 50 — Sail Captain to Steamship Master",
      "keywordCue": "Learned (not invented) · Age 50 · Bought LAURA (1886)",
      "actualBeatIndex": 7,
      "versionA": true,
      "versionB": true,
      "verBIndex": 7,
      "englishScriptA": "Peter did not invent steam—he learned it. At age fifty, he passed his steamship exams and bought his first steamship, Laura.",
      "englishScriptB": "Notice this carefully: Peter did not invent the steam engine. His achievement was human courage—going back to school at age fifty, passing his steamship master exams, and buying his first steamship, Laura, in 1886.",
      "wordCountA": 21,
      "wordCountB": 34,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Peter did not invent steam—he learned it.",
          "enStress": "Peter did **not invent** steam—he **learned** it.",
          "pron": "PI-tơ đít nót in-VEN-t X-TIM — hi LƠN-đ ít.",
          "vi": "Peter không phát minh ra hơi nước — ông đã học để làm chủ nó.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Nhấn rõ 'NOT invent — LEARNED it'"
        },
        {
          "id": "p2",
          "en": "At age fifty, he passed his steamship exams",
          "enStress": "At age **fifty**, he **passed** his **steamship exams**",
          "pron": "Ẹt ây-j PHÍP-ti, hi pát-xt hít X-TIM-síp ig-ZEM-z",
          "vi": "Ở tuổi năm mươi, ông vượt qua kỳ thi bằng thuyền trưởng tàu hơi nước",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Nhấn con số lớn AGE 50"
        },
        {
          "id": "p3",
          "en": "and bought his first steamship, Laura.",
          "enStress": "and bought his **first steamship**, **Laura**.",
          "pron": "èn bo-t hít phơ-xt X-TIM-síp, LO-rờ.",
          "vi": "và mua con tàu hơi nước đầu tiên của mình, tàu Laura.",
          "pauseAfterSec": 0.8,
          "pauseLabel": "NGHỈ 0.8s — hạ giọng chuẩn bị sang Chương III"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Notice this carefully: Peter did not invent the steam engine.",
          "enStress": "Notice this carefully: Peter did **not invent** the **steam engine**.",
          "pron": "NÂU-tịt-x đít KE-fồ-li: PI-tơ đít nót in-VEN-t đờ X-TIM EN-jần.",
          "vi": "Hãy lưu ý: Peter không hề phát minh ra động cơ hơi nước.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Chốt rõ độ chính xác lịch sử"
        },
        {
          "id": "p2",
          "en": "His achievement was human courage—going back to school at age fifty,",
          "enStress": "His achievement was **human courage**—going back to school at age **fifty**,",
          "pron": "Hít ơ-CHI-v-mần-t uơ-z HIU-mần CƠ-rịt-j — GÂU-ing bék tu x-cu-l ẹt ây-j PHÍP-ti,",
          "vi": "Thành tựu của ông là lòng dũng cảm — quay lại học hành ở tuổi 50,",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Nhìn ảnh trường Hàng hải Bogø & AGE 50"
        },
        {
          "id": "p3",
          "en": "passing his steamship master exams, and buying his first steamship, Laura, in 1886.",
          "enStress": "passing his **steamship master exams**, and buying his first steamship, **Laura**, in **1886**.",
          "pron": "PÁT-xing hít X-TIM-síp MÁT-xtơ ig-ZEM-z, èn BAI-ing hít phơ-xt X-TIM-síp, LO-rờ, in ÂY-tin ÂY-ti XÍK-x.",
          "vi": "vượt qua kỳ thi thuyền trưởng tàu hơi nước và mua tàu Laura năm 1886.",
          "pauseAfterSec": 0.8,
          "pauseLabel": "NGHỈ 0.8s — chuyển sang Chương III trầm lắng"
        }
      ],
      "stress": "QUALIFIED — STEAMSHIP CAPTAIN — FIFTY — COURAGE TO CHANGE",
      "visualDescription": "Làn hơi nước quét mở con tàu hơi nước vỏ sắt 1880s & hình ảnh mờ trường hàng hải Bogø, hiện 'HE DID NOT INVENT STEAM — HE LEARNED IT / AGE 50 / Sail Captain → Steamship Master / Bought his first steamship, LAURA (1886).'",
      "actionSummary": "[CLICK] → [WAIT 0.6s] cho làn hơi quét mở tàu → [SPEAK] dứt khoát, truyền cảm hứng → [PAUSE 0.8s] → [NEXT]",
      "revealSec": 2.2,
      "waitSec": 0.6,
      "pauseSec": 0.8,
      "intendedSpeakingSecA": 9.3,
      "intendedSpeakingSecB": 15.1,
      "targetDurationA": 9,
      "targetDurationB": 14,
      "nextAction": "Bấm [→] để chuyển sang khung cảnh khoang tàu gỗ trời mưa (Chương III).",
      "pauseGuidance": "Hạ giọng ấm và nghỉ 0.8s sau 'courage to change.' để chuyển tâm trạng sang Chương III trầm lắng.",
      "recovery": {
        "en": "At age fifty, he became a qualified steamship captain—showing real courage to change.",
        "pron": "Ẹt ây-j PHÍP-ti, hi bi-KÂY-m ờ CUA-li-phai-đ X-TIM-síp KÉP-tần — SÂU-ing ria-l CƠ-rịt-j tu CHÂY-nj.",
        "vi": "Ở tuổi năm mươi, ông trở thành thuyền trưởng tàu hơi nước — minh chứng lòng dũng cảm thay đổi.",
        "facts": [
          "Qualified at age 50",
          "Theme: Courage to change"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Steamship",
          "ipa": "/ˈstiːmʃɪp/",
          "pron": "X-TIM-síp",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Tàu hơi nước"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-02-courage-to-change/beat-06-age-fifty.jpg"
    },
    {
      "key": "scn-03-star-of-hope::beat-07-earlier-voyage",
      "sceneId": "scn-03-star-of-hope",
      "cueId": "beat-07-earlier-voyage",
      "chapterIndex": 3,
      "chapter": "CHAPTER 03 — A STAR OF HOPE",
      "chapterVi": "CHƯƠNG 03 — NGÔI SAO HY VỌNG (TRỌNG TÂM CẢM XÚC)",
      "title": "Earlier Voyage (Before 1883) — Wife Anna Falls Ill",
      "keywordCue": "Earlier voyage (before 1883) · Wife Anna · Seriously ill",
      "actualBeatIndex": 8,
      "versionA": true,
      "versionB": true,
      "verBIndex": 8,
      "englishScriptA": "Now, where did the white star come from? Years earlier, before the 1883 storm, Peter's wife, Anna, sailed with him and fell seriously ill at sea.",
      "englishScriptB": "Now let us answer the central question: where did the white star come from? Years earlier—before the 1883 Valkyrien wreck—Peter's wife, Anna, joined him on a voyage and fell seriously ill far from home.",
      "wordCountA": 26,
      "wordCountB": 34,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Now, where did the white star come from?",
          "enStress": "Now, where did the **white star** come from?",
          "pron": "Nao, ue đít đờ oai-t STA căm phrọm?",
          "vi": "Vậy ngôi sao trắng bắt nguồn từ đâu?",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Giọng dịu lại, chậm hơn ~10%"
        },
        {
          "id": "p2",
          "en": "Years earlier, before the 1883 storm,",
          "enStress": "**Years earlier**, before the **1883 storm**,",
          "pron": "Dia-z Ơ-li-ơ, bi-FO đờ ÂY-tin ÂY-ti THRI XTO-ơm,",
          "vi": "Nhiều năm trước đó, trước cả cơn bão 1883,",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Tách rõ mốc thời gian khỏi vụ đắm Valkyrien"
        },
        {
          "id": "p3",
          "en": "Peter's wife, Anna, sailed with him and fell seriously ill at sea.",
          "enStress": "Peter's **wife**, **Anna**, sailed with him and fell **seriously ill** at sea.",
          "pron": "PI-tơ-z oai-ph, E-nờ, xây-lđ uýt him èn pheo XIA-ri-ớt-x-li i-ồ ẹt xi.",
          "vi": "vợ của Peter là bà Anna đi biển cùng ông và bị ốm rất nặng.",
          "pauseAfterSec": 0.5,
          "pauseLabel": "NGHỈ 0.5s — bấm → bầu trời tối đen"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Now let us answer the central question: where did the white star come from?",
          "enStress": "Now let us answer the central question: where did the **white star** come from?",
          "pron": "Nao lét-x EN-xơ đờ XEN-trồ CUÉT-chần: ue đít đờ oai-t STA căm phrọm?",
          "vi": "Giờ hãy trả lời câu hỏi cốt lõi: ngôi sao trắng đến từ đâu?",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Hạ nhịp, tạo không gian trầm lắng"
        },
        {
          "id": "p2",
          "en": "Years earlier—before the 1883 Valkyrien wreck—",
          "enStress": "**Years earlier**—before the **1883 Valkyrien wreck**—",
          "pron": "Dia-z Ơ-li-ơ — bi-FO đờ ÂY-tin ÂY-ti THRI Vao-KI-ri-ần rék —",
          "vi": "Nhiều năm trước đó — trước vụ đắm tàu Valkyrien 1883 —",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Tách bạch hoàn toàn hai mốc sự kiện"
        },
        {
          "id": "p3",
          "en": "Peter's wife, Anna, joined him on a voyage and fell seriously ill far from home.",
          "enStress": "Peter's **wife**, **Anna**, joined him on a voyage and fell **seriously ill** far from home.",
          "pron": "PI-tơ-z oai-ph, E-nờ, joi-nđ him on ờ VOI-ij èn pheo XIA-ri-ớt-x-li i-ồ fa phrọm hâu-m.",
          "vi": "vợ ông, bà Anna, cùng đi biển và ngã bệnh rất nặng nơi xa nhà.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Bấm → máy quay ngước qua cửa sổ lên bầu trời mây đen"
        }
      ],
      "stress": "STAR — EARLIER VOYAGE — ANNA — SERIOUSLY ILL",
      "visualDescription": "Khoang tàu gỗ thập niên 1880 trong mưa, hiện rõ 'AN EARLIER VOYAGE · BEFORE THE 1883 STORM / Anna — Peter’s Wife / She fell seriously ill while sailing with him at sea.'",
      "actionSummary": "[CLICK] → [WAIT 0.6s] chuyển giọng trầm hơn, chậm hơn ~10% → [SPEAK] → [NEXT]",
      "revealSec": 2.2,
      "waitSec": 0.6,
      "pauseSec": 0.5,
      "intendedSpeakingSecA": 11.6,
      "intendedSpeakingSecB": 15.1,
      "targetDurationA": 10,
      "targetDurationB": 14,
      "nextAction": "Bấm [→] để máy quay ngước qua cửa sổ lên bầu trời mây đen kín đặc.",
      "pauseGuidance": "Nói chậm, dịu giọng hơn hẳn Chương II; ngừng 0.5s sau 'at sea.' để tạo đồng cảm.",
      "recovery": {
        "en": "The star's origin came from an earlier voyage, when Peter's wife Anna fell seriously ill at sea.",
        "pron": "Đờ STA-z O-ri-jần kây-m phrọm ần Ơ-li-ơ VOI-ij, uen PI-tơ-z oai-ph E-nờ pheo XIA-ri-ớt-x-li i-ồ ẹt xi.",
        "vi": "Nguồn gốc ngôi sao đến từ một chuyến đi trước đó khi vợ ông, bà Anna, bị ốm nặng trên biển.",
        "facts": [
          "Undated earlier voyage (do NOT invent a year!)",
          "Wife: Anna"
        ]
      },
      "difficultVocabulary": [],
      "thumb": "qa/cue-thumbs/scn-03-star-of-hope/beat-07-earlier-voyage.jpg"
    },
    {
      "key": "scn-03-star-of-hope::beat-08-the-prayer",
      "sceneId": "scn-03-star-of-hope",
      "cueId": "beat-08-the-prayer",
      "chapterIndex": 3,
      "chapter": "CHAPTER 03 — A STAR OF HOPE",
      "chapterVi": "CHƯƠNG 03 — NGÔI SAO HY VỌNG (TRỌNG TÂM CẢM XÚC)",
      "title": "The Prayer — Asking for One Sign of Hope",
      "keywordCue": "Afraid for Anna · Prayed · One sign in dark clouds",
      "actualBeatIndex": 9,
      "versionA": true,
      "versionB": true,
      "verBIndex": 9,
      "englishScriptA": "Afraid for Anna, Peter looked up at the dark clouds and prayed for a sign of hope...",
      "englishScriptB": "Depressed and afraid for Anna's life, Peter looked up at the grey overcast sky. As he later wrote in a letter to her, he prayed and asked for one sign of hope...",
      "wordCountA": 17,
      "wordCountB": 32,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Afraid for Anna, Peter looked up at the dark clouds",
          "enStress": "**Afraid** for **Anna**, Peter looked up at the **dark clouds**",
          "pron": "Ơ-PHRÂY-đ phơ E-nờ, PI-tơ lúk-t ắp ẹt đờ ĐA-k c-lao-đz",
          "vi": "Lo sợ cho Anna, Peter ngước lên những đám mây đen",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Đợi máy quay đẩy ra ngoài cửa sổ lên trời"
        },
        {
          "id": "p2",
          "en": "and prayed for a sign of hope...",
          "enStress": "and **prayed** for a **sign of hope**...",
          "pron": "èn PRÂY-đ phơ ờ XAI-n ợp HÂU-p...",
          "vi": "và cầu nguyện xin một dấu hiệu của niềm hy vọng...",
          "pauseAfterSec": 0.3,
          "pauseLabel": "GIỮ HƠI LỬNG — bấm → NGAY để mây tách ra!"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Depressed and afraid for Anna's life, Peter looked up at the grey overcast sky.",
          "enStress": "Depressed and **afraid** for **Anna's life**, Peter looked up at the **grey overcast sky**.",
          "pron": "Đi-PRÉT-xt èn ơ-PHRÂY-đ phơ E-nơ-z lai-ph, PI-tơ lúk-t ắp ẹt đờ grây ÂU-vơ-cát-xt x-cai.",
          "vi": "Tuyệt vọng và lo sợ cho tính mạng của Anna, Peter ngước lên bầu trời xám đặc mây.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Giữ giọng chân thành, lắng đọng"
        },
        {
          "id": "p2",
          "en": "As he later wrote in a letter to her, he prayed and asked for one sign of hope...",
          "enStress": "As he later wrote in a **letter** to her, he **prayed** and asked for **one sign of hope**...",
          "pron": "Ẹt-z hi LÂY-tơ râu-t in ờ LÉ-tơ tu hơ, hi PRÂY-đ èn át-xkt phơ oăn XAI-n ợp HÂU-p...",
          "vi": "Như ông viết lại sau này trong bức thư gửi vợ, ông đã cầu nguyện xin một dấu hiệu hy vọng...",
          "pauseAfterSec": 0.3,
          "pauseLabel": "GIỮ HƠI LỬNG — bấm → mây tách ra!"
        }
      ],
      "stress": "HISTORY — DARK SKY — PRAYED",
      "visualDescription": "Máy quay đẩy xuyên qua cửa sổ khoang tàu lên bầu trời mây đen dày đặc kèm lời trầm lặng 'Afraid for Anna, Peter prayed under the dark clouds. / He asked for one sign of hope in the overcast sky.' (TUYỆT ĐỐI chưa có ngôi sao).",
      "actionSummary": "[CLICK] → [WAIT 0.7s] để căn phòng lắng xuống cùng bầu trời mây đen → [SPEAK] nhẹ, chân thành → [NEXT]",
      "revealSec": 2.0,
      "waitSec": 0.7,
      "pauseSec": 0.3,
      "intendedSpeakingSecA": 7.6,
      "intendedSpeakingSecB": 14.2,
      "targetDurationA": 7,
      "targetDurationB": 12,
      "nextAction": "Bấm [→] NGAY KHI vừa dứt '...and prayed...' để đám mây tách đôi và ngôi sao sáng lên.",
      "pauseGuidance": "Giữ hơi lửng ở cuối 'and prayed...' (không hạ giọng dứt câu) rồi bấm ngay để mây tách ra!",
      "recovery": {
        "en": "He looked up at the dark clouds and prayed for her recovery...",
        "pron": "Hi lúk-t ắp ẹt đờ ĐA-k c-lao-đz èn PRÂY-đ phơ hơ ri-CẮ-vơ-ri...",
        "vi": "Ông ngước lên những đám mây đen và cầu nguyện cho bà bình phục...",
        "facts": [
          "Dark closed overcast sky — no star yet",
          "Click right on 'prayed...'"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Maersk",
          "ipa": "/mɛərsk/",
          "pron": "Mơ-sk",
          "isDanishApprox": true,
          "danishNote": "Đan Mạch gốc [mɛɐ̯sk] (gần như 'Me-ớc', ngắn, không cuộn chữ r); trong lớp English for Logistics dùng chuẩn tiếng Anh quốc tế 'Mơ-sk'.",
          "meaningVi": "Tập đoàn hàng hải & logistics Maersk"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-03-star-of-hope/beat-08-the-prayer.jpg"
    },
    {
      "key": "scn-03-star-of-hope::beat-09-star-of-hope",
      "sceneId": "scn-03-star-of-hope",
      "cueId": "beat-09-star-of-hope",
      "chapterIndex": 3,
      "chapter": "CHAPTER 03 — A STAR OF HOPE",
      "chapterVi": "CHƯƠNG 03 — NGÔI SAO HY VỌNG (TRỌNG TÂM CẢM XÚC)",
      "title": "A Star of Hope — Anna Recovered",
      "keywordCue": "One star through clouds · Anna recovered · Symbol of hope",
      "actualBeatIndex": 10,
      "versionA": true,
      "versionB": true,
      "verBIndex": 10,
      "englishScriptA": "...and a single star broke through the clouds. Anna recovered—and that star became Peter's lasting symbol of hope.",
      "englishScriptB": "...and a single natural star broke through the dark clouds. Anna recovered—and from that night onward, a lone star in an overcast sky became Peter's personal symbol of hope and gratitude.",
      "wordCountA": 18,
      "wordCountB": 31,
      "phrasesA": [
        {
          "id": "p1",
          "en": "...and a single star broke through the clouds.",
          "enStress": "...and a **single star** broke through the **clouds**.",
          "pron": "...èn ờ XING-gồ STA brâu-k thru đờ c-lao-đz.",
          "vi": "...và một ngôi sao duy nhất xuyên qua những đám mây.",
          "pauseAfterSec": 1.5,
          "pauseLabel": "IM LẶNG 1.5s — điểm rơi cảm xúc đẹp nhất bài!",
          "stateHint": "HOLD_AFTER"
        },
        {
          "id": "p2",
          "en": "Anna recovered—and that star became Peter's lasting symbol of hope.",
          "enStress": "**Anna recovered**—and that star became Peter's **lasting symbol of hope**.",
          "pron": "E-nờ ri-CẮ-vơ-đ — èn đát STA bi-KÂY-m PI-tơ-z LÁT-xting XIM-bồ ợp HÂU-p.",
          "vi": "Bà Anna đã bình phục — và ngôi sao ấy trở thành biểu tượng hy vọng bền lâu của Peter.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Bấm → sao trời chuyển sang ống khói tàu LAURA 1886"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "...and a single natural star broke through the dark clouds.",
          "enStress": "...and a **single natural star** broke through the **dark clouds**.",
          "pron": "...èn ờ XING-gồ NÉ-chơ-rồ STA brâu-k thru đờ đa-k c-lao-đz.",
          "vi": "...và một vì sao tự nhiên duy nhất xuyên qua tầng mây tối.",
          "pauseAfterSec": 1.5,
          "pauseLabel": "IM LẶNG 1.5s — để ánh sao lắng đọng trên mặt biển",
          "stateHint": "HOLD_AFTER"
        },
        {
          "id": "p2",
          "en": "Anna recovered—and from that night onward, a lone star in an overcast sky became Peter's personal symbol of hope and gratitude.",
          "enStress": "**Anna recovered**—and from that night onward, a lone star became Peter's **personal symbol of hope and gratitude**.",
          "pron": "E-nờ ri-CẮ-vơ-đ — èn phrọm đát nai-t ON-uơ-đ, ờ lâu-n STA in ần ÂU-vơ-cát-xt x-cai bi-KÂY-m PI-tơ-z PƠ-xờ-nồ XIM-bồ ợp HÂU-p èn GRE-ti-tiu-đ.",
          "vi": "Bà Anna bình phục — và từ đêm đó, ngôi sao giữa bầu trời mây trở thành biểu tượng của niềm hy vọng và lòng biết ơn.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Bấm → chuyển mượt từ sao trời sang ống khói tàu LAURA 1886"
        }
      ],
      "stress": "SINGLE STAR — RECOVERED — HOPE",
      "visualDescription": "Đám mây tách đôi hé lộ một ngôi sao tự nhiên duy nhất cùng 'A Star of Hope / One star broke through the clouds. Anna recovered. / That star became Peter’s lasting symbol of hope.'",
      "actionSummary": "[CLICK] → [WAIT 1.0s] đúng lúc mây tách hé ánh sao → [SPEAK] vế 1 → [PAUSE 1.5s] nhìn ánh sao lắng đọng → [SPEAK] vế 2 → [NEXT]",
      "revealSec": 4.1,
      "waitSec": 1.0,
      "pauseSec": 1.6,
      "intendedSpeakingSecA": 8.0,
      "intendedSpeakingSecB": 13.8,
      "targetDurationA": 10,
      "targetDurationB": 15,
      "nextAction": "Bấm [→] sau '...became hope.' để ngôi sao trời nối thẳng sang ống khói tàu hơi nước Laura 1886.",
      "pauseGuidance": "Khoảng lặng 1.5 giây sau 'clouds.' là điểm rơi cảm xúc đẹp nhất bài — để ánh sao trên màn hình nói thay bạn.",
      "recovery": {
        "en": "A single star broke through the dark clouds. Anna later recovered, and that star meant hope.",
        "pron": "Ờ XING-gồ STA brâu-k thru đờ đa-k c-lao-đz. E-nờ LÂY-tơ ri-CẮ-vơ-đ, èn đát STA men-t HÂU-p.",
        "vi": "Một ngôi sao xuyên qua mây đen. Sau đó bà Anna bình phục, và ngôi sao mang ý nghĩa hy vọng.",
        "facts": [
          "Single natural star through clouds",
          "Anna recovered",
          "Symbol of hope"
        ]
      },
      "difficultVocabulary": [],
      "thumb": "qa/cue-thumbs/scn-03-star-of-hope/beat-09-star-of-hope.jpg"
    },
    {
      "key": "scn-04-memory-to-identity::beat-10-1886-laura",
      "sceneId": "scn-04-memory-to-identity",
      "cueId": "beat-10-1886-laura",
      "chapterIndex": 4,
      "chapter": "CHAPTER 04 — FROM MEMORY TO IDENTITY",
      "chapterVi": "CHƯƠNG 04 — TỪ KÝ ỨC ĐẾN BẢN SẮC",
      "title": "1886 — Steamship LAURA & The Star for Anna",
      "keywordCue": "1886 · First steamship LAURA · Star honours Anna",
      "actualBeatIndex": 11,
      "versionA": true,
      "versionB": true,
      "verBIndex": 11,
      "englishScriptA": "In 1886, Peter bought his first steamship in Britain and named it Laura. On its blue funnel, he placed a white seven-pointed star to honour Anna's recovery.",
      "englishScriptB": "In 1886, Peter bought a second-hand steamship in Great Britain, formerly named Roll Call, and renamed it Laura. On its light-blue funnel band, he placed a white seven-pointed star—writing to Anna on October 6, 1886, that it honored her recovery.",
      "wordCountA": 27,
      "wordCountB": 40,
      "phrasesA": [
        {
          "id": "p1",
          "en": "In 1886, Peter bought his first steamship in Britain and named it Laura.",
          "enStress": "In **1886**, Peter bought his **first steamship** in Britain and named it **Laura**.",
          "pron": "In ÂY-tin ÂY-ti XÍK-x, PI-tơ bo-t hít phơ-xt X-TIM-síp in BRI-tần èn nây-mđ ít LO-rờ.",
          "vi": "Năm 1886, Peter mua tàu hơi nước đầu tiên tại Anh và đặt tên là Laura.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Tách rõ tên tàu LAURA ≠ tên vợ Anna"
        },
        {
          "id": "p2",
          "en": "On its blue funnel, he placed a white seven-pointed star to honour Anna's recovery.",
          "enStress": "On its **blue funnel**, he placed a **white seven-pointed star** to honour **Anna's recovery**.",
          "pron": "On ít-x blu PHĂ-nồ, hi p-lây-xt ờ oai-t XÉ-vần POIN-tịt STA tu O-nơ E-nơ-z ri-CẮ-vơ-ri.",
          "vi": "Trên ống khói xanh của tàu, ông đặt ngôi sao trắng 7 cánh để tri ân sự bình phục của Anna.",
          "pauseAfterSec": 0.5,
          "pauseLabel": "Bấm → năm 1904 hai cha con lập công ty Svendborg"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "In 1886, Peter bought a second-hand steamship in Great Britain, formerly named Roll Call, and renamed it Laura.",
          "enStress": "In **1886**, Peter bought a steamship in Great Britain, formerly **Roll Call**, and renamed it **Laura**.",
          "pron": "In ÂY-tin ÂY-ti XÍK-x, PI-tơ bo-t ờ XÉ-kần-đ hen-đ X-TIM-síp in Grây-t BRI-tần, FO-mơ-li nây-mđ Râu-l Co-l, èn ri-NÂY-mđ ít LO-rờ.",
          "vi": "Năm 1886, Peter mua một tàu hơi nước đã qua sử dụng tại Anh (tên cũ Roll Call) và đổi tên thành Laura.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Phân biệt rõ tên tàu LAURA với tên vợ Anna"
        },
        {
          "id": "p2",
          "en": "On its light-blue funnel band, he placed a white seven-pointed star—",
          "enStress": "On its **light-blue funnel band**, he placed a **white seven-pointed star**—",
          "pron": "On ít-x lai-t blu PHĂ-nồ ben-đ, hi p-lây-xt ờ oai-t XÉ-vần POIN-tịt STA —",
          "vi": "Trên dải sơn xanh nhạt quanh ống khói, ông đặt ngôi sao trắng bảy cánh —",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Đón máy quay lùi ra toàn cảnh tàu LAURA"
        },
        {
          "id": "p3",
          "en": "writing to Anna on October 6, 1886, that it honored her recovery.",
          "enStress": "writing to **Anna** on **October 6, 1886**, that it honored her **recovery**.",
          "pron": "RAI-ting tu E-nờ on óc-TÂU-bơ XÍK-x, ÂY-tin ÂY-ti XÍK-x, đát ít O-nơ-đ hơ ri-CẮ-vơ-ri.",
          "vi": "và viết thư cho Anna ngày 6/10/1886 khẳng định ngôi sao để tri ân sự bình phục của bà.",
          "pauseAfterSec": 0.5,
          "pauseLabel": "Bấm → năm 1904 cảng Svendborg"
        }
      ],
      "stress": "1886 — WHITE SEVEN-POINTED STAR — LAURA — ANNA'S HONOUR",
      "visualDescription": "Sao trời hóa ngôi sao 7 cánh trên ống khói xanh tàu LAURA -> toàn cảnh tàu cùng nhãn phân tách rõ: Trái '1886 · PETER’S FIRST STEAMSHIP / Steamship LAURA / Bought in Britain (formerly Roll Call)' | Phải 'White 7-point star placed in Anna’s honour. / Letter to Anna · 6 October 1886'.",
      "actionSummary": "[CLICK] → [WAIT 1.0s] khi ngôi sao hiện trên ống khói sắt → [SPEAK] trong lúc máy quay lùi ra toàn con tàu Laura → [NEXT]",
      "revealSec": 4.6,
      "waitSec": 1.0,
      "pauseSec": 0.4,
      "intendedSpeakingSecA": 12.0,
      "intendedSpeakingSecB": 17.8,
      "targetDurationA": 11,
      "targetDurationB": 16,
      "nextAction": "Bấm [→] sau '...Anna's honour.' để chuyển sang ảnh tư liệu cảng Svendborg năm 1904.",
      "pauseGuidance": "Ngừng nhẹ 0.4s sau 'Laura,' để khán giả nhìn rõ con tàu hơi nước mang ngôi sao đầu tiên.",
      "recovery": {
        "en": "In 1886, he put the white seven-pointed star on his first steamship, Laura, to honour Anna.",
        "pron": "In ÂY-tin ÂY-ti XÍK-x, hi pút đờ oai-t XÉ-vần POIN-tịt STA on hít phơ-xt X-TIM-síp, LO-rờ, tu O-nơ E-nờ.",
        "vi": "Năm 1886, ông đặt ngôi sao trắng 7 cánh lên tàu hơi nước đầu tiên Laura để vinh danh Anna.",
        "facts": [
          "Year: 1886 (letter 6 Oct 1886)",
          "Steamship Laura blue funnel band"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Laura",
          "ipa": "/ˈlɔːrə/",
          "pron": "LO-rờ",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Con tàu hơi nước đầu tiên mang ngôi sao trắng 7 cánh (1886)"
        },
        {
          "word": "Steamship",
          "ipa": "/ˈstiːmʃɪp/",
          "pron": "X-TIM-síp",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Tàu hơi nước"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-04-memory-to-identity/beat-10-1886-laura.jpg"
    },
    {
      "key": "scn-04-memory-to-identity::beat-11-1904-company",
      "sceneId": "scn-04-memory-to-identity",
      "cueId": "beat-11-1904-company",
      "chapterIndex": 4,
      "chapter": "CHAPTER 04 — FROM MEMORY TO IDENTITY",
      "chapterVi": "CHƯƠNG 04 — TỪ KÝ ỨC ĐẾN BẢN SẮC",
      "title": "1904 — Father & Son Found Steamship Company Svendborg",
      "keywordCue": "1904 · Father Peter + Son A.P. Møller · Svendborg",
      "actualBeatIndex": 12,
      "versionA": true,
      "versionB": true,
      "verBIndex": 12,
      "englishScriptA": "In 1904, Peter and his son, A.P. Møller, founded Steamship Company Svendborg—combining a father's sea experience with a son's business vision.",
      "englishScriptB": "Eighteen years later, in 1904, Peter joined forces with his son, A.P. Møller, to found Steamship Company Svendborg—the precursor to today's A.P. Møller – Mærsk. Peter brought decades of maritime and steamship experience; A.P. Møller brought modern business vision and leadership.",
      "wordCountA": 21,
      "wordCountB": 41,
      "phrasesA": [
        {
          "id": "p1",
          "en": "In 1904, Peter and his son, A.P. Møller, founded Steamship Company Svendborg—",
          "enStress": "In **1904**, **Peter** and his son, **A.P. Møller**, founded **Steamship Company Svendborg**—",
          "pron": "In NAIN-tin âu FO, PI-tơ èn hít xăn, Ây-Pi MƠ-lơ, PHAON-địt X-TIM-síp CĂM-pơ-ni XVEN-boóc —",
          "vi": "Năm 1904, Peter cùng con trai A.P. Møller thành lập Công ty Tàu hơi nước Svendborg —",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Đọc chậm rõ hai tên riêng Đan Mạch"
        },
        {
          "id": "p2",
          "en": "combining a father's sea experience with a son's business vision.",
          "enStress": "combining a **father's sea experience** with a **son's business vision**.",
          "pron": "cờm-BAI-ning ờ PHA-đơ-z xi ik-XPIA-ri-ần-x uýt ờ XĂN-z BÍ-z-nịt-x VÍ-jần.",
          "vi": "kết hợp kinh nghiệm đi biển của người cha với tầm nhìn kinh doanh của người con.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Bấm → kéo lá cờ công ty 1904"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Eighteen years later, in 1904, Peter joined forces with his son, A.P. Møller, to found Steamship Company Svendborg—",
          "enStress": "In **1904**, **Peter** joined forces with his son, **A.P. Møller**, to found **Steamship Company Svendborg**—",
          "pron": "ÂY-tin dia-z LÂY-tơ, in NAIN-tin âu FO, PI-tơ joi-nđ FO-xịt-z uýt hít xăn, Ây-Pi MƠ-lơ, tu PHAON-đ X-TIM-síp CĂM-pơ-ni XVEN-boóc —",
          "vi": "18 năm sau, năm 1904, Peter cùng con trai A.P. Møller lập Công ty Tàu hơi nước Svendborg —",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Chốt tên công ty tiền thân của Maersk"
        },
        {
          "id": "p2",
          "en": "the precursor to today's A.P. Møller – Mærsk.",
          "enStress": "the precursor to today's **A.P. Møller – Mærsk**.",
          "pron": "đờ pri-CƠ-xơ tu tờ-ĐÂY-z Ây-Pi MƠ-lơ Mơ-sk.",
          "vi": "tiền thân của tập đoàn A.P. Møller – Mærsk ngày nay.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Hướng mắt vào hai dòng vai trò cha & con"
        },
        {
          "id": "p3",
          "en": "Peter brought decades of maritime and steamship experience; A.P. Møller brought modern business vision and leadership.",
          "enStress": "**Peter** brought maritime **experience**; **A.P. Møller** brought **business vision and leadership**.",
          "pron": "PI-tơ bro-t ĐÉ-kây-đz ợp ME-ri-tai-m èn X-TIM-síp ik-XPIA-ri-ần-x; Ây-Pi MƠ-lơ bro-t MO-đần BÍ-z-nịt-x VÍ-jần èn LI-đơ-síp.",
          "vi": "Peter đóng góp kinh nghiệm hàng hải và tàu hơi nước; A.P. Møller đóng góp tầm nhìn và năng lực điều hành.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Bấm → lá cờ công ty tung bay"
        }
      ],
      "stress": "1904 — A.P. MØLLER — STEAMSHIP COMPANY SVENDBORG",
      "visualDescription": "Ảnh tư liệu cảng Svendborg c.1900 & chân dung Peter c.1914 (trái), hiện rõ '1904 / Steamship Company Svendborg / Precursor to A.P. Møller – Mærsk' cùng 2 dòng vai trò: Father Peter (Maritime & steamship experience) & Son A.P. Møller (Business vision & company leadership).",
      "actionSummary": "[CLICK] → [WAIT 0.5s] → [SPEAK] đọc chậm, rõ 2 tên riêng Đan Mạch → [NEXT]",
      "revealSec": 2.6,
      "waitSec": 0.5,
      "pauseSec": 0.3,
      "intendedSpeakingSecA": 9.3,
      "intendedSpeakingSecB": 18.2,
      "targetDurationA": 9,
      "targetDurationB": 15,
      "nextAction": "Bấm [→] ngay sau '...Svendborg...' để chuyển sang lá cờ vải len 1904 tung bay.",
      "pauseGuidance": "Đọc rõ 'A.P. Møller' và 'Svendborg' rồi bấm chuyển ngay để kéo lá cờ công ty lên.",
      "recovery": {
        "en": "In 1904, Peter and his son founded their shipping company in Svendborg, Denmark.",
        "pron": "In NAIN-tin âu FO, PI-tơ èn hít xăn PHAON-địt đe SÍP-ping CĂM-pơ-ni in XVEN-boóc, ĐEN-ma-k.",
        "vi": "Năm 1904, Peter và con trai thành lập công ty vận tải biển tại Svendborg, Đan Mạch.",
        "facts": [
          "Year: 1904",
          "Peter + A.P. Møller",
          "Steamship Company Svendborg"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "A.P. Møller",
          "ipa": "/ˌeɪˈpiː ˈmɜːlər/",
          "pron": "Ây-Pi MƠ-lơ",
          "isDanishApprox": true,
          "danishNote": "Cách đọc gần đúng tiếng Anh (tách rõ chữ cái A-P). Đan Mạch gốc [æː pʰeː ˈmølˀɐ].",
          "meaningVi": "Arnold Peter Møller (con trai thuyền trưởng Peter)"
        },
        {
          "word": "Svendborg",
          "ipa": "/ˈsvɛnbɔːɡ/",
          "pron": "XVEN-boóc",
          "isDanishApprox": true,
          "danishNote": "Cách đọc gần đúng tiếng Anh (nhấn âm 1). Đan Mạch gốc [ˈsvenˌpɒˀ] (nuốt mềm d & g).",
          "meaningVi": "Thành phố cảng Đan Mạch nơi lập công ty năm 1904"
        },
        {
          "word": "Steamship",
          "ipa": "/ˈstiːmʃɪp/",
          "pron": "X-TIM-síp",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Tàu hơi nước"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-04-memory-to-identity/beat-11-1904-company.jpg"
    },
    {
      "key": "scn-04-memory-to-identity::beat-12-shared-identity",
      "sceneId": "scn-04-memory-to-identity",
      "cueId": "beat-12-shared-identity",
      "chapterIndex": 4,
      "chapter": "CHAPTER 04 — FROM MEMORY TO IDENTITY",
      "chapterVi": "CHƯƠNG 04 — TỪ KÝ ỨC ĐẾN BẢN SẮC",
      "title": "From Personal Hope to Company Identity",
      "keywordCue": "1904 House Flag · Sky Star -> LAURA -> Flag -> Maersk",
      "actualBeatIndex": 13,
      "versionA": true,
      "versionB": true,
      "verBIndex": 13,
      "englishScriptA": "They adopted Peter's star as their official company flag. From personal hope, it became company identity.",
      "englishScriptB": "When the new company needed an official house flag, they chose Peter's star. What began as one star in an overcast sky moved onto LAURA's funnel in 1886, then onto the 1904 company flag—turning personal hope into Maersk's lasting company identity.",
      "wordCountA": 16,
      "wordCountB": 41,
      "phrasesA": [
        {
          "id": "p1",
          "en": "They adopted Peter's star as their official company flag.",
          "enStress": "They adopted **Peter's star** as their **official company flag**.",
          "pron": "Đây ơ-ĐÓP-tịt PI-tơ-z STA ẹt-z đe ơ-PHÍ-sồ CĂM-pơ-ni f-lẹg.",
          "vi": "Họ chọn ngôi sao của Peter làm lá cờ chính thức của công ty.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Đón lá cờ vải len tung bay trên bầu trời Svendborg"
        },
        {
          "id": "p2",
          "en": "From personal hope, it became company identity.",
          "enStress": "From **personal hope**, it became **company identity**.",
          "pron": "Phrọm PƠ-xờ-nồ HÂU-p, ít bi-KÂY-m CĂM-pơ-ni ai-ĐEN-tơ-ti.",
          "vi": "Từ niềm hy vọng cá nhân, nó trở thành bản sắc của cả một tập đoàn.",
          "pauseAfterSec": 0.7,
          "pauseLabel": "NGHỈ 0.7s — chuyển sang Chương V: Thay đổi Logistics"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "When the new company needed an official house flag, they chose Peter's star.",
          "enStress": "When the new company needed an **official house flag**, they chose **Peter's star**.",
          "pron": "Uen đờ niu CĂM-pơ-ni NI-địt ần ơ-PHÍ-sồ hao-x f-lẹg, đây châu-z PI-tơ-z STA.",
          "vi": "Khi công ty mới cần hiệu kỳ chính thức, họ chọn ngôi sao của Peter.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Khớp hiệu ứng chuyển chất liệu từ sắt 1886 sang vải len 1904"
        },
        {
          "id": "p2",
          "en": "What began as one star in an overcast sky moved onto LAURA's funnel in 1886, then onto the 1904 company flag—",
          "enStress": "One **sky star** moved onto **LAURA's funnel** in **1886**, then onto the **1904 company flag**—",
          "pron": "Oắt bi-GEN ẹt-z oăn STA in ần ÂU-vơ-cát-xt x-cai mu-vđ on-tu LO-rơ-z PHĂ-nồ in ÂY-tin ÂY-ti XÍK-x, đen on-tu đờ NAIN-tin âu FO CĂM-pơ-ni f-lẹg —",
          "vi": "Bắt đầu từ một vì sao trên bầu trời mây, bước lên ống khói tàu LAURA 1886, rồi lên lá cờ công ty 1904 —",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Khớp chuỗi 4 bước Sky Star -> LAURA -> Flag -> Maersk"
        },
        {
          "id": "p3",
          "en": "turning personal hope into Maersk's lasting company identity.",
          "enStress": "turning **personal hope** into Maersk's lasting **company identity**.",
          "pron": "TƠ-ning PƠ-xờ-nồ HÂU-p in-tu MƠ-sk-x LÁT-xting CĂM-pơ-ni ai-ĐEN-tơ-ti.",
          "vi": "biến niềm hy vọng cá nhân thành bản sắc trường tồn của Maersk.",
          "pauseAfterSec": 0.7,
          "pauseLabel": "NGHỈ 0.7s — bước sang Chương V Logistics"
        }
      ],
      "stress": "COMPANY FLAG — PERSONAL MEMORY — SHARED IDENTITY",
      "visualDescription": "Lá cờ len 1904 tung bay tại cảng Svendborg kèm dòng kết 'From personal hope to company identity.' và chuỗi liên kết 4 bước: 'Sky Star → 1886 LAURA Funnel → 1904 House Flag → Maersk'.",
      "actionSummary": "[CLICK] → [WAIT 0.7s] khi lá cờ tung bay → [SPEAK] nhấn rõ sự chuyển hóa thành bản sắc → [PAUSE 0.7s] → [NEXT]",
      "revealSec": 3.2,
      "waitSec": 0.7,
      "pauseSec": 0.7,
      "intendedSpeakingSecA": 7.1,
      "intendedSpeakingSecB": 18.2,
      "targetDurationA": 8,
      "targetDurationB": 14,
      "nextAction": "Bấm [→] để bước vào Chương V — Changing with the World (Bản đồ vận tải biển).",
      "pauseGuidance": "Ngừng 0.7s sau 'shared identity.' — ranh giới rõ giữa phần CÂU CHUYỆN CẢM XÚC (Ch. 1–4) và phần NGHIỆP VỤ LOGISTICS (Ch. 5)!",
      "recovery": {
        "en": "That personal family star officially became the company flag and shared identity.",
        "pron": "Đát PƠ-xờ-nồ PHE-mơ-li STA ờ-PHÍ-sồ-li bi-KÂY-m đờ CĂM-pơ-ni f-lẹg èn se-đ ai-ĐEN-tơ-ti.",
        "vi": "Ngôi sao gia đình riêng tư ấy chính thức trở thành lá cờ và bản sắc chung của công ty.",
        "facts": [
          "1904 company flag",
          "Personal memory -> shared identity"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Identity / Endures / Remained",
          "ipa": "/aɪˈdentəti/ · /ɪnˈdjʊərz/ · /rɪˈmeɪnd/",
          "pron": "ai-ĐEN-tơ-ti · in-ĐIUA-z · ri-MÂY-nđ",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Bản sắc · Bền vững theo thời gian · Vẫn còn đó (giữ rõ âm gió -z và -nđ)"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-04-memory-to-identity/beat-12-shared-identity.jpg"
    },
    {
      "key": "scn-05-changing-with-the-world::beat-13-demand-driven-tramp",
      "sceneId": "scn-05-changing-with-the-world",
      "cueId": "beat-13-demand-driven-tramp",
      "chapterIndex": 5,
      "chapter": "CHAPTER 05 — CHANGING WITH THE WORLD",
      "chapterVi": "CHƯƠNG 05 — THAY ĐỔI CÙNG THẾ GIỚI (TRỌNG TÂM LOGISTICS)",
      "title": "Demand-Driven Tramp Shipping (Before 1928)",
      "keywordCue": "Tramp shipping · No fixed routes",
      "actualBeatIndex": 14,
      "versionA": true,
      "versionB": true,
      "verBIndex": 14,
      "englishScriptA": "Early on, Maersk ran tramp shipping—no fixed routes, sailing wherever cargo demand appeared.",
      "englishScriptB": "Now let us see how Maersk evolved in global logistics. In its early decades, shipping operated as tramp shipping—no fixed routes and no fixed timetables, sailing wherever spot cargo demand appeared.",
      "wordCountA": 13,
      "wordCountB": 31,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Early on, Maersk ran tramp shipping—",
          "enStress": "Early on, Maersk ran **tramp shipping**—",
          "pron": "Ơ-li on, MƠ-sk ren TRẸMP SÍP-ping —",
          "vi": "Ban đầu, Maersk vận hành tàu chuyến (tramp shipping) —",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Ngắt nhẹ để giảng viên nghe rõ định nghĩa"
        },
        {
          "id": "p2",
          "en": "no fixed routes, sailing wherever cargo demand appeared.",
          "enStress": "**no fixed routes**, sailing wherever **cargo demand** appeared.",
          "pron": "nâu PHÍK-xt rao-tx, XÂY-ling ue-É-vơ CA-gâu đi-MEN-đ ơ-PIA-đ.",
          "vi": "không có tuyến cố định, chạy tới nơi nào có nhu cầu hàng hóa.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Bấm → tuyến định tuyến 1928"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Now let us see how Maersk evolved in global logistics.",
          "enStress": "Now let us see how Maersk evolved in global logistics.",
          "pron": "Ơ-li on, MƠ-sk ren TRẸMP SÍP-ping — nâu PHÍK-xt rao-tx, XÂY-ling ue-É-vơ CA-gâu đi-MEN-đ ơ-PIA-đ.",
          "vi": "Ban đầu, Maersk vận hành tàu chuyến (tramp shipping) — không có tuyến cố định, chạy tới nơi nào có nhu cầu hàng hóa.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Ngắt nhịp tự nhiên"
        },
        {
          "id": "p2",
          "en": "In its early decades, shipping operated as tramp shipping—no fixed routes and no fixed timetables, sailing wherever spot cargo demand appeared.",
          "enStress": "In its early decades, shipping operated as tramp shipping—no fixed routes and no fixed timetables, sailing wherever spot cargo demand appeared.",
          "pron": "(Đọc tự nhiên theo nhịp Workshop)",
          "vi": "Mở rộng bối cảnh Workshop",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "TRAMP SHIPPING — NO FIXED ROUTES — CARGO DEMAND",
      "visualDescription": "Bản đồ hàng hải cổ hiển thị các đường đi đứt nét ngoằn ngoèo, không cố định ('Demand-Driven Tramp Shipping / No fixed route · No regular timetable').",
      "actionSummary": "[CLICK] → [WAIT 0.3s] → [SPEAK] giải thích bản chất tramp shipping → [NEXT] *(Deck tự bỏ qua nhịp này ở chế độ Version B)*",
      "revealSec": 1.9,
      "waitSec": 0.3,
      "pauseSec": 0.3,
      "intendedSpeakingSecA": 5.8,
      "intendedSpeakingSecB": 13.8,
      "targetDurationA": 7,
      "targetDurationB": 12,
      "nextAction": "Bấm [→] ngay sau '...demand appeared.' để mở tuyến đường định tuyến 1928.",
      "pauseGuidance": "Ngừng nhẹ 0.3s sau 'tramp shipping—' để giảng viên nghe rõ định nghĩa nghiệp vụ.",
      "recovery": {
        "en": "At first, Maersk operated tramp shipping, with no fixed routes or schedules.",
        "pron": "Ẹt phơ-xt, MƠ-sk O-pơ-rây-tịt TRẸMP SÍP-ping, uýt nâu PHÍK-xt rao-tx o XKÉ-chuồ-z.",
        "vi": "Ban đầu Maersk chạy tàu chuyến, không có tuyến hay lịch cố định.",
        "facts": [
          "Tramp shipping = no fixed route / demand-driven",
          "VER A ONLY"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Maersk",
          "ipa": "/mɛərsk/",
          "pron": "Mơ-sk",
          "isDanishApprox": true,
          "danishNote": "Đan Mạch gốc [mɛɐ̯sk] (gần như 'Me-ớc', ngắn, không cuộn chữ r); trong lớp English for Logistics dùng chuẩn tiếng Anh quốc tế 'Mơ-sk'.",
          "meaningVi": "Tập đoàn hàng hải & logistics Maersk"
        },
        {
          "word": "Tramp shipping",
          "ipa": "/træmp ˈʃɪpɪŋ/",
          "pron": "Trẹmp SÍP-ping",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Vận tải tàu chuyến (không tuyến cố định, chạy theo nhu cầu)"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-05-changing-with-the-world/beat-13-demand-driven-tramp.jpg"
    },
    {
      "key": "scn-05-changing-with-the-world::beat-14-1928-liner-shipping",
      "sceneId": "scn-05-changing-with-the-world",
      "cueId": "beat-14-1928-liner-shipping",
      "chapterIndex": 5,
      "chapter": "CHAPTER 05 — CHANGING WITH THE WORLD",
      "chapterVi": "CHƯƠNG 05 — THAY ĐỔI CÙNG THẾ GIỚI (TRỌNG TÂM LOGISTICS)",
      "title": "1928 — From Tramp to Scheduled Liner Shipping",
      "keywordCue": "1928 · Ford · Tramp → Scheduled Liner",
      "actualBeatIndex": 15,
      "versionA": true,
      "versionB": true,
      "verBIndex": 15,
      "englishScriptA": "In 1928, an agreement with Ford Motor Company moved Maersk from tramp to scheduled liner shipping.",
      "englishScriptB": "In 1928, an agreement with Ford Motor Company marked a structural shift: moving from irregular tramp voyages to scheduled liner service—a planned, repeating trans-Pacific route.",
      "wordCountA": 16,
      "wordCountB": 25,
      "phrasesA": [
        {
          "id": "p1",
          "en": "In 1928, an agreement with Ford Motor Company",
          "enStress": "In **1928**, an agreement with **Ford Motor Company**",
          "pron": "In NAIN-tin TUEN-ti ÂYT, ần ơ-GRI-mần-t uýt PHO-đ MÂU-tơ CĂM-pơ-ni",
          "vi": "Năm 1928, một thỏa thuận với hãng Ford Motor Company",
          "pauseAfterSec": 0.2,
          "pauseLabel": "Đón đường tuyến cố định 1928 hiện sáng"
        },
        {
          "id": "p2",
          "en": "moved Maersk from tramp to scheduled liner shipping.",
          "enStress": "moved Maersk from **tramp** to **scheduled liner shipping**.",
          "pron": "mu-vđ MƠ-sk phrọm TRẸMP tu XKÉ-chuồ-đ LAI-nơ SÍP-ping.",
          "vi": "đã đưa Maersk chuyển từ tàu chuyến sang vận tải tàu định tuyến.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Nhấn rõ 'scheduled liner shipping' — bấm →"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "In 1928, an agreement with Ford Motor Company marked a structural shift: moving from irregular tramp voyages to scheduled liner service—a planned, repeating trans-Pacific route.",
          "enStress": "In 1928, an agreement with Ford Motor Company marked a structural shift: moving from irregular tramp voyages to scheduled liner service—a planned, repeating trans-Pacific route.",
          "pron": "In NAIN-tin TUEN-ti ÂYT, ần ơ-GRI-mần-t uýt PHO-đ MÂU-tơ CĂM-pơ-ni mu-vđ MƠ-sk phrọm TRẸMP tu XKÉ-chuồ-đ LAI-nơ SÍP-ping.",
          "vi": "Năm 1928, một thỏa thuận với hãng Ford Motor Company đã đưa Maersk chuyển từ tàu chuyến sang vận tải tàu định tuyến.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "1928 — FORD MOTOR COMPANY — TRAMP — SCHEDULED LINER SHIPPING",
      "visualDescription": "Trên cùng bản đồ, hành lang vận tải cố định (Baltimore → Panama → Yokohama) sáng rõ đối lập đường tramp đứt nét, kèm chữ '1928 / Tramp → Scheduled Liner' và ảnh tư liệu tàu Anna Mærsk (1932).",
      "actionSummary": "[CLICK] → [WAIT 0.6s] khi tuyến 1928 vẽ nối liền trên bản đồ → [SPEAK] → [NEXT]",
      "revealSec": 2.4,
      "waitSec": 0.6,
      "pauseSec": 0.4,
      "intendedSpeakingSecA": 7.1,
      "intendedSpeakingSecB": 11.1,
      "targetDurationA": 8,
      "targetDurationB": 12,
      "nextAction": "Bấm [→] để chuyển sang cảnh cảng gạch thập niên 1920 & lịch trình khởi hành đều đặn.",
      "pauseGuidance": "Nhấn rõ cụm 'scheduled liner shipping' — từ khóa điểm cộng của môn English for Logistics.",
      "recovery": {
        "en": "In 1928, a contract with Ford moved Maersk into scheduled liner shipping.",
        "pron": "In NAIN-tin TUEN-ti ÂYT, ờ CON-trẹk-t uýt PHO-đ mu-vđ MƠ-sk in-tu XKÉ-chuồ-đ LAI-nơ SÍP-ping.",
        "vi": "Năm 1928, hợp đồng với Ford đưa Maersk sang vận tải tàu định tuyến.",
        "facts": [
          "Year: 1928",
          "Ford Motor Company agreement",
          "Tramp -> Scheduled Liner"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Maersk",
          "ipa": "/mɛərsk/",
          "pron": "Mơ-sk",
          "isDanishApprox": true,
          "danishNote": "Đan Mạch gốc [mɛɐ̯sk] (gần như 'Me-ớc', ngắn, không cuộn chữ r); trong lớp English for Logistics dùng chuẩn tiếng Anh quốc tế 'Mơ-sk'.",
          "meaningVi": "Tập đoàn hàng hải & logistics Maersk"
        },
        {
          "word": "Tramp shipping",
          "ipa": "/træmp ˈʃɪpɪŋ/",
          "pron": "Trẹmp SÍP-ping",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Vận tải tàu chuyến (không tuyến cố định, chạy theo nhu cầu)"
        },
        {
          "word": "Scheduled liner shipping",
          "ipa": "/ˈskedʒuːld ˈlaɪnər ˈʃɪpɪŋ/",
          "pron": "XKÉ-chuồ-đ LAI-nơ SÍP-ping",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Vận tải tàu định tuyến (theo chuẩn Anh-Mỹ nhất quán; có giữ nhẹ âm cuối '-đ')"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-05-changing-with-the-world/beat-14-1928-liner-shipping.jpg"
    },
    {
      "key": "scn-05-changing-with-the-world::beat-15-predictable-schedules",
      "sceneId": "scn-05-changing-with-the-world",
      "cueId": "beat-15-predictable-schedules",
      "chapterIndex": 5,
      "chapter": "CHAPTER 05 — CHANGING WITH THE WORLD",
      "chapterVi": "CHƯƠNG 05 — THAY ĐỔI CÙNG THẾ GIỚI (TRỌNG TÂM LOGISTICS)",
      "title": "Predictable Routes & Timetables",
      "keywordCue": "Fixed routes · Timetables · Plan reliably",
      "actualBeatIndex": 16,
      "versionA": true,
      "versionB": true,
      "verBIndex": 16,
      "englishScriptA": "Fixed routes and regular timetables helped customers plan their supply chains reliably.",
      "englishScriptB": "Scheduled timetables transformed shipping from ad-hoc transport into a dependable supply chain, letting industrial customers plan manufacturing and inventory reliably.",
      "wordCountA": 12,
      "wordCountB": 20,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Fixed routes and regular timetables",
          "enStress": "**Fixed routes** and **regular timetables**",
          "pron": "PHÍK-xt rao-tx èn RE-giu-lơ THAI-m TÂY-bồ-z",
          "vi": "Các tuyến đường cố định và lịch trình đều đặn",
          "pauseAfterSec": 0.2,
          "pauseLabel": "Rành mạch, chuyên nghiệp"
        },
        {
          "id": "p2",
          "en": "helped customers plan their supply chains reliably.",
          "enStress": "helped customers plan their **supply chains** **reliably**.",
          "pron": "heo-pt CẮT-xtơ-mơ-z p-len đe xờ-P-LAI chây-nz ri-LAI-ơ-b-li.",
          "vi": "giúp khách hàng lập kế hoạch chuỗi cung ứng một cách đáng tin cậy.",
          "pauseAfterSec": 0.5,
          "pauseLabel": "NGHỈ 0.5s — bấm → nút thắt hàng rời break-bulk"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Scheduled timetables transformed shipping from ad-hoc transport into a dependable supply chain, letting industrial customers plan manufacturing and inventory reliably.",
          "enStress": "Scheduled timetables transformed shipping from ad-hoc transport into a dependable supply chain, letting industrial customers plan manufacturing and inventory reliably.",
          "pron": "PHÍK-xt rao-tx èn RE-giu-lơ THAI-m TÂY-bồ-z heo-pt CẮT-xtơ-mơ-z p-len đe xờ-P-LAI chây-nz ri-LAI-ơ-b-li.",
          "vi": "Các tuyến đường cố định và lịch trình đều đặn giúp khách hàng lập kế hoạch chuỗi cung ứng một cách đáng tin cậy.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "FIXED ROUTES — REGULAR TIMETABLES — SUPPLY CHAINS — RELIABLY",
      "visualDescription": "Cảng gạch thập niên 1920 với kiện hàng xếp sẵn trên cầu tàu và con tàu định tuyến 1928 rời cảng đều đặn theo thanh lịch trình thời gian.",
      "actionSummary": "[CLICK] → [WAIT 0.4s] → [SPEAK] giải thích giá trị kinh doanh cho khách hàng → [NEXT]",
      "revealSec": 1.8,
      "waitSec": 0.4,
      "pauseSec": 0.5,
      "intendedSpeakingSecA": 5.3,
      "intendedSpeakingSecB": 8.9,
      "targetDurationA": 6,
      "targetDurationB": 10,
      "nextAction": "Bấm [→] để hiện lưới hàng rời (Break-Bulk Cargo) đang được cẩu từng mẻ.",
      "pauseGuidance": "Dừng nhẹ 0.5s sau 'reliably.' rồi bấm sang vấn đề lớn tiếp theo: hàng rời break-bulk.",
      "recovery": {
        "en": "Regular timetables let businesses plan their shipments with confidence.",
        "pron": "RE-giu-lơ THAI-m TÂY-bồ-z lét BÍ-zơ-nịt-xịt p-len đe SÍP-mần-tx uýt CON-phi-đần-x.",
        "vi": "Lịch trình đều đặn giúp doanh nghiệp lập kế hoạch vận chuyển đầy tin cậy.",
        "facts": [
          "Fixed routes + regular timetables = reliable supply chain planning"
        ]
      },
      "difficultVocabulary": [],
      "thumb": "qa/cue-thumbs/scn-05-changing-with-the-world/beat-15-predictable-schedules.jpg"
    },
    {
      "key": "scn-05-changing-with-the-world::beat-16a-break-bulk",
      "sceneId": "scn-05-changing-with-the-world",
      "cueId": "beat-16a-break-bulk",
      "chapterIndex": 5,
      "chapter": "CHAPTER 05 — CHANGING WITH THE WORLD",
      "chapterVi": "CHƯƠNG 05 — THAY ĐỔI CÙNG THẾ GIỚI (TRỌNG TÂM LOGISTICS)",
      "title": "Break-Bulk Cargo — The Handling Bottleneck",
      "keywordCue": "Break-bulk · Piece by piece · Slow/damage",
      "actualBeatIndex": 17,
      "versionA": true,
      "versionB": true,
      "verBIndex": 17,
      "englishScriptA": "Before containers, break-bulk cargo—crates, sacks, barrels—was handled piece by piece: slow, costly, and easy to damage.",
      "englishScriptB": "Yet even with liner schedules, cargo handling remained slow. Before containers, break-bulk cargo—sacks, crates, and barrels—had to be lifted and stowed piece by piece at every single port.",
      "wordCountA": 16,
      "wordCountB": 28,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Before containers, break-bulk cargo—crates, sacks, barrels—",
          "enStress": "Before containers, **break-bulk cargo**—crates, sacks, barrels—",
          "pron": "Bi-FO cần-TÂY-nơ-z, BRÂY-k băo-k CA-gâu — c-rây-tx, xẹk-x, BE-rồ-z —",
          "vi": "Trước khi có container, hàng rời (break-bulk) như thùng gỗ, bao tải, thùng phuy —",
          "pauseAfterSec": 0.2,
          "pauseLabel": "Chỉ lưới hàng rời đang treo trên cảng"
        },
        {
          "id": "p2",
          "en": "was handled piece by piece:",
          "enStress": "was handled **piece by piece**:",
          "pron": "uơ-z HEN-đồ-đ PÍT-x bai PÍT-x:",
          "vi": "phải bốc xếp từng kiện một:",
          "pauseAfterSec": 0.2,
          "pauseLabel": "Nhấn rõ 3 nhược điểm"
        },
        {
          "id": "p3",
          "en": "slow, costly, and easy to damage.",
          "enStress": "**slow**, **costly**, and easy to **damage**.",
          "pron": "X-LÂU, CÓT-xt-li, èn I-zi tu ĐE-mij.",
          "vi": "chậm, tốn kém và dễ hư hại.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Bấm → NGAY để kích hoạt lắp ráp container!"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Yet even with liner schedules, cargo handling remained slow.",
          "enStress": "Yet even with liner schedules, cargo handling remained slow.",
          "pron": "Bi-FO cần-TÂY-nơ-z, BRÂY-k băo-k CA-gâu — c-rây-tx, xẹk-x, BE-rồ-z — uơ-z HEN-đồ-đ PÍT-x bai PÍT-x: X-LÂU, CÓT-xt-li, èn I-zi tu ĐE-mij.",
          "vi": "Trước khi có container, hàng rời (break-bulk) như thùng gỗ, bao tải, thùng phuy — phải bốc xếp từng kiện một: chậm, tốn kém và dễ hư hại.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Ngắt nhịp tự nhiên"
        },
        {
          "id": "p2",
          "en": "Before containers, break-bulk cargo—sacks, crates, and barrels—had to be lifted and stowed piece by piece at every single port.",
          "enStress": "Before containers, break-bulk cargo—sacks, crates, and barrels—had to be lifted and stowed piece by piece at every single port.",
          "pron": "(Đọc tự nhiên theo nhịp Workshop)",
          "vi": "Mở rộng bối cảnh Workshop",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "BREAK-BULK CARGO — PIECE BY PIECE — SLOW — COSTLY — DAMAGE",
      "visualDescription": "Lưới dây thừng cẩu từng thùng gỗ, bao tải, thùng phuy rời lơ lửng trên hầm hàng cảng lịch sử ('Piece by piece. / Manual break-bulk cargo handling.'). Màn hình dừng chờ hoàn toàn tới khi bạn bấm.",
      "actionSummary": "[CLICK] → [WAIT 0.5s] → [SPEAK] giải thích vì sao hàng rời chậm, tốn kém & dễ hư hại → [NEXT]",
      "revealSec": 2.65,
      "waitSec": 0.5,
      "pauseSec": 0.3,
      "intendedSpeakingSecA": 7.1,
      "intendedSpeakingSecB": 12.4,
      "targetDurationA": 9,
      "targetDurationB": 11,
      "nextAction": "Bấm [→] NGAY KHI dứt chữ '...damage.' để kích hoạt hoạt cảnh lắp ráp container thông minh!",
      "pauseGuidance": "Nói rõ 3 tính từ 'slow, costly, and easy to damage' có ngắt nhịp nhẹ giữa từng từ.",
      "recovery": {
        "en": "Break-bulk cargo meant loading every box by hand, which was slow and expensive.",
        "pron": "BRÂY-k băo-k CA-gâu men-t LÂU-đing É-vri bók-x bai hen-đ, uýt-ch uơ-z X-LÂU èn ik-XPEN-xịp.",
        "vi": "Hàng rời đồng nghĩa phải xếp từng kiện thủ công, rất chậm và tốn kém.",
        "facts": [
          "Break-bulk = piece by piece",
          "Slow, costly, damage risk"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Break-bulk cargo",
          "ipa": "/ˈbreɪk bʌlk ˈkɑːrɡoʊ/",
          "pron": "BRÂY-k băo-k CA-gâu",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Hàng rời đóng kiện lẻ (thùng gỗ, bao tải, thùng phuy)"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-05-changing-with-the-world/beat-16a-break-bulk.jpg"
    },
    {
      "key": "scn-05-changing-with-the-world::beat-16b-container-assembly",
      "sceneId": "scn-05-changing-with-the-world",
      "cueId": "beat-16b-container-assembly",
      "chapterIndex": 5,
      "chapter": "CHAPTER 05 — CHANGING WITH THE WORLD",
      "chapterVi": "CHƯƠNG 05 — THAY ĐỔI CÙNG THẾ GIỚI (TRỌNG TÂM LOGISTICS)",
      "title": "1975 — Containerisation & Standardisation",
      "keywordCue": "1975 · Containerisation · Standardisation · Adrian Mærsk",
      "actualBeatIndex": 18,
      "versionA": true,
      "versionB": true,
      "verBIndex": 18,
      "englishScriptA": "Containerisation solved this through standardisation—one uniform steel box. In 1975, Maersk launched containerised service aboard Adrian Mærsk.",
      "englishScriptB": "Standardised steel containers solved that bottleneck by grouping loose cargo into one uniform modular box. In 1975, Maersk launched its first fully containerised service aboard Adrian Mærsk.",
      "wordCountA": 17,
      "wordCountB": 27,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Containerisation solved this through standardisation—",
          "enStress": "**Containerisation** solved this through **standardisation**—",
          "pron": "Cần-TÂY-nơ-rai-ZÂY-sần XÓL-vđ đít thru xten-đơ-đai-ZÂY-sần —",
          "vi": "Container hóa giải quyết nút thắt này nhờ tiêu chuẩn hóa —",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Nói khi kiện hàng đang gom & khung thép lắp quanh"
        },
        {
          "id": "p2",
          "en": "one uniform steel box.",
          "enStress": "**one uniform steel box**.",
          "pron": "oăn DIU-ni-pho-ơm xtil bók-x.",
          "vi": "một chiếc hộp thép thống nhất.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Đón ảnh tàu lịch sử Adrian Mærsk hiện ra (6.5s)"
        },
        {
          "id": "p3",
          "en": "In 1975, Maersk launched containerised service aboard Adrian Mærsk.",
          "enStress": "In **1975**, Maersk launched **containerised service** aboard **Adrian Mærsk**.",
          "pron": "In NAIN-tin XÉ-vần-ti PHAIV, MƠ-sk LON-cht cần-TÂY-nơ-rai-zđ XƠ-vịt ơ-BO-đ ÂY-đri-ần Mơ-sk.",
          "vi": "Năm 1975, Maersk khai trương dịch vụ container trên tàu Adrian Mærsk.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Bấm → mô phỏng 3D 385 containers (Ver A) / Sealed Unit (Ver B)"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Standardised steel containers solved that bottleneck by grouping loose cargo into one uniform modular box.",
          "enStress": "Standardised steel containers solved that bottleneck by grouping loose cargo into one uniform modular box.",
          "pron": "Cần-TÂY-nơ-rai-ZÂY-sần XÓL-vđ đít thru xten-đơ-đai-ZÂY-sần — oăn DIU-ni-pho-ơm xtil bók-x. In NAIN-tin XÉ-vần-ti PHAIV, MƠ-sk LON-cht cần-TÂY-nơ-rai-zđ XƠ-vịt ơ-BO-đ ÂY-đri-ần Mơ-sk.",
          "vi": "Container hóa giải quyết nút thắt này nhờ tiêu chuẩn hóa — một chiếc hộp thép thống nhất. Năm 1975, Maersk khai trương dịch vụ container trên tàu Adrian Mærsk.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Ngắt nhịp tự nhiên"
        },
        {
          "id": "p2",
          "en": "In 1975, Maersk launched its first fully containerised service aboard Adrian Mærsk.",
          "enStress": "In 1975, Maersk launched its first fully containerised service aboard Adrian Mærsk.",
          "pron": "(Đọc tự nhiên theo nhịp Workshop)",
          "vi": "Mở rộng bối cảnh Workshop",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "CONTAINERISATION — STANDARDISATION — ONE UNIFORM STEEL BOX — 1975 — ADRIAN MÆRSK",
      "visualDescription": "Hoạt cảnh 7.95s: các kiện hàng rời tự sắp xếp thành khối gọn gàng (1.8s) → khung thép & vách container lắp ráp bao quanh thành 1 container MAERSK hoàn chỉnh (4.3–6.3s) → chuyển sang ảnh lịch sử tàu Adrian Mærsk '1975 / The container revolution' (7.95s).",
      "actionSummary": "[CLICK] → [WAIT 0.8s] khi kiện hàng đang gom thành khối → [SPEAK] giải thích tiêu chuẩn hóa đồng bộ lúc container đóng kín và tàu 1975 hiện ra → [NEXT]",
      "revealSec": 7.95,
      "waitSec": 0.8,
      "pauseSec": 0.4,
      "intendedSpeakingSecA": 7.6,
      "intendedSpeakingSecB": 12.0,
      "targetDurationA": 10,
      "targetDurationB": 12,
      "nextAction": "Bấm [→] sau '...Adrian Mærsk.' để bật mô phỏng 3D 385 containers (Ver A) hoặc Sealed Steel Unit (Ver B).",
      "pauseGuidance": "Nói vế 1 khi container đang lắp ráp (0.8–5.0s); nói 'In 1975...' đúng khi ảnh tàu Adrian Mærsk hiện lên (6.5–8.0s)!",
      "recovery": {
        "en": "Containerisation put goods into one standard steel box. In 1975, Maersk launched this service on Adrian Mærsk.",
        "pron": "Cần-TÂY-nơ-rai-ZÂY-sần pút gút-z in-tu oăn XTEN-đơ-đ xtil bók-x. In NAIN-tin XÉ-vần-ti PHAIV, MƠ-sk LON-cht đít XƠ-vịt on ÂY-đri-ần Mơ-sk.",
        "vi": "Container hóa đóng hàng vào một hộp thép tiêu chuẩn. Năm 1975 Maersk khai trương dịch vụ này trên tàu Adrian Mærsk.",
        "facts": [
          "1975 Adrian Mærsk",
          "Standardisation (do NOT say Maersk invented containers!)"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Containerisation",
          "ipa": "/kənˌteɪnəraɪˈzeɪʃən/",
          "pron": "cần-TÂY-nơ-rai-ZÂY-sần",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Container hóa (nhấn chính ở 'ZÂY')"
        },
        {
          "word": "Standardisation",
          "ipa": "/ˌstændərdaɪˈzeɪʃən/",
          "pron": "xten-đơ-đai-ZÂY-sần",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Tiêu chuẩn hóa (nhấn chính ở 'ZÂY'; tính từ 'standardised' = XTEN-đơ-đai-zđ)"
        },
        {
          "word": "Adrian Mærsk",
          "ipa": "/ˈeɪdriən mɛərsk/",
          "pron": "ÂY-đri-ần Mơ-sk",
          "isDanishApprox": true,
          "danishNote": "Tên tàu tiếng Anh + họ Đan Mạch theo chuẩn quốc tế.",
          "meaningVi": "Con tàu khai trương tuyến container toàn phần đầu tiên của Maersk (5/9/1975)"
        },
        {
          "word": "Maersk",
          "ipa": "/mɛərsk/",
          "pron": "Mơ-sk",
          "isDanishApprox": true,
          "danishNote": "Đan Mạch gốc [mɛɐ̯sk] (gần như 'Me-ớc', ngắn, không cuộn chữ r); trong lớp English for Logistics dùng chuẩn tiếng Anh quốc tế 'Mơ-sk'.",
          "meaningVi": "Tập đoàn hàng hải & logistics Maersk"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-05-changing-with-the-world/beat-16b-container-assembly.jpg"
    },
    {
      "key": "scn-05-changing-with-the-world::beat-17-385-containers",
      "sceneId": "scn-05-changing-with-the-world",
      "cueId": "beat-17-385-containers",
      "chapterIndex": 5,
      "chapter": "CHAPTER 05 — CHANGING WITH THE WORLD",
      "chapterVi": "CHƯƠNG 05 — THAY ĐỔI CÙNG THẾ GIỚI (TRỌNG TÂM LOGISTICS)",
      "title": "385 Containers — First Inaugural Voyage Scale",
      "keywordCue": "5 Sept 1975 · 385 containers (NOT TEU!)",
      "actualBeatIndex": 19,
      "versionA": true,
      "versionB": true,
      "verBIndex": 19,
      "englishScriptA": "On that first voyage in 1975, Adrian Mærsk carried 385 containers—scaling one standard unit across a whole vessel.",
      "englishScriptB": "On its inaugural voyage on 5 September 1975, Adrian Mærsk departed with 385 containers—a breakthrough in modular shipping scale that paved the way for modern mega-vessels.",
      "wordCountA": 18,
      "wordCountB": 26,
      "phrasesA": [
        {
          "id": "p1",
          "en": "On that first voyage in 1975,",
          "enStress": "On that **first voyage** in **1975**,",
          "pron": "On đát phơ-xt VOI-ij in NAIN-tin XÉ-vần-ti PHAIV,",
          "vi": "Trên chuyến hải trình đầu tiên năm 1975 đó,",
          "pauseAfterSec": 0.2,
          "pauseLabel": "Đón máy quay 3D lùi ra toàn bộ hầm hàng"
        },
        {
          "id": "p2",
          "en": "Adrian Mærsk carried 385 containers—",
          "enStress": "Adrian Mærsk carried **385 containers**—",
          "pron": "ÂY-đri-ần Mơ-sk KE-ri-đ THRI HĂN-đrợt èn ÂY-ti PHAIV cần-TÂY-nơ-z —",
          "vi": "tàu Adrian Mærsk đã chở 385 container —",
          "pauseAfterSec": 0.3,
          "pauseLabel": "LƯU Ý: Nói rõ '385 containers' (KHÔNG nói TEU!)"
        },
        {
          "id": "p3",
          "en": "scaling one standard unit across a whole vessel.",
          "enStress": "scaling **one standard unit** across a whole **vessel**.",
          "pron": "X-KÂY-ling oăn XTEN-đơ-đ DIU-nịt ơ-CRÓ-x ờ hâu-l VÉ-xồ.",
          "vi": "mở rộng một đơn vị tiêu chuẩn ra toàn bộ con tàu.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Chờ số 385 hiện rõ trên ảnh tàu → bấm →"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "On its inaugural voyage on 5 September 1975, Adrian Mærsk departed with 385 containers—a breakthrough in modular shipping scale that paved the way for modern mega-vessels.",
          "enStress": "On its inaugural voyage on 5 September 1975, Adrian Mærsk departed with 385 containers—a breakthrough in modular shipping scale that paved the way for modern mega-vessels.",
          "pron": "On đát phơ-xt VOI-ij in NAIN-tin XÉ-vần-ti PHAIV, ÂY-đri-ần Mơ-sk KE-ri-đ THRI HĂN-đrợt èn ÂY-ti PHAIV cần-TÂY-nơ-z — X-KÂY-ling oăn XTEN-đơ-đ DIU-nịt ơ-CRÓ-x ờ hâu-l VÉ-xồ.",
          "vi": "Trên chuyến hải trình đầu tiên năm 1975 đó, tàu Adrian Mærsk đã chở 385 container — mở rộng một đơn vị tiêu chuẩn ra toàn bộ con tàu.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "FIRST VOYAGE — 385 CONTAINERS — ONE STANDARD UNIT — VESSEL",
      "visualDescription": "Mô phỏng 3D ngay từ giây 0: 1 container trong khoang Bay 4 → máy quay lùi dần qua mặt cắt hầm hàng đầy container xếp chồng → hiện đủ 385 containers trên tàu (5.0s) → khớp sang ảnh Adrian Mærsk & con số lớn '385 CONTAINERS · INAUGURAL VOYAGE CARGO' (6.5s).",
      "actionSummary": "[CLICK] → [WAIT 0.9s] để máy quay lùi ra hầm hàng 3D → [SPEAK] giải thích CHÍNH XÁC con số 385 (chuyến đầu tiên, KHÔNG nói TEU hay kỷ lục!) → [NEXT]",
      "revealSec": 6.5,
      "waitSec": 0.9,
      "pauseSec": 0.4,
      "intendedSpeakingSecA": 8.0,
      "intendedSpeakingSecB": 11.6,
      "targetDurationA": 10,
      "targetDurationB": 11,
      "nextAction": "Bấm [→] sau khi con số 385 hiện trọn vẹn trên ảnh tàu Adrian Mærsk.",
      "pauseGuidance": "Chú ý học thuật: nói rõ '385 containers' (KHÔNG nói '385 TEU' hay 'max capacity'). Đợi số 385 hiện rõ (6.5s) rồi bấm.",
      "recovery": {
        "en": "On its first voyage in 1975, Adrian Mærsk departed with 385 standardised containers.",
        "pron": "On ít-x phơ-xt VOI-ij in NAIN-tin XÉ-vần-ti PHAIV, ÂY-đri-ần Mơ-sk đi-PA-tịt uýt THRI HĂN-đrợt èn ÂY-ti PHAIV XTEN-đơ-đai-zđ cần-TÂY-nơ-z.",
        "vi": "Trên chuyến đi đầu tiên năm 1975, tàu Adrian Mærsk khởi hành với 385 container tiêu chuẩn.",
        "facts": [
          "385 containers = inaugural voyage cargo (5 Sept 1975)",
          "NOT TEU, NOT max capacity, NOT world record",
          "VER A ONLY"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Adrian Mærsk",
          "ipa": "/ˈeɪdriən mɛərsk/",
          "pron": "ÂY-đri-ần Mơ-sk",
          "isDanishApprox": true,
          "danishNote": "Tên tàu tiếng Anh + họ Đan Mạch theo chuẩn quốc tế.",
          "meaningVi": "Con tàu khai trương tuyến container toàn phần đầu tiên của Maersk (5/9/1975)"
        },
        {
          "word": "Vessel",
          "ipa": "/ˈvesəl/",
          "pron": "VÉ-xồ",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Tàu biển (thuật ngữ hàng hải trang trọng)"
        },
        {
          "word": "Standardisation",
          "ipa": "/ˌstændərdaɪˈzeɪʃən/",
          "pron": "xten-đơ-đai-ZÂY-sần",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Tiêu chuẩn hóa (nhấn chính ở 'ZÂY'; tính từ 'standardised' = XTEN-đơ-đai-zđ)"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-05-changing-with-the-world/beat-17-385-containers.jpg"
    },
    {
      "key": "scn-05-changing-with-the-world::beat-18-sealed-steel-unit",
      "sceneId": "scn-05-changing-with-the-world",
      "cueId": "beat-18-sealed-steel-unit",
      "chapterIndex": 5,
      "chapter": "CHAPTER 05 — CHANGING WITH THE WORLD",
      "chapterVi": "CHƯƠNG 05 — THAY ĐỔI CÙNG THẾ GIỚI (TRỌNG TÂM LOGISTICS)",
      "title": "One Sealed Standardised Steel Unit",
      "keywordCue": "Sealed · Protected · Standardised steel unit",
      "actualBeatIndex": 20,
      "versionA": true,
      "versionB": true,
      "verBIndex": 20,
      "englishScriptA": "Once packed, goods stayed sealed and protected inside one standardised steel unit.",
      "englishScriptB": "Once loaded and locked inside a standardised steel container, goods stayed protected from damage, weather, and repeated manual handling from origin to destination.",
      "wordCountA": 12,
      "wordCountB": 23,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Once packed, goods stayed sealed and protected",
          "enStress": "Once packed, goods stayed **sealed** and **protected**",
          "pron": "Oăn-x pẹk-t, gút-z xtây-đ XIL-đ èn prờ-TÉC-tịt",
          "vi": "Một khi đã đóng hàng, hàng hóa được niêm phong và bảo vệ an toàn",
          "pauseAfterSec": 0.2,
          "pauseLabel": "Khớp khoảnh khắc cửa thép đóng chốt"
        },
        {
          "id": "p2",
          "en": "inside one standardised steel unit.",
          "enStress": "inside one **standardised steel unit**.",
          "pron": "in-XAI-đ oăn XTEN-đơ-đai-zđ xtil DIU-nịt.",
          "vi": "bên trong một đơn vị thép tiêu chuẩn.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Bấm → cần cẩu cảng nhấc container"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Once loaded and locked inside a standardised steel container, goods stayed protected from damage, weather, and repeated manual handling from origin to destination.",
          "enStress": "Once loaded and locked inside a standardised steel container, goods stayed protected from damage, weather, and repeated manual handling from origin to destination.",
          "pron": "Oăn-x pẹk-t, gút-z xtây-đ XIL-đ èn prờ-TÉC-tịt in-XAI-đ oăn XTEN-đơ-đai-zđ xtil DIU-nịt.",
          "vi": "Một khi đã đóng hàng, hàng hóa được niêm phong và bảo vệ an toàn bên trong một đơn vị thép tiêu chuẩn.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "SEALED — PROTECTED — STANDARDISED STEEL UNIT",
      "visualDescription": "Mặt cắt bên trong container thấy rõ các kiện hàng xếp ngay ngắn trên kệ, sau đó cửa thép xanh Maersk đóng kín và khóa chốt lại (2.5s).",
      "actionSummary": "[CLICK] → [WAIT 0.5s] → [SPEAK] đúng lúc cửa thép đóng kín khóa chốt → [NEXT]",
      "revealSec": 2.5,
      "waitSec": 0.5,
      "pauseSec": 0.4,
      "intendedSpeakingSecA": 5.3,
      "intendedSpeakingSecB": 10.2,
      "targetDurationA": 7,
      "targetDurationB": 10,
      "nextAction": "Bấm [→] sau '...steel unit.' để cần cẩu cảng nhấc chính container đó khỏi tàu.",
      "pauseGuidance": "Ngừng nhẹ 0.4s ngay khi cửa container khóa chốt xong.",
      "recovery": {
        "en": "Goods stayed sealed and safe inside one standard steel container.",
        "pron": "Gút-z xtây-đ XIL-đ èn xây-f in-XAI-đ oăn XTEN-đơ-đ xtil cần-TÂY-nơ.",
        "vi": "Hàng hóa được niêm phong an toàn trong một container thép tiêu chuẩn.",
        "facts": [
          "Sealed & protected",
          "Standardised steel unit"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Standardisation",
          "ipa": "/ˌstændərdaɪˈzeɪʃən/",
          "pron": "xten-đơ-đai-ZÂY-sần",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Tiêu chuẩn hóa (nhấn chính ở 'ZÂY'; tính từ 'standardised' = XTEN-đơ-đai-zđ)"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-05-changing-with-the-world/beat-18-sealed-steel-unit.jpg"
    },
    {
      "key": "scn-05-changing-with-the-world::beat-19-intermodal-transfer",
      "sceneId": "scn-05-changing-with-the-world",
      "cueId": "beat-19-intermodal-transfer",
      "chapterIndex": 5,
      "chapter": "CHAPTER 05 — CHANGING WITH THE WORLD",
      "chapterVi": "CHƯƠNG 05 — THAY ĐỔI CÙNG THẾ GIỚI (TRỌNG TÂM LOGISTICS)",
      "title": "Intermodal Transfer — Ship to Port Crane",
      "keywordCue": "Intermodal · Ship → Port crane",
      "actualBeatIndex": 21,
      "versionA": true,
      "versionB": true,
      "verBIndex": 21,
      "englishScriptA": "This enabled intermodal transport: the same sealed container moves smoothly from ship to port crane...",
      "englishScriptB": "That standardisation unlocked intermodal transport: the exact same sealed steel unit lifts seamlessly from vessel to port gantry crane without ever opening the cargo inside.",
      "wordCountA": 15,
      "wordCountB": 25,
      "phrasesA": [
        {
          "id": "p1",
          "en": "This enabled intermodal transport:",
          "enStress": "This enabled **intermodal transport**:",
          "pron": "Đít i-NÂY-bồ-đ IN-tơ-MÂU-đồ TREN-x-poót:",
          "vi": "Điều này mở ra vận tải đa phương thức:",
          "pauseAfterSec": 0.2,
          "pauseLabel": "Nhấn rõ thuật ngữ 'intermodal transport'"
        },
        {
          "id": "p2",
          "en": "the same sealed container moves smoothly from ship to port crane...",
          "enStress": "the same **sealed container** moves smoothly from **ship** to **port crane**...",
          "pron": "đờ xêm XIL-đ cần-TÂY-nơ mu-vz X-MU-đ-li phrọm SÍP tu POÓT crây-n...",
          "vi": "chính chiếc container niêm phong đó di chuyển trơn tru từ tàu biển sang cần cẩu cảng...",
          "pauseAfterSec": 0.2,
          "pauseLabel": "Bấm → NGAY để nối sang xe tải & tàu hỏa"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "That standardisation unlocked intermodal transport: the exact same sealed steel unit lifts seamlessly from vessel to port gantry crane without ever opening the cargo inside.",
          "enStress": "That standardisation unlocked intermodal transport: the exact same sealed steel unit lifts seamlessly from vessel to port gantry crane without ever opening the cargo inside.",
          "pron": "Đít i-NÂY-bồ-đ IN-tơ-MÂU-đồ TREN-x-poót: đờ xêm XIL-đ cần-TÂY-nơ mu-vz X-MU-đ-li phrọm SÍP tu POÓT crây-n...",
          "vi": "Điều này mở ra vận tải đa phương thức: chính chiếc container niêm phong đó di chuyển trơn tru từ tàu biển sang cần cẩu cảng...",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "INTERMODAL TRANSPORT — SEALED CONTAINER — SHIP — PORT CRANE",
      "visualDescription": "Khung chụp spreader nhấc container MSKU 1975 từ hầm tàu lên và cần cẩu bờ STS hạ xuống cầu cảng gọn gàng (3.7s).",
      "actionSummary": "[CLICK] → [WAIT 0.4s] → [SPEAK] giới thiệu khái niệm intermodal transport đồng bộ lúc cần cẩu hạ container → [NEXT]",
      "revealSec": 3.7,
      "waitSec": 0.4,
      "pauseSec": 0.2,
      "intendedSpeakingSecA": 6.7,
      "intendedSpeakingSecB": 11.1,
      "targetDurationA": 7,
      "targetDurationB": 10,
      "nextAction": "Bấm [→] ngay sau '...port crane...' để container chạy tiếp trên xe đầu kéo và tàu hỏa!",
      "pauseGuidance": "Nói nối nhịp tự nhiên sang Beat 21 khi cần cẩu vừa hạ container xuống cầu cảng.",
      "recovery": {
        "en": "With intermodal transport, port cranes lift the sealed container straight off the ship.",
        "pron": "Uýt IN-tơ-MÂU-đồ TREN-x-poót, poót crây-nz líp-t đờ XIL-đ cần-TÂY-nơ x-trây-t ọp đờ SÍP.",
        "vi": "Nhờ vận tải đa phương thức, cần cẩu cảng nhấc thẳng container niêm phong khỏi tàu.",
        "facts": [
          "Intermodal transport",
          "Ship-to-shore (STS) crane + spreader"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Intermodal transport",
          "ipa": "/ˌɪntərˈmoʊdəl ˈtrænspɔːrt/",
          "pron": "IN-tơ-MÂU-đồ TREN-x-poót",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Vận tải đa phương thức (1 container đi qua tàu, cẩu, xe tải, tàu hỏa không đóng gói lại)"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-05-changing-with-the-world/beat-19-intermodal-transfer.jpg"
    },
    {
      "key": "scn-05-changing-with-the-world::beat-20-multiple-modes",
      "sceneId": "scn-05-changing-with-the-world",
      "cueId": "beat-20-multiple-modes",
      "chapterIndex": 5,
      "chapter": "CHAPTER 05 — CHANGING WITH THE WORLD",
      "chapterVi": "CHƯƠNG 05 — THAY ĐỔI CÙNG THẾ GIỚI (TRỌNG TÂM LOGISTICS)",
      "title": "Truck & Rail — Without Repacking",
      "keywordCue": "Truck & train · WITHOUT REPACKING",
      "actualBeatIndex": 22,
      "versionA": true,
      "versionB": true,
      "verBIndex": 22,
      "englishScriptA": "...then by truck or train—without repacking the cargo inside. That cuts port time and connects global trade.",
      "englishScriptB": "From the quay, that same sealed container continues directly onto highway trucks or freight trains without repacking—forming the integrated door-to-door global logistics network we rely on today.",
      "wordCountA": 17,
      "wordCountB": 27,
      "phrasesA": [
        {
          "id": "p1",
          "en": "...then by truck or train—without repacking the cargo inside.",
          "enStress": "...then by **truck** or **train**—**without repacking** the cargo inside.",
          "pron": "...đen bai TRẮK o TRÂY-n — uýt-ĐAO-t ri-PÉC-king đờ CA-gâu in-XAI-đ.",
          "vi": "...rồi bằng xe tải hoặc tàu hỏa — mà không phải đóng gói lại hàng bên trong.",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Nhấn mạnh 'without repacking'"
        },
        {
          "id": "p2",
          "en": "That cuts port time and connects global trade.",
          "enStress": "That cuts **port time** and connects **global trade**.",
          "pron": "Đát cắt-x POÓT thai-m èn cờ-NÉK-tx GLÂU-bồ trây-đ.",
          "vi": "Điều đó rút ngắn thời gian tại cảng và kết nối thương mại toàn cầu.",
          "pauseAfterSec": 0.7,
          "pauseLabel": "NGHỈ 0.7s — khép phần Logistics, bấm → Chương kết!"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "From the quay, that same sealed container continues directly onto highway trucks or freight trains without repacking—forming the integrated door-to-door global logistics network we rely on today.",
          "enStress": "From the quay, that same sealed container continues directly onto highway trucks or freight trains without repacking—forming the integrated door-to-door global logistics network we rely on today.",
          "pron": "...đen bai TRẮK o TRÂY-n — uýt-ĐAO-t ri-PÉC-king đờ CA-gâu in-XAI-đ. Đát cắt-x POÓT thai-m èn cờ-NÉK-tx GLÂU-bồ trây-đ.",
          "vi": "...rồi bằng xe tải hoặc tàu hỏa — mà không phải đóng gói lại hàng bên trong. Điều đó rút ngắn thời gian tại cảng và kết nối thương mại toàn cầu.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "TRUCK — TRAIN — WITHOUT REPACKING — PORT TIME — GLOBAL TRADE",
      "visualDescription": "Chính chiếc container đó chạy tiếp trên xe đầu kéo đường bộ (BY ROAD, 1.1s) và đoàn tàu hỏa hàng hóa nhiều toa (BY RAIL, 2.8s), kèm chữ 'ONE CONTAINER. MULTIPLE MODES. / Without repacking.' (4.5s).",
      "actionSummary": "[CLICK] → [WAIT 0.4s] → [SPEAK] nhấn mạnh lợi ích 'without repacking' khi xe tải và tàu hỏa lần lượt chạy qua → [PAUSE 0.7s] → [NEXT]",
      "revealSec": 4.5,
      "waitSec": 0.4,
      "pauseSec": 0.7,
      "intendedSpeakingSecA": 7.6,
      "intendedSpeakingSecB": 12.0,
      "targetDurationA": 9,
      "targetDurationB": 12,
      "nextAction": "Bấm [→] để mở Chương VI — hồi tưởng nhanh 4 thời kỳ.",
      "pauseGuidance": "Ngừng 0.7s sau '...global trade.' — khép lại phần nghiệp vụ logistics sắc nét để bước vào Chương kết điện ảnh.",
      "recovery": {
        "en": "The same container continues by truck or train without repacking, saving time and protecting goods.",
        "pron": "Đờ xêm cần-TÂY-nơ cần-TI-niu-z bai TRẮK o TRÂY-n uýt-ĐAO-t ri-PÉC-king, XÂY-ving thai-m èn prờ-TÉC-ting gút-z.",
        "vi": "Cùng chiếc container ấy đi tiếp bằng xe tải hoặc tàu hỏa mà không đóng gói lại, tiết kiệm thời gian và bảo vệ hàng.",
        "facts": [
          "Truck & rail",
          "Core benefit: WITHOUT REPACKING"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Intermodal transport",
          "ipa": "/ˌɪntərˈmoʊdəl ˈtrænspɔːrt/",
          "pron": "IN-tơ-MÂU-đồ TREN-x-poót",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Vận tải đa phương thức (1 container đi qua tàu, cẩu, xe tải, tàu hỏa không đóng gói lại)"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-05-changing-with-the-world/beat-20-multiple-modes.jpg"
    },
    {
      "key": "scn-06-the-star-that-remained::beat-21-historical-journey",
      "sceneId": "scn-06-the-star-that-remained",
      "cueId": "beat-21-historical-journey",
      "chapterIndex": 6,
      "chapter": "CHAPTER 06 — THE STAR THAT REMAINED",
      "chapterVi": "CHƯƠNG 06 — NGÔI SAO VẪN CÒN ĐÓ (KẾT LUẬN)",
      "title": "The Four-Era Journey Returns",
      "keywordCue": "4 Eras: Sail → Steam → Liner → Containers",
      "actualBeatIndex": 23,
      "versionA": true,
      "versionB": true,
      "verBIndex": 23,
      "englishScriptA": "From wooden sailing ships... to steamships... from scheduled liner routes... to global container transport:",
      "englishScriptB": "Look back across more than a century of transformation: from wooden sailing barques to steam propulsion, from irregular tramp shipping to scheduled liners and global intermodal containers.",
      "wordCountA": 14,
      "wordCountB": 27,
      "phrasesA": [
        {
          "id": "p1",
          "en": "From wooden sailing ships...",
          "enStress": "From **wooden sailing ships**...",
          "pron": "Phrọm U-đần XÂY-ling SÍP-x...",
          "vi": "Từ những con tàu buồm gỗ...",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Khớp cảnh 1 (0.5s): tàu buồm"
        },
        {
          "id": "p2",
          "en": "to steamships...",
          "enStress": "to **steamships**...",
          "pron": "tu X-TIM-síp-x...",
          "vi": "đến tàu hơi nước...",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Khớp cảnh 2 (2.4s): máy hơi nước"
        },
        {
          "id": "p3",
          "en": "from scheduled liner routes...",
          "enStress": "from **scheduled liner routes**...",
          "pron": "phrọm XKÉ-chuồ-đ LAI-nơ rao-tx...",
          "vi": "từ các tuyến định tuyến...",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Khớp cảnh 3 (4.5s): tuyến 1928"
        },
        {
          "id": "p4",
          "en": "to global container transport:",
          "enStress": "to **global container transport**:",
          "pron": "tu GLÂU-bồ cần-TÂY-nơ TREN-x-poót:",
          "vi": "đến vận tải container toàn cầu:",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Khớp cảnh 4 (6.8s) → bấm → 'The world changed.'"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Look back across more than a century of transformation: from wooden sailing barques to steam propulsion, from irregular tramp shipping to scheduled liners and global intermodal containers.",
          "enStress": "Look back across more than a century of transformation: from wooden sailing barques to steam propulsion, from irregular tramp shipping to scheduled liners and global intermodal containers.",
          "pron": "Phrọm U-đần XÂY-ling SÍP-x... tu X-TIM-síp-x... phrọm XKÉ-chuồ-đ LAI-nơ rao-tx... tu GLÂU-bồ cần-TÂY-nơ TREN-x-poót:",
          "vi": "Từ những con tàu buồm gỗ... đến tàu hơi nước... từ các tuyến định tuyến... đến vận tải container toàn cầu:",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "SAILING SHIPS — STEAMSHIPS — SCHEDULED LINER ROUTES — GLOBAL CONTAINER TRANSPORT",
      "visualDescription": "Hồi tưởng 4 thời kỳ (~8.5s) chạy liên tiếp theo nhịp câu nói: (0.5s) Tàu buồm gỗ → (2.4s) Động cơ hơi nước → (4.5s) Tuyến định tuyến 1928 & Anna Mærsk → (6.8s) Cẩu container & vận tải toàn cầu.",
      "actionSummary": "[CLICK] → [WAIT 0.5s] → [SPEAK CHẬM THEO 4 CỤM HÌNH] (mỗi dấu '...' nghỉ ~0.6s khớp 4 cảnh nối tiếp) → [NEXT]",
      "revealSec": 8.5,
      "waitSec": 0.5,
      "pauseSec": 1.8,
      "intendedSpeakingSecA": 6.2,
      "intendedSpeakingSecB": 12.0,
      "targetDurationA": 9,
      "targetDurationB": 12,
      "nextAction": "Bấm [→] ngay sau '...container transport:' (khi hình container đã hiện trọn ở giây 7.5–8.5).",
      "pauseGuidance": "Mỗi dấu '...' nghỉ 0.6s để mắt khán giả bắt nhịp đúng 4 khung hình chuyển đổi (0.5s / 2.4s / 4.5s / 6.8s)!",
      "recovery": {
        "en": "Over a century, shipping moved from sail to steam, liner routes, and global containers.",
        "pron": "ÂU-vơ ờ XEN-chơ-ri, SÍP-ping mu-vđ phrọm xây-l tu x-tim, LAI-nơ rao-tx, èn GLÂU-bồ cần-TÂY-nơ-z.",
        "vi": "Qua hơn một thế kỷ, vận tải biển đi từ buồm đến hơi nước, tuyến định tuyến và container toàn cầu.",
        "facts": [
          "4 Eras: Sail -> Steam -> Liner -> Containers"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Steamship",
          "ipa": "/ˈstiːmʃɪp/",
          "pron": "X-TIM-síp",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Tàu hơi nước"
        },
        {
          "word": "Scheduled liner shipping",
          "ipa": "/ˈskedʒuːld ˈlaɪnər ˈʃɪpɪŋ/",
          "pron": "XKÉ-chuồ-đ LAI-nơ SÍP-ping",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Vận tải tàu định tuyến (theo chuẩn Anh-Mỹ nhất quán; có giữ nhẹ âm cuối '-đ')"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-06-the-star-that-remained/beat-21-historical-journey.jpg"
    },
    {
      "key": "scn-06-the-star-that-remained::beat-22-the-world-changed",
      "sceneId": "scn-06-the-star-that-remained",
      "cueId": "beat-22-the-world-changed",
      "chapterIndex": 6,
      "chapter": "CHAPTER 06 — THE STAR THAT REMAINED",
      "chapterVi": "CHƯƠNG 06 — NGÔI SAO VẪN CÒN ĐÓ (KẾT LUẬN)",
      "title": "\"The world changed.\" — Living Harbour Evolution",
      "keywordCue": "THE WORLD CHANGED · Living 4-era harbour",
      "actualBeatIndex": 24,
      "versionA": true,
      "versionB": true,
      "verBIndex": 24,
      "englishScriptA": "The world changed.",
      "englishScriptB": "Over that century, the entire maritime world changed—timber wharves evolved into automated container terminals.",
      "wordCountA": 3,
      "wordCountB": 14,
      "phrasesA": [
        {
          "id": "p1",
          "en": "The world changed.",
          "enStress": "The **world** **changed**.",
          "pron": "Đờ UƠL-đ CHÂY-njđ.",
          "vi": "Thế giới đã thay đổi.",
          "pauseAfterSec": 4.2,
          "pauseLabel": "GIỮ IM LẶNG 4.2s — KHÔNG NÓI THÊM! Xem cảng biến đổi từ 1880s → hiện đại!",
          "stateHint": "HOLD_AFTER"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Over that century, the entire maritime world changed—timber wharves evolved into automated container terminals.",
          "enStress": "Over that century, the entire maritime world changed—timber wharves evolved into automated container terminals.",
          "pron": "Đờ UƠL-đ CHÂY-njđ.",
          "vi": "Thế giới đã thay đổi.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "WORLD — CHANGED",
      "visualDescription": "Tiêu đề 'The world changed.' ĐỨNG YÊN giữa màn hình trong khi toàn bộ bến cảng phía sau biến đổi liên tục qua 4 thời đại: 1880s cầu gỗ (0.6s) → 1900s tàu hơi nước (2.7s) → 1975 container (4.6s) → cảng hiện đại khổng lồ (6.3s).",
      "actionSummary": "[CLICK] → [WAIT 0.8s] → [SPEAK] 3 từ ngắn đanh thép → [HOLD 4.2s] giữ im lặng để khán giả trầm trồ nhìn bến cảng biến đổi qua 140 năm → [NEXT]",
      "revealSec": 6.3,
      "waitSec": 0.8,
      "pauseSec": 4.2,
      "intendedSpeakingSecA": 1.3,
      "intendedSpeakingSecB": 6.2,
      "targetDurationA": 7,
      "targetDurationB": 9,
      "nextAction": "Bấm [→] đúng lúc cảng container hiện đại (Era IV) vừa hiện trọn vẹn ở giây 6.3.",
      "pauseGuidance": "TUYỆT ĐỐI KHÔNG NÓI THÊM LỜI THỪA! Chỉ 3 từ 'The world changed.' rồi im lặng cho hiệu ứng biến đổi thời đại tỏa sáng trọn vẹn.",
      "recovery": {
        "en": "The world changed.",
        "pron": "Đờ UƠL-đ CHÂY-njđ.",
        "vi": "Thế giới đã thay đổi.",
        "facts": [
          "Speak 3 words ONLY, then hold silent while harbour transforms to modern port"
        ]
      },
      "difficultVocabulary": [],
      "thumb": "qa/cue-thumbs/scn-06-the-star-that-remained/beat-22-the-world-changed.jpg"
    },
    {
      "key": "scn-06-the-star-that-remained::beat-23-maersk-changed",
      "sceneId": "scn-06-the-star-that-remained",
      "cueId": "beat-23-maersk-changed",
      "chapterIndex": 6,
      "chapter": "CHAPTER 06 — THE STAR THAT REMAINED",
      "chapterVi": "CHƯƠNG 06 — NGÔI SAO VẪN CÒN ĐÓ (KẾT LUẬN)",
      "title": "\"Maersk changed with it.\" — System Adaptation",
      "keywordCue": "MAERSK CHANGED WITH IT · Ships/schedules/network",
      "actualBeatIndex": 25,
      "versionA": true,
      "versionB": true,
      "verBIndex": 25,
      "englishScriptA": "Maersk changed with it—adapting its ships, schedules, and global network.",
      "englishScriptB": "And Maersk changed with it—continuously adapting its ships, systems, and logistics networks to each new era.",
      "wordCountA": 10,
      "wordCountB": 16,
      "phrasesA": [
        {
          "id": "p1",
          "en": "Maersk changed with it—",
          "enStress": "**Maersk** **changed** with it—",
          "pron": "MƠ-sk CHÂY-njđ uýt ít —",
          "vi": "Maersk đã thay đổi cùng thế giới —",
          "pauseAfterSec": 0.3,
          "pauseLabel": "Dứt khoát, tự tin"
        },
        {
          "id": "p2",
          "en": "adapting its ships, schedules, and global network.",
          "enStress": "adapting its **ships**, **schedules**, and **global network**.",
          "pron": "ơ-ĐÉP-ting ít-x SÍP-x, XKÉ-chuồ-z, èn GLÂU-bồ NÉT-uơ-k.",
          "vi": "thích nghi từ con tàu, lịch trình cho đến mạng lưới toàn cầu.",
          "pauseAfterSec": 0.8,
          "pauseLabel": "NGHỈ 0.8s — bấm → Cảnh kết ngôi sao!"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "And Maersk changed with it—continuously adapting its ships, systems, and logistics networks to each new era.",
          "enStress": "And Maersk changed with it—continuously adapting its ships, systems, and logistics networks to each new era.",
          "pron": "MƠ-sk CHÂY-njđ uýt ít — ơ-ĐÉP-ting ít-x SÍP-x, XKÉ-chuồ-z, èn GLÂU-bồ NÉT-uơ-k.",
          "vi": "Maersk đã thay đổi cùng thế giới — thích nghi từ con tàu, lịch trình cho đến mạng lưới toàn cầu.",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "MAERSK — CHANGED — SHIPS — SCHEDULES — GLOBAL NETWORK",
      "visualDescription": "Tiêu đề 'Maersk changed with it.' cùng cảng bình minh hiện đại đang vận hành và 4 mốc thích nghi (1886 Steam · 1928 Scheduled · 1975 Containers · Today Intermodal).",
      "actionSummary": "[CLICK] → [WAIT 0.7s] → [SPEAK] ngắn gọn, chắc chắn → [PAUSE 0.8s] → [NEXT]",
      "revealSec": 4.4,
      "waitSec": 0.7,
      "pauseSec": 0.8,
      "intendedSpeakingSecA": 4.4,
      "intendedSpeakingSecB": 7.1,
      "targetDurationA": 6,
      "targetDurationB": 9,
      "nextAction": "Bấm [→] để vào cảnh kết biểu tượng: ngôi sao xuyên qua 1886 → 1904 → mũi tàu bình minh.",
      "pauseGuidance": "Ngừng 0.8s sau 'global network.' để tạo nhịp chờ cho câu chốt cuối cùng.",
      "recovery": {
        "en": "Maersk changed with it—adapting its technology and global network.",
        "pron": "MƠ-sk CHÂY-njđ uýt ít — ơ-ĐÉP-ting ít-x tẹk-NO-lơ-ji èn GLÂU-bồ NÉT-uơ-k.",
        "vi": "Maersk thay đổi cùng thế giới — thích nghi công nghệ và mạng lưới toàn cầu.",
        "facts": [
          "1886 Steam · 1928 Scheduled · 1975 Containers · Today Intermodal"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Maersk",
          "ipa": "/mɛərsk/",
          "pron": "Mơ-sk",
          "isDanishApprox": true,
          "danishNote": "Đan Mạch gốc [mɛɐ̯sk] (gần như 'Me-ớc', ngắn, không cuộn chữ r); trong lớp English for Logistics dùng chuẩn tiếng Anh quốc tế 'Mơ-sk'.",
          "meaningVi": "Tập đoàn hàng hải & logistics Maersk"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-06-the-star-that-remained/beat-23-maersk-changed.jpg"
    },
    {
      "key": "scn-06-the-star-that-remained::beat-24-the-star-remained",
      "sceneId": "scn-06-the-star-that-remained",
      "cueId": "beat-24-the-star-remained",
      "chapterIndex": 6,
      "chapter": "CHAPTER 06 — THE STAR THAT REMAINED",
      "chapterVi": "CHƯƠNG 06 — NGÔI SAO VẪN CÒN ĐÓ (KẾT LUẬN)",
      "title": "\"But the star remained.\" — Closing Thesis",
      "keywordCue": "BUT THE STAR REMAINED · Courage / Identity · Thank you",
      "actualBeatIndex": 26,
      "versionA": true,
      "versionB": true,
      "verBIndex": 26,
      "englishScriptA": "But the star remained. Progress needs both: courage to change—and identity that endures. Thank you for listening.",
      "englishScriptB": "Yet one thing endured: the white seven-pointed star. Its story reminds us that progress demands the courage to change, while identity gives that change lasting meaning. Thank you for listening.",
      "wordCountA": 17,
      "wordCountB": 30,
      "phrasesA": [
        {
          "id": "p1",
          "en": "But the star remained.",
          "enStress": "But the **star** **remained**.",
          "pron": "Bật đờ STA ri-MÂY-nđ.",
          "vi": "Nhưng ngôi sao vẫn còn đó.",
          "pauseAfterSec": 1.0,
          "pauseLabel": "NGHỈ 1.0s — chờ ngôi sao bình minh tỏa sáng trọn vẹn",
          "stateHint": "HOLD_AFTER"
        },
        {
          "id": "p2",
          "en": "Progress needs both: courage to change—and identity that endures.",
          "enStress": "**Progress** needs both: **courage to change**—and **identity that endures**.",
          "pron": "PRO-grẹt-x ni-dz bâu-th: CƠ-rịt-j tu CHÂY-nj — èn ai-ĐEN-tơ-ti đát in-ĐIUA-z.",
          "vi": "Sự tiến bộ cần cả hai điều: lòng dũng cảm để thay đổi — và bản sắc bền vững theo thời gian.",
          "pauseAfterSec": 0.8,
          "pauseLabel": "NGHỈ 0.8s — mỉm cười nhìn giảng viên & cả lớp",
          "stateHint": "HOLD_AFTER"
        },
        {
          "id": "p3",
          "en": "Thank you for listening.",
          "enStress": "**Thank you** for listening.",
          "pron": "THẸNG-kiu phơ LÍT-xờ-ning.",
          "vi": "Cảm ơn thầy cô và các bạn đã lắng nghe.",
          "pauseAfterSec": 0.0,
          "pauseLabel": "KẾT THÚC — GIỮ NGUYÊN MÀN HÌNH KẾT CHO Q&A!"
        }
      ],
      "phrasesB": [
        {
          "id": "p1",
          "en": "Yet one thing endured: the white seven-pointed star.",
          "enStress": "Yet one thing endured: the white seven-pointed star.",
          "pron": "Bật đờ STA ri-MÂY-nđ. PRO-grẹt-x ni-dz bâu-th: CƠ-rịt-j tu CHÂY-nj — èn ai-ĐEN-tơ-ti đát in-ĐIUA-z. THẸNG-kiu phơ LÍT-xờ-ning.",
          "vi": "Nhưng ngôi sao vẫn còn đó. Sự tiến bộ cần cả hai điều: lòng dũng cảm để thay đổi — và bản sắc bền vững theo thời gian. Cảm ơn thầy cô và các bạn đã lắng nghe.",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Ngắt nhịp tự nhiên"
        },
        {
          "id": "p2",
          "en": "Its story reminds us that progress demands the courage to change, while identity gives that change lasting meaning.",
          "enStress": "Its story reminds us that progress demands the courage to change, while identity gives that change lasting meaning.",
          "pron": "(Đọc tự nhiên theo nhịp Workshop)",
          "vi": "Mở rộng bối cảnh Workshop",
          "pauseAfterSec": 0.4,
          "pauseLabel": "Ngắt nhịp tự nhiên"
        },
        {
          "id": "p3",
          "en": "Thank you for listening.",
          "enStress": "Thank you for listening.",
          "pron": "(Đọc tự nhiên theo nhịp Workshop)",
          "vi": "Mở rộng bối cảnh Workshop",
          "pauseAfterSec": 0.6,
          "pauseLabel": "Sẵn sàng bấm →"
        }
      ],
      "stress": "STAR — REMAINED — COURAGE TO CHANGE — IDENTITY — ENDURES — THANK YOU",
      "visualDescription": "Ngôi sao đứng yên ở tâm màn hình khi chất liệu biến chuyển: sắt tán đinh 1886 (0.5s) → vải len 1904 (1.8s) → đường chân trời chạng vạng nối thẳng ngôi sao trời với ngôi sao trên mũi tàu thép xanh Maersk (3.3–4.9s), hiện 'But the star remained. / Courage to change. Identity that endures.'",
      "actionSummary": "[CLICK] → [WAIT 2.0s] xem ngôi sao chuyển từ sắt 1886 → len 1904 → mũi tàu bình minh → [SPEAK] câu chốt trầm ấm → [PAUSE 1.0s] → [SPEAK] 'Thank you for listening.' (mỉm cười nhìn cả lớp!)",
      "revealSec": 4.8,
      "waitSec": 2.0,
      "pauseSec": 1.8,
      "intendedSpeakingSecA": 7.6,
      "intendedSpeakingSecB": 13.3,
      "targetDurationA": 13,
      "targetDurationB": 14,
      "nextAction": "KẾT THÚC BÀI TRÌNH BÀY — Giữ nguyên màn hình kết (Hold) cho phần hỏi đáp Q&A.",
      "pauseGuidance": "KHÔNG vội tắt slide! Sau 'Thank you for listening.', giữ nguyên cảnh bình minh trên màn hình, cúi đầu nhẹ và sẵn sàng nhận câu hỏi từ giảng viên.",
      "recovery": {
        "en": "But the star remained. Courage to change. Identity that endures. Thank you for listening.",
        "pron": "Bật đờ STA ri-MÂY-nđ. CƠ-rịt-j tu CHÂY-nj. Ai-ĐEN-tơ-ti đát in-ĐIUA-z. THẸNG-kiu phơ LÍT-xờ-ning.",
        "vi": "Nhưng ngôi sao vẫn còn đó. Dũng cảm thay đổi. Bản sắc bền vững. Cảm ơn đã lắng nghe.",
        "facts": [
          "Final hold — do NOT close deck!",
          "Ready for Q&A"
        ]
      },
      "difficultVocabulary": [
        {
          "word": "Identity / Endures / Remained",
          "ipa": "/aɪˈdentəti/ · /ɪnˈdjʊərz/ · /rɪˈmeɪnd/",
          "pron": "ai-ĐEN-tơ-ti · in-ĐIUA-z · ri-MÂY-nđ",
          "isDanishApprox": false,
          "danishNote": "",
          "meaningVi": "Bản sắc · Bền vững theo thời gian · Vẫn còn đó (giữ rõ âm gió -z và -nđ)"
        }
      ],
      "thumb": "qa/cue-thumbs/scn-06-the-star-that-remained/beat-24-the-star-remained.jpg"
    }
  ],
  "lexicon": [
    {
      "word": "Maersk",
      "ipa": "/mɛərsk/",
      "pron": "Mơ-sk",
      "isDanishApprox": true,
      "danishNote": "Đan Mạch gốc [mɛɐ̯sk] (gần như 'Me-ớc', ngắn, không cuộn chữ r); trong lớp English for Logistics dùng chuẩn tiếng Anh quốc tế 'Mơ-sk'.",
      "meaningVi": "Tập đoàn hàng hải & logistics Maersk"
    },
    {
      "word": "Peter Mærsk Møller",
      "ipa": "/ˈpiːtər mɛərsk ˈmɜːlər/",
      "pron": "PI-tơ Mơ-sk MƠ-lơ",
      "isDanishApprox": true,
      "danishNote": "Cách đọc gần đúng tiếng Anh. Đan Mạch gốc [ˈpʰeːdɐ ˈmɛɐ̯sk ˈmølˀɐ] (chữ ø tròn môi như ơ).",
      "meaningVi": "Thuyền trưởng Peter Mærsk Møller (người sáng lập)"
    },
    {
      "word": "A.P. Møller",
      "ipa": "/ˌeɪˈpiː ˈmɜːlər/",
      "pron": "Ây-Pi MƠ-lơ",
      "isDanishApprox": true,
      "danishNote": "Cách đọc gần đúng tiếng Anh (tách rõ chữ cái A-P). Đan Mạch gốc [æː pʰeː ˈmølˀɐ].",
      "meaningVi": "Arnold Peter Møller (con trai thuyền trưởng Peter)"
    },
    {
      "word": "Valkyrien",
      "ipa": "/vælˈkɪəriən/",
      "pron": "Vao-KI-ri-ần",
      "isDanishApprox": true,
      "danishNote": "Cách đọc gần đúng tiếng Anh (nhấn âm 2 'KI'). Đan Mạch gốc [vælˈkʰyːɐ̯jən] (âm y tròn môi gần 'uy').",
      "meaningVi": "Tên con tàu buồm gỗ bị mất ngoài khơi Scotland năm 1883"
    },
    {
      "word": "Svendborg",
      "ipa": "/ˈsvɛnbɔːɡ/",
      "pron": "XVEN-boóc",
      "isDanishApprox": true,
      "danishNote": "Cách đọc gần đúng tiếng Anh (nhấn âm 1). Đan Mạch gốc [ˈsvenˌpɒˀ] (nuốt mềm d & g).",
      "meaningVi": "Thành phố cảng Đan Mạch nơi lập công ty năm 1904"
    },
    {
      "word": "Adrian Mærsk",
      "ipa": "/ˈeɪdriən mɛərsk/",
      "pron": "ÂY-đri-ần Mơ-sk",
      "isDanishApprox": true,
      "danishNote": "Tên tàu tiếng Anh + họ Đan Mạch theo chuẩn quốc tế.",
      "meaningVi": "Con tàu khai trương tuyến container toàn phần đầu tiên của Maersk (5/9/1975)"
    },
    {
      "word": "Laura",
      "ipa": "/ˈlɔːrə/",
      "pron": "LO-rờ",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Con tàu hơi nước đầu tiên mang ngôi sao trắng 7 cánh (1886)"
    },
    {
      "word": "Scotland",
      "ipa": "/ˈskɒtlənd/",
      "pron": "X-CÓT-lần-đ",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Vùng biển Scotland nơi tàu Valkyrien gặp bão"
    },
    {
      "word": "Steam engineering",
      "ipa": "/stiːm ˌendʒɪˈnɪərɪŋ/",
      "pron": "X-TIM en-jờ-NIA-ring",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Kỹ thuật động cơ hơi nước"
    },
    {
      "word": "Steamship",
      "ipa": "/ˈstiːmʃɪp/",
      "pron": "X-TIM-síp",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Tàu hơi nước"
    },
    {
      "word": "Propeller",
      "ipa": "/prəˈpelər/",
      "pron": "prờ-PE-lơ",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Chân vịt tàu biển"
    },
    {
      "word": "Propulsion",
      "ipa": "/prəˈpʌlʃən/",
      "pron": "prờ-PÂU-sần",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Hệ thống / động lực đẩy tàu (Q&A chuyên ngành)"
    },
    {
      "word": "Vessel",
      "ipa": "/ˈvesəl/",
      "pron": "VÉ-xồ",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Tàu biển (thuật ngữ hàng hải trang trọng)"
    },
    {
      "word": "Maritime",
      "ipa": "/ˈmærɪtaɪm/",
      "pron": "ME-ri-thai-m",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Thuộc về hàng hải"
    },
    {
      "word": "Tramp shipping",
      "ipa": "/træmp ˈʃɪpɪŋ/",
      "pron": "Trẹmp SÍP-ping",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Vận tải tàu chuyến (không tuyến cố định, chạy theo nhu cầu)"
    },
    {
      "word": "Scheduled liner shipping",
      "ipa": "/ˈskedʒuːld ˈlaɪnər ˈʃɪpɪŋ/",
      "pron": "XKÉ-chuồ-đ LAI-nơ SÍP-ping",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Vận tải tàu định tuyến (theo chuẩn Anh-Mỹ nhất quán; có giữ nhẹ âm cuối '-đ')"
    },
    {
      "word": "Break-bulk cargo",
      "ipa": "/ˈbreɪk bʌlk ˈkɑːrɡoʊ/",
      "pron": "BRÂY-k băo-k CA-gâu",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Hàng rời đóng kiện lẻ (thùng gỗ, bao tải, thùng phuy)"
    },
    {
      "word": "Containerisation",
      "ipa": "/kənˌteɪnəraɪˈzeɪʃən/",
      "pron": "cần-TÂY-nơ-rai-ZÂY-sần",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Container hóa (nhấn chính ở 'ZÂY')"
    },
    {
      "word": "Standardisation",
      "ipa": "/ˌstændərdaɪˈzeɪʃən/",
      "pron": "xten-đơ-đai-ZÂY-sần",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Tiêu chuẩn hóa (nhấn chính ở 'ZÂY'; tính từ 'standardised' = XTEN-đơ-đai-zđ)"
    },
    {
      "word": "Intermodal transport",
      "ipa": "/ˌɪntərˈmoʊdəl ˈtrænspɔːrt/",
      "pron": "IN-tơ-MÂU-đồ TREN-x-poót",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Vận tải đa phương thức (1 container đi qua tàu, cẩu, xe tải, tàu hỏa không đóng gói lại)"
    },
    {
      "word": "Identity / Endures / Remained",
      "ipa": "/aɪˈdentəti/ · /ɪnˈdjʊərz/ · /rɪˈmeɪnd/",
      "pron": "ai-ĐEN-tơ-ti · in-ĐIUA-z · ri-MÂY-nđ",
      "isDanishApprox": false,
      "danishNote": "",
      "meaningVi": "Bản sắc · Bền vững theo thời gian · Vẫn còn đó (giữ rõ âm gió -z và -nđ)"
    }
  ],
  "qaBank": [
    {
      "num": 1,
      "category": "Brand History & Symbol",
      "qEn": "Why did Maersk choose the seven-pointed star?",
      "qVi": "Tại sao Maersk lại chọn ngôi sao bảy cánh?",
      "aEn": "According to Maersk's official history, during an earlier voyage when Captain Peter Mærsk Møller's wife, Anna, was seriously ill, he prayed and saw a single star break through the dark clouds. After she recovered, he placed a white seven-pointed star on the blue funnel of his steamship Laura in 1886 in her honour, and it later became the company symbol.",
      "aBold": "According to Maersk's official history, when Captain Peter Mærsk Møller's wife, **Anna**, was seriously ill at sea, he **prayed** and saw a **single star** break through the dark clouds. After she recovered, he placed a white **seven-pointed star** on his steamship **Laura** in **1886** in her honour, and it later became the company symbol.",
      "pron": "Ơ-CO-đing tu MƠ-sk-x ờ-PHÍ-sồ HÍT-xtơ-ri, uen KÉP-tần PI-tơ Mơ-sk MƠ-lơ-z oai-ph, E-nờ, uơ-z XIA-ri-ớt-x-li iu-l ẹt xi, hi PRÂY-đ èn xo ờ XING-gồ STA brâyk thru đờ đa-k c-lao-đz. ÁP-tơ si ri-CẮ-vơ-đ, hi p-lây-xt ờ oai-t XÉ-vần POI-tịt STA on hít X-TIM-síp LO-rờ in ÂY-tin ÂY-ti XÍK-x in hơ O-nơ, èn ít LÂY-tơ bi-KÂY-m đờ CĂM-pơ-ni XÍM-bồ.",
      "aVi": "Theo lịch sử chính thức của Maersk, khi vợ thuyền trưởng Peter Mærsk Møller là bà Anna bị ốm nặng trên biển, ông đã cầu nguyện và thấy một ngôi sao xuyên qua mây đen. Sau khi bà bình phục, ông đặt ngôi sao trắng bảy cánh lên ống khói tàu hơi nước Laura năm 1886 để vinh danh bà, và sau đó nó trở thành biểu tượng công ty.",
      "note": "Chính xác theo nguồn Maersk (2022) — không tự đặt năm cho chuyến đi bà Anna bị ốm.",
      "isTrap": false
    },
    {
      "num": 2,
      "category": "Maritime Operations (Core Logistics)",
      "qEn": "What is the difference between tramp shipping and liner shipping?",
      "qVi": "Sự khác biệt giữa tàu chuyến (tramp shipping) và tàu định tuyến (liner shipping) là gì?",
      "aEn": "Tramp shipping has no fixed route or regular schedule—ships sail wherever cargo demand appears, usually carrying bulk goods under charter. Liner shipping operates on fixed routes with regular timetables, so many customers can book space and plan their shipments reliably.",
      "aBold": "**Tramp shipping** has **no fixed route** or regular schedule—ships sail wherever **cargo demand** appears. **Liner shipping** operates on **fixed routes** with **regular timetables**, so customers can book space and plan shipments **reliably**.",
      "pron": "TRẸMP SÍP-ping hét nâu PHÍT-xt rao-t o RE-giu-lơ XKÉ-chuồ — síp-s xây-l ue-É-vơ CA-gâu đi-MEN-đ ơ-PIA-z. LAI-nơ SÍP-ping O-pơ-rây-tx on PHÍT-xt rao-tx uýt RE-giu-lơ THAI-m TÂY-bồ-z, xâu CẮT-xtơ-mơ-z cen búc x-pây-x èn p-len SÍP-mần-tx ri-LAI-ơ-b-li.",
      "aVi": "Vận tải tàu chuyến (tramp shipping) không có tuyến cố định hay lịch trình đều đặn — tàu chạy theo nơi có nhu cầu hàng hóa. Vận tải tàu định tuyến (liner shipping) chạy trên tuyến cố định với lịch trình thường xuyên, giúp khách hàng đặt chỗ và lập kế hoạch vận chuyển đáng tin cậy.",
      "note": "Câu hỏi kinh điển nhất môn English for Logistics — nhớ cặp đối lập: No fixed route vs Fixed routes & regular timetables.",
      "isTrap": false
    },
    {
      "num": 3,
      "category": "Maritime History & Logistics",
      "qEn": "Why was the 1928 agreement with Ford Motor Company so important for Maersk?",
      "qVi": "Vì sao thỏa thuận năm 1928 với Ford Motor Company lại quan trọng với Maersk?",
      "aEn": "Because it helped Maersk shift from irregular tramp voyages to scheduled liner shipping. Carrying automotive parts for Ford required reliable, fixed routes and timetables, which built Maersk's modern liner business.",
      "aBold": "Because it helped Maersk shift from **irregular tramp voyages** to **scheduled liner shipping**. Moving goods for **Ford** required **reliable**, fixed routes and timetables, which built Maersk's modern **liner business**.",
      "pron": "Bi-CÓ-z ít heo-p-t MƠ-sk síp-t phrọm i-RE-giu-lơ TRẸMP VOI-ịt-jịt tu XKÉ-chuồ-đ LAI-nơ SÍP-ping. MU-ving gút-z phơ PHO-đ ri-CUAI-ơ-đ ri-LAI-ơ-bồ, PHÍT-xt rao-tx èn THAI-m TÂY-bồ-z, uýt-ch biu-t MƠ-sk-x MO-đần LAI-nơ BÍ-zơ-nịt-x.",
      "aVi": "Vì thỏa thuận này giúp Maersk chuyển từ vận tải tàu chuyến không đều sang tàu định tuyến. Việc vận chuyển hàng cho Ford đòi hỏi tuyến đường cố định và lịch trình tin cậy, đặt nền móng cho mảng vận tải định tuyến hiện đại của Maersk.",
      "note": "Khớp đúng mốc 1928 trong Beat 14.",
      "isTrap": false
    },
    {
      "num": 4,
      "category": "Containerisation (Core Logistics)",
      "qEn": "Why was containerisation so important for global trade and logistics?",
      "qVi": "Tại sao container hóa lại quan trọng đến vậy đối với thương mại và logistics toàn cầu?",
      "aEn": "Before containers, break-bulk cargo was loaded piece by piece, which was slow and expensive. Containerisation put goods into standard sealed steel boxes, so ports could load ships much faster, reduce cargo damage, and lower shipping costs.",
      "aBold": "Before containers, **break-bulk cargo** was loaded **piece by piece**, which was slow and expensive. **Containerisation** put goods into **standard sealed steel boxes**, so ports could load ships much **faster**, reduce **damage**, and lower **costs**.",
      "pron": "Bi-FO cần-TÂY-nơ-z, BRÂY-k băo-k CA-gâu uơ-z LÂU-địt PÍT-x bai PÍT-x, uýt-ch uơ-z x-lâu èn ịch-XPEN-xịp. Cần-TÂY-nơ-rai-ZÂY-sần pút gút-z in-tu XTEN-đợt xiu-lđ xtiu BÓC-xịt, xâu poót-x cút lâu-đ síp-s mắt-ch PHÁT-xtơ, ri-ĐIU-x ĐE-mịt-j, èn LÂU-ơ cót-xtx.",
      "aVi": "Trước khi có container, hàng rời phải bốc xếp từng kiện rất chậm và tốn kém. Container hóa đóng hàng vào các hộp thép tiêu chuẩn niêm phong, giúp cảng xếp dỡ tàu nhanh hơn nhiều, giảm hư hại hàng và hạ chi phí vận tải.",
      "note": "Lưu ý: KHÔNG bao giờ nói Maersk phát minh ra container — Maersk triển khai dịch vụ container toàn phần từ năm 1975.",
      "isTrap": false
    },
    {
      "num": 5,
      "category": "Fact-Check Trap (Very Likely!)",
      "qEn": "What does the number 385 containers refer to? Is it 385 TEU or the ship's maximum capacity?",
      "qVi": "Con số 385 containers chỉ điều gì? Có phải là 385 TEU hay sức chứa tối đa của tàu không?",
      "aEn": "No, it is not TEU or maximum capacity. According to Maersk's official history, 385 containers is the number of containers carried when Adrian Mærsk departed on Maersk's first fully containerised voyage on September fifth, 1975.",
      "aBold": "**No**, it is **not TEU** or maximum capacity. According to Maersk's official history, **385 containers** is the **number of containers** carried when **Adrian Mærsk** departed on Maersk's **first fully containerised voyage** on **September fifth, 1975**.",
      "pron": "NÂU, ít i-z nót Ti-I-Diu o MÉC-xi-mầm cơ-PE-xơ-ti. Ơ-CO-đing tu MƠ-sk-x ờ-PHÍ-sồ HÍT-xtơ-ri, THRI HĂN-đrợt èn ÂY-ti PHAIV cần-TÂY-nơ-z i-z đờ NĂM-bơ ợp cần-TÂY-nơ-z KE-ri-đ uen ÂY-đri-ần Mơ-sk đi-PA-tịt on MƠ-sk-x phơ-xt PHU-li cần-TÂY-nơ-rai-zd VOI-ịt-j on xẹp-TEM-bơ phíph-th, NAIN-tin XÉ-vần-ti PHAIV.",
      "aVi": "Không ạ, đó không phải TEU hay sức chứa tối đa. Theo lịch sử chính thức của Maersk, 385 container là số lượng container trên tàu Adrian Mærsk khi khởi hành chuyến dịch vụ container toàn phần đầu tiên của Maersk vào ngày 5 tháng 9 năm 1975.",
      "note": "CÂU BẪY QUAN TRỌNG! Trả lời rành mạch câu này giảng viên sẽ chấm điểm nghiên cứu cực cao.",
      "isTrap": true
    },
    {
      "num": 6,
      "category": "Intermodal Transport (Core Logistics)",
      "qEn": "What is intermodal transport, and what is its main advantage?",
      "qVi": "Vận tải đa phương thức (intermodal transport) là gì và lợi ích chính của nó là gì?",
      "aEn": "Intermodal transport means moving cargo using two or more transport modes—such as ship, truck, and train—in the same standardised container. Its main advantage is that we transfer the whole unit without repacking the goods inside, which saves time and protects the cargo.",
      "aBold": "**Intermodal transport** means moving cargo using **two or more transport modes**—such as **ship, truck, and train**—in the same **standardised container**. Its main advantage is moving the whole unit **without repacking** the goods inside, saving **time** and protecting **cargo**.",
      "pron": "IN-tơ-MÂU-đồ TREN-x-poót mi-nz MU-ving CA-gâu DIU-zing tu o mo TREN-x-poót mâu-dz — xắt-ch ẹt-z SÍP, TRẮC, èn TRÂY-n — in đờ xêm XTEN-đơ-đai-zd cần-TÂY-nơ. Ít-x mây-n ợt-VEN-tịt-j i-z MU-ving đờ hâu-l DIU-nịt uýt-ĐAO-t ri-PÉC-king đờ gút-z in-XAI-đ, XÂY-ving thai-m èn prờ-TÉC-ting CA-gâu.",
      "aVi": "Vận tải đa phương thức là vận chuyển hàng bằng từ hai phương thức trở lên — như tàu biển, xe tải và tàu hỏa — trong cùng một container tiêu chuẩn. Lợi ích chính là chuyển tải nguyên đơn vị mà không cần đóng gói lại hàng bên trong, giúp tiết kiệm thời gian và bảo vệ hàng hóa.",
      "note": "Trọng tâm Beat 19–20; dùng đúng cụm 'without repacking the goods inside'.",
      "isTrap": false
    },
    {
      "num": 7,
      "category": "Standardisation (Core Logistics)",
      "qEn": "Why does standardisation improve logistics efficiency so much?",
      "qVi": "Vì sao tiêu chuẩn hóa lại cải thiện hiệu quả logistics mạnh mẽ đến thế?",
      "aEn": "Because when every container has standard dimensions and corner locks, any ship, port crane, truck chassis, or rail flatcar can handle it immediately. Equipment fits together smoothly across different countries and companies.",
      "aBold": "Because when every container has **standard dimensions** and **locks**, any **ship, crane, truck, or train** can handle it **immediately**. Equipment fits together **smoothly** across different countries and companies.",
      "pron": "Bi-CÓ-z uen É-vri cần-TÂY-nơ hét-z XTEN-đợt đai-MEN-sần-z èn lóc-x, É-ni SÍP, CRÂY-n, TRẮC, o TRÂY-n cen HEN-đồ ít i-MI-đi-ợt-li. I-CUÍP-mần phít-x tờ-GE-đơ X-MU-đ-li ơ-CRÓT-x ĐÍP-phrần CĂN-tri-z èn CĂM-pơ-ni-z.",
      "aVi": "Bởi vì khi mọi container đều có kích thước và khóa góc tiêu chuẩn, bất kỳ con tàu, cần cẩu cảng, rơ-moóc xe tải hay toa tàu hỏa nào cũng có thể xếp dỡ ngay lập tức. Thiết bị khớp nối trơn tru giữa các quốc gia và doanh nghiệp khác nhau.",
      "note": "Liên kết trực tiếp với Beat 16B & Beat 18.",
      "isTrap": false
    },
    {
      "num": 8,
      "category": "Break-Bulk vs Containerised",
      "qEn": "What is break-bulk cargo, and is it still used today?",
      "qVi": "Hàng rời đóng kiện (break-bulk cargo) là gì và ngày nay còn dùng không?",
      "aEn": "Break-bulk cargo means individual items like crates, bags, drums, or heavy machinery that are loaded separately instead of inside a container. Today, most consumer goods move in containers, while break-bulk is mainly used for oversized or very heavy project cargo that cannot fit in a container.",
      "aBold": "**Break-bulk cargo** means individual items like crates, bags, or barrels loaded **separately** instead of in a container. Today, most goods use containers, while break-bulk is mainly used for **oversized** or **heavy project cargo** that cannot fit inside a container.",
      "pron": "BRÂY-k băo-k CA-gâu mi-nz in-đi-VÍ-dua-l AI-tầm-z lai-k c-rây-tx, bẹc-z, o BE-rồ-z LÂU-địt XÉ-pơ-rợt-li in-XTÉT ợp in ờ cần-TÂY-nơ. Tờ-ĐÂY, mâu-xt gút-z diu-z cần-TÂY-nơ-z, oai-l BRÂY-k băo-k i-z MÂY-n-li diu-zđ phơ ÂU-vơ-xai-zd o HE-vi PRO-jẹc-t CA-gâu đát KEN-nót phít in-XAI-đ ờ cần-TÂY-nơ.",
      "aVi": "Hàng rời đóng kiện (break-bulk) là các kiện hàng riêng lẻ như thùng gỗ, bao tải, thùng phuy được bốc xếp riêng thay vì đóng trong container. Ngày nay đa số hàng hóa đi bằng container, còn break-bulk chủ yếu dùng cho hàng siêu trường siêu trọng (project cargo) không thể nhét vừa container.",
      "note": "Câu trả lời thể hiện tư duy thực tế ngành logistics hiện đại!",
      "isTrap": false
    },
    {
      "num": 9,
      "category": "Maritime Propulsion Transition",
      "qEn": "Why was moving from sail to steam such a big advantage for maritime shipping?",
      "qVi": "Tại sao việc chuyển từ tàu buồm sang tàu hơi nước lại là lợi thế lớn cho vận tải hàng hải?",
      "aEn": "Sailing ships depended completely on wind and weather, so voyages were unpredictable. Steam propulsion used engine power to turn the propeller, making maritime voyages faster, safer, and much easier to schedule.",
      "aBold": "**Sailing ships** depended completely on **wind** and **weather**, so voyages were **unpredictable**. **Steam propulsion** used engine power to turn the propeller, making **maritime** voyages **faster**, **safer**, and easier to **schedule**.",
      "pron": "XÂY-ling síp-s đi-PEN-địt cầm-PLÍT-li on UIN-đ èn UE-đơ, xâu VOI-ịt-jịt uơ ăn-pri-ĐÍC-tơ-bồ. X-TIM prờ-PÂU-sần diu-zđ EN-jần PAO-ơ tu tơn đờ prờ-PE-lơ, MÂY-king ME-ri-thai-m VOI-ịt-jịt PHÁT-xtơ, XÂY-phơ, èn I-zi-ơ tu XKÉ-chuồ.",
      "aVi": "Tàu buồm phụ thuộc hoàn toàn vào gió và thời tiết nên hành trình rất khó đoán. Động lực hơi nước dùng sức máy quay chân vịt, giúp các chuyến hải trình hàng hải nhanh hơn, an toàn hơn và dễ lập lịch trình hơn nhiều.",
      "note": "Nối mạch logic rất mượt từ Beat 05 (Steam) sang Beat 14 (Scheduled Liner), đồng thời dùng tự nhiên 2 từ chuyên ngành 'propulsion' & 'maritime'!",
      "isTrap": false
    },
    {
      "num": 10,
      "category": "Leadership & Business Lesson",
      "qEn": "What can modern logistics businesses learn from Maersk's history?",
      "qVi": "Các doanh nghiệp logistics hiện đại có thể học được gì từ lịch sử của Maersk?",
      "aEn": "Two main lessons. First, businesses must have the courage to adapt when technology and customer needs change—just like moving from sail to steam, and from break-bulk to containers. Second, having a clear core identity builds long-term trust through every generation.",
      "aBold": "Two main lessons. First, businesses must have the **courage to adapt** when **technology** and customer needs change—like sail to steam, and break-bulk to containers. Second, a clear **core identity** builds **long-term trust** across generations.",
      "pron": "Tu mây-n LÉ-xần-z. Phơ-xt, BÍ-zơ-nịt-xịt mớt hev đờ CƠ-rịt-j tu ơ-ĐÉP-t uen tẹc-NO-lơ-ji èn CẮT-xtơ-mơ ni-dz chây-nj — lai-k xây-l tu x-tim, èn brâyk-bâu-k tu cần-TÂY-nơ-z. XÉ-cần-đ, ờ c-lia co ai-ĐEN-tơ-ti biu-dz LONG-tơm trớt-xt ơ-CRÓT-x je-nơ-RÂY-sần-z.",
      "aVi": "Hai bài học chính. Thứ nhất, doanh nghiệp phải có lòng dũng cảm để thích nghi khi công nghệ và nhu cầu khách hàng thay đổi — như từ buồm sang hơi nước, từ hàng rời sang container. Thứ hai, bản sắc cốt lõi rõ ràng tạo dựng niềm tin bền vững qua nhiều thế hệ.",
      "note": "Bám sát thông điệp kết luận 'Courage to change. Identity that endures.'",
      "isTrap": false
    },
    {
      "num": 11,
      "category": "Fact-Check: Did Maersk Invent the Container?",
      "qEn": "Did Maersk invent the shipping container in 1975?",
      "qVi": "Có phải Maersk đã phát minh ra container vận tải biển vào năm 1975 không?",
      "aEn": "No, Maersk did not invent the shipping container—modern container shipping began earlier in the 1950s in the United States. 1975 was the year Maersk launched its own first fully containerised service aboard Adrian Mærsk.",
      "aBold": "**No**, Maersk did **not invent** the shipping container—modern container shipping began earlier in the **1950s** in the United States. **1975** was the year Maersk launched its **own first fully containerised service** aboard **Adrian Mærsk**.",
      "pron": "NÂU, MƠ-sk đít nót in-VEN-t đờ SÍP-ping cần-TÂY-nơ — MO-đần cần-TÂY-nơ SÍP-ping bi-GEN Ơ-li-ơ in đờ NAIN-tin PHÍP-ti-z in đờ Diu-NAI-tịt Xtây-tx. NAIN-tin XÉ-vần-ti PHAIV uơ-z đờ dia MƠ-sk LON-cht ít-x âu-n phơ-xt PHU-li cần-TÂY-nơ-rai-zd XƠ-vịt ơ-BO-đ ÂY-đri-ần Mơ-sk.",
      "aVi": "Không ạ, Maersk không phát minh ra container — vận tải container hiện đại bắt đầu sớm hơn từ thập niên 1950 tại Hoa Kỳ (Malcom McLean). Năm 1975 là năm Maersk khai trương tuyến dịch vụ container toàn phần đầu tiên của riêng hãng trên tàu Adrian Mærsk.",
      "note": "Guardrail bắt buộc trong canonical-data.json — ghi điểm tuyệt đối về sự trung thực học thuật!",
      "isTrap": true
    },
    {
      "num": 12,
      "category": "Port Equipment Terminology",
      "qEn": "In your presentation, what equipment lifts containers from the ship to the port?",
      "qVi": "Trong bài thuyết trình của bạn, thiết bị nào dùng để nâng container từ tàu lên cảng?",
      "aEn": "A ship-to-shore gantry crane, or STS crane, using a spreader that locks automatically onto the four top corners of the standard container.",
      "aBold": "A **ship-to-shore gantry crane**, or **STS crane**, using a **spreader** that locks onto the **four top corners** of the standard container.",
      "pron": "Ờ SÍP-tu-SO GEN-tri crây-n, o Ét-Ti-Ét crây-n, DIU-zing ờ X-PRE-đơ đát lóc-x on-tu đờ fo tóp CO-nơ-z ợp đờ XTEN-đợt cần-TÂY-nơ.",
      "aVi": "Đó là cần cẩu giàn bờ (ship-to-shore gantry crane hay STS crane), sử dụng khung chụp (spreader) tự khóa vào bốn góc trên của container tiêu chuẩn.",
      "note": "Ghi điểm mạnh về thuật ngữ khai thác cảng (Beat 19).",
      "isTrap": false
    },
    {
      "num": 13,
      "category": "Historical Timeline Check",
      "qEn": "What happened in 1883, 1886, and 1904? Could you summarize those three years quickly?",
      "qVi": "Chuyện gì đã xảy ra vào các năm 1883, 1886 và 1904? Bạn tóm tắt nhanh ba mốc đó được không?",
      "aEn": "In 1883, Peter Mærsk Møller lost his sailing ship Valkyrien and decided to study steam engineering. In 1886, he placed the white seven-pointed star on the funnel of his steamship Laura. And in 1904, he and his son A.P. Møller founded Steamship Company Svendborg.",
      "aBold": "In **1883**, Peter lost his sailing ship **Valkyrien** and studied **steam**. In **1886**, he placed the star on his steamship **Laura**. And in **1904**, he and his son **A.P. Møller** founded **Steamship Company Svendborg**.",
      "pron": "In ÂY-tin ÂY-ti THRI, PI-tơ LÓT-xt hít XÂY-ling síp Vao-KI-ri-ần èn XTƠ-đi-đ X-TIM. In ÂY-tin ÂY-ti XÍK-x, hi p-lây-xt đờ STA on hít X-TIM-síp LO-rờ. Èn in NAIN-tin Âu FO, hi èn hít xăn Ây-Pi MƠ-lơ PHAON-địt X-TIM-síp CĂM-pơ-ni XVEN-boóc.",
      "aVi": "Năm 1883, Peter mất tàu buồm Valkyrien và đi học động cơ hơi nước. Năm 1886, ông đặt ngôi sao lên tàu hơi nước Laura. Và năm 1904, ông cùng con trai A.P. Møller thành lập Công ty Tàu hơi nước Svendborg.",
      "note": "Bộ 3 năm nền tảng đầu tiên — mẹo nhớ: 83 Mất tàu → 86 Tàu Laura → 04 Lập công ty.",
      "isTrap": false
    },
    {
      "num": 14,
      "category": "Personal Reflection (Lecturer Favorite)",
      "qEn": "Why did you choose this topic for your English for Logistics presentation?",
      "qVi": "Tại sao bạn lại chọn chủ đề này cho bài thuyết trình Tiếng Anh chuyên ngành Logistics?",
      "aEn": "Because everyone sees Maersk containers in ports and on roads, yet few people know the human story behind the star. It is a great way to connect real logistics concepts—like liner shipping, containerisation, and intermodal transport—with a memorable story.",
      "aBold": "Because everyone sees **Maersk containers** in ports and on roads, yet few people know the **human story** behind the star. It connects real **logistics concepts**—like **liner shipping**, **containerisation**, and **intermodal transport**—with a memorable story.",
      "pron": "Bi-CÓ-z É-vri-oăn xi-z MƠ-sk cần-TÂY-nơ-z in poót-x èn on râu-dz, dẹt phiu PI-pồ nâu đờ HIU-mần XTO-ri bi-HAI-đ đờ STA. Ít cờ-NÉC-tx ria-l lờ-JÍT-xtíc CON-xép-tx — lai-k LAI-nơ SÍP-ping, cần-TÂY-nơ-rai-ZÂY-sần, èn IN-tơ-MÂU-đồ TREN-x-poót — uýt ờ ME-mơ-rơ-bồ XTO-ri.",
      "aVi": "Vì ai cũng thấy container Maersk ngoài cảng và trên đường, nhưng ít ai biết câu chuyện nhân văn đằng sau ngôi sao. Đây là cách rất hay để kết nối các khái niệm logistics thực tế — như tàu định tuyến, container hóa và vận tải đa phương thức — với một câu chuyện dễ nhớ.",
      "note": "Câu mở khóa ấn tượng cá nhân nếu giảng viên hỏi về động lực chọn đề tài.",
      "isTrap": false
    }
  ]
};

  global.CIF_PRESENTER_DATA = DATA;
})(window);
