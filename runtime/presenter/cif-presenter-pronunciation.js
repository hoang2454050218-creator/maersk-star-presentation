/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Inline Word-Aligned Pronunciation Engine (v2.0)
   Covers 100% of canonical script tokens (difficult logistics terms, Danish
   proper names, historical years, and everyday words for full-mode fallback).
   5 User-Selectable Display Modes:
     - ENGLISH_ONLY       : Clean English only (zero phonetic clutter)
     - DIFFICULT_ONLY     : [DEFAULT] Inline ruby directly beneath difficult words,
                            Danish names, logistics terms, and years only!
     - FULL_PRONUNCIATION : Inline ruby directly beneath every word
     - IPA_MODE           : Crisp IPA transcription directly beneath difficult words
     - showVi (toggle)    : Clean Vietnamese meaning line underneath English
   Honest Disclosure: Vietnamese pronunciation approximations are an offline
   classroom speaking aid, NOT a replacement for IPA or native English/Danish audio.
   ============================================================================ */
(function (global) {
  'use strict';

  var MODES = Object.freeze({
    ENGLISH_ONLY: 'ENGLISH_ONLY',
    DIFFICULT_ONLY: 'DIFFICULT_ONLY',
    FULL_PRONUNCIATION: 'FULL_PRONUNCIATION',
    IPA_MODE: 'IPA_MODE'
  });

  // Curated verified dictionary: [syllablesArray, stressIndex(0-based), ipa, difficult(1/0), danishNote(opt)]
  // Syllable at stressIndex is highlighted in warm amber so the speaker lands stress instantly!
  var DICT = {
    // --- Danish Proper Names & Vessels ---
    'maersk':        [['Mơsk'], 0, '/mɛərsk/', 1, 'Đan Mạch gốc [mɛɐ̯sk] (ngắn, không cuộn r); chuẩn tiếng Anh Logistics: Mơsk.'],
    'mærsk':         [['Mơsk'], 0, '/mɛərsk/', 1, 'Đan Mạch gốc [mɛɐ̯sk]; chuẩn tiếng Anh Logistics: Mơsk.'],
    "maersk's":      [['Mơsks'], 0, '/mɛərsks/', 1, 'Sở hữu cách của Maersk — bật nhẹ âm cuối -sks.'],
    'møller':        [['Mơ', 'lơ'], 0, '/ˈmɜː.lər/', 1, 'Đan Mạch gốc [ˈmølˀɐ] (chữ ø tròn môi như ơ); tiếng Anh đọc gần MƠ-lơ.'],
    'peter':         [['Pi', 'tơ'], 0, '/ˈpiː.tər/', 0, 'Tên riêng — nhấn rõ âm đầu PI-tơ.'],
    "peter's":       [['Pi', 'tơz'], 0, '/ˈpiː.tərz/', 0],
    'anna':          [['An', 'nơ'], 0, '/ˈæn.ə/', 0],
    "anna's":        [['An', 'nơz'], 0, '/ˈæn.əz/', 0],
    'valkyrien':     [['vao', 'Ki', 'ri', 'ần'], 1, '/vælˈkɪə.ri.ən/', 1, 'Tiếng Anh nhấn âm 2 (KI); Đan Mạch gốc [vælˈkʰyːɐ̯jən].'],
    'svendborg':     [['Xven', 'boóc'], 0, '/ˈsvɛn.bɔːɡ/', 1, 'Cảng Đan Mạch — nhấn âm 1 XVEN; Đan Mạch gốc nuốt mềm d/g.'],
    'laura':         [['Lo', 'rơ'], 0, '/ˈlɔː.rə/', 1, 'Tên tàu hơi nước đầu tiên — nhấn âm 1 LO-rơ.'],
    'adrian':        [['Ây', 'đri', 'ần'], 0, '/ˈeɪ.dri.ən/', 1, 'Tàu container đầu tiên 1975 — nhấn âm 1 ÂY-đri-ần.'],
    'danish':        [['Đây', 'nịsh'], 0, '/ˈdeɪ.nɪʃ/', 0],
    'denmark':       [['Đen', 'mác'], 0, '/ˈdɛn.mɑːrk/', 0],
    'scotland':      [['Xcót', 'lần'], 0, '/ˈskɒt.lənd/', 0],
    'yokohama':      [['Yô', 'kô', 'Ha', 'mơ'], 2, '/ˌjoʊ.kəˈhɑː.mə/', 1],
    'baltimore':     [['Bôn', 'ti', 'mo'], 0, '/ˈbɔːl.tɪ.mɔːr/', 1],
    'panama':        [['Pa', 'nơ', 'ma'], 0, '/ˈpæn.ə.mɑː/', 0],
    'ford':          [['Phođ'], 0, '/fɔːrd/', 0],

    // --- Historical Years & Key Numbers ---
    '1883':          [['ây', 'tin', 'ây', 'ti', 'Thri'], 4, '/ˌeɪ.tiːn ˈeɪ.ti θriː/', 1],
    '1886':          [['ây', 'tin', 'ây', 'ti', 'Xíchx'], 4, '/ˌeɪ.tiːn ˈeɪ.ti sɪks/', 1],
    '1904':          [['nain', 'tin', 'âu', 'Pho'], 3, '/ˌnaɪn.tiːn oʊ ˈfɔːr/', 1],
    '1928':          [['nain', 'tin', 'tuen', 'ti', 'Âyt'], 4, '/ˌnaɪn.tiːn ˈtwɛn.ti eɪt/', 1],
    '1975':          [['nain', 'tin', 'xé', 'vần', 'ti', 'Phaiv'], 5, '/ˌnaɪn.tiːn ˈsɛv.ən.ti faɪv/', 1],
    '385':           [['thri', 'hăn', 'đrợt', 'ây', 'ti', 'Phaiv'], 5, '/θriː ˈhʌn.drəd ˈeɪ.ti faɪv/', 1],
    'fifty':         [['Phíp', 'ti'], 0, '/ˈfɪf.ti/', 0],

    // --- Core Logistics, Maritime & Academic Vocabulary ---
    'aboard':        [['ơ', 'Boóđ'], 1, '/əˈbɔːrd/', 1],
    'according':     [['ơ', 'Co', 'đing'], 1, '/əˈkɔːr.dɪŋ/', 1],
    'across':        [['ơ', 'Cróss'], 1, '/əˈkrɒs/', 0],
    'adapting':      [['ơ', 'Đép', 'ting'], 1, '/əˈdæp.tɪŋ/', 1],
    'agreement':     [['ơ', 'Gri', 'mần'], 1, '/əˈɡriː.mənt/', 1],
    'appeared':      [['ơ', 'Piađ'], 1, '/əˈpɪərd/', 1],
    'barrels':       [['Be', 'rồlz'], 0, '/ˈbær.əlz/', 1],
    'became':        [['bi', 'Kêm'], 1, '/bɪˈkeɪm/', 0],
    'before':        [['bi', 'Pho'], 1, '/bɪˈfɔːr/', 0],
    'began':         [['bi', 'Gen'], 1, '/bɪˈɡæn/', 0],
    'behind':        [['bi', 'Haiđ'], 1, '/bɪˈhaɪnd/', 0],
    'break-bulk':    [['Brêk', 'bâuk'], 0, '/ˈbreɪk.bʌlk/', 1],
    'businesses':    [['Bít', 'ni', 'xịt'], 0, '/ˈbɪz.nɪ.sɪz/', 1],
    'captain':       [['Kép', 'tần'], 0, '/ˈkæp.tɪn/', 0],
    'cargo':         [['Ca', 'gâu'], 0, '/ˈkɑːr.ɡoʊ/', 1],
    'carried':       [['Ke', 'riđ'], 0, '/ˈkær.id/', 0],
    'century':       [['Xen', 'chơ', 'ri'], 0, '/ˈsɛn.tʃə.ri/', 1],
    'chains':        [['Chênz'], 0, '/tʃeɪnz/', 0],
    'changed':       [['Chênjđ'], 0, '/tʃeɪndʒd/', 0],
    'clouds':        [['Claođz'], 0, '/klaʊdz/', 0],
    'company':       [['Căm', 'pơ', 'ni'], 0, '/ˈkʌm.pə.ni/', 0],
    'confidence':    [['Con', 'phi', 'đầnx'], 0, '/ˈkɒn.fɪ.dəns/', 1],
    'connects':      [['cơ', 'Néktx'], 1, '/kəˈnɛkts/', 0],
    'container':     [['cần', 'Tây', 'nơ'], 1, '/kənˈteɪ.nər/', 1],
    'containers':    [['cần', 'Tây', 'nơz'], 1, '/kənˈteɪ.nərz/', 1],
    'containerised': [['cần', 'Tây', 'nơ', 'raiđ'], 1, '/kənˈteɪ.nə.raɪzd/', 1],
    'containerized': [['cần', 'Tây', 'nơ', 'raiđ'], 1, '/kənˈteɪ.nə.raɪzd/', 1],
    'containerisation': [['cần', 'tây', 'nơ', 'rai', 'Zây', 'shần'], 4, '/kənˌteɪ.nə.raɪˈzeɪ.ʃən/', 1],
    'containerization': [['cần', 'tây', 'nơ', 'rai', 'Zây', 'shần'], 4, '/kənˌteɪ.nə.raɪˈzeɪ.ʃən/', 1],
    'continues':     [['cần', 'Tin', 'niuz'], 1, '/kənˈtɪn.juːz/', 1],
    'contract':      [['Con', 'trẹkt'], 0, '/ˈkɒn.trækt/', 1],
    'costly':        [['Cóst', 'li'], 0, '/ˈkɒst.li/', 0],
    'courage':       [['Cơ', 'rịj'], 0, '/ˈkʌr.ɪdʒ/', 1],
    'crane':         [['Crên'], 0, '/kreɪn/', 0],
    'cranes':        [['Crênz'], 0, '/kreɪnz/', 0],
    'crates':        [['Crêtx'], 0, '/kreɪts/', 0],
    'customers':     [['Cắt', 'tơ', 'mơz'], 0, '/ˈkʌs.tə.mərz/', 0],
    'damage':        [['Đe', 'mịj'], 0, '/ˈdæm.ɪdʒ/', 1],
    'demand':        [['đi', 'Menđ'], 1, '/dɪˈmɑːnd/', 0],
    'departed':      [['đi', 'Pa', 'tịđ'], 1, '/dɪˈpɑːr.tɪd/', 1],
    'depended':      [['đi', 'Pen', 'địđ'], 1, '/dɪˈpɛn.dɪd/', 1],
    'depending':     [['đi', 'Pen', 'đing'], 1, '/dɪˈpɛn.dɪŋ/', 1],
    'drives':        [['Đraivz'], 0, '/draɪvz/', 0],
    'earlier':       [['Ơ', 'li', 'ơ'], 0, '/ˈɜːr.li.ər/', 0],
    'early':         [['Ơ', 'li'], 0, '/ˈɜːr.li/', 0],
    'enabled':       [['i', 'Nây', 'bồđ'], 1, '/ɪˈneɪ.bəld/', 1],
    'endures':       [['in', 'Điuơz'], 1, '/ɪnˈdjʊərz/', 1],
    'engineering':   [['en', 'ji', 'Nia', 'ring'], 2, '/ˌɛn.dʒɪˈnɪə.rɪŋ/', 1],
    'everyone':      [['É', 'vri', 'oăn'], 0, '/ˈɛv.ri.wʌn/', 0],
    'everywhere':    [['É', 'vri', 'ueơ'], 0, '/ˈɛv.ri.wɛər/', 0],
    'expensive':     [['ik', 'Xpen', 'xịv'], 1, '/ɪkˈspɛn.sɪv/', 1],
    'faced':         [['Phêxt'], 0, '/feɪst/', 0],
    'family':        [['Phe', 'mơ', 'li'], 0, '/ˈfæm.ə.li/', 0],
    'fixed':         [['Phíkxt'], 0, '/fɪkst/', 0],
    'founded':       [['Phao', 'địđ'], 0, '/ˈfaʊn.dɪd/', 1],
    'fragile':       [['Phre', 'jaiồ'], 0, '/ˈfrædʒ.aɪl/', 1],
    'global':        [['Glâu', 'bồ'], 0, '/ˈɡloʊ.bəl/', 0],
    'handled':       [['Hen', 'đồđ'], 0, '/ˈhæn.dəld/', 1],
    'history':       [['Hít', 'tơ', 'ri'], 0, '/ˈhɪs.tə.ri/', 0],
    'honour':        [['O', 'nơ'], 0, '/ˈɒn.ər/', 1],
    'honor':         [['O', 'nơ'], 0, '/ˈɒn.ər/', 1],
    'identity':      [['ai', 'Đen', 'ti', 'ti'], 1, '/aɪˈdɛn.tɪ.ti/', 1],
    'independent':   [['in', 'đi', 'Pen', 'đần'], 2, '/ˌɪn.dɪˈpɛn.dənt/', 1],
    'inside':        [['in', 'Xaiđ'], 1, '/ɪnˈsaɪd/', 0],
    'instead':       [['in', 'Xtéđ'], 1, '/ɪnˈstɛd/', 0],
    'intermodal':    [['in', 'tơ', 'Mâu', 'đồ'], 2, '/ˌɪn.tərˈmoʊ.dəl/', 1],
    'irregular':     [['i', 'Ré', 'giu', 'lơ'], 1, '/ɪˈrɛɡ.jʊ.lər/', 1],
    'launched':      [['Lonchđ'], 0, '/lɔːntʃt/', 1],
    'liner':         [['Lai', 'nơ'], 0, '/ˈlaɪ.nər/', 1],
    'listening':     [['Lít', 'xờ', 'ning'], 0, '/ˈlɪs.ə.nɪŋ/', 0],
    'loading':       [['Lâu', 'đing'], 0, '/ˈloʊ.dɪŋ/', 0],
    'logo':          [['Lâu', 'gâu'], 0, '/ˈloʊ.ɡoʊ/', 0],
    'major':         [['Mây', 'jơ'], 0, '/ˈmeɪ.dʒər/', 0],
    'meant':         [['Ment'], 0, '/mɛnt/', 0],
    'memory':        [['Me', 'mơ', 'ri'], 0, '/ˈmɛm.ə.ri/', 0],
    'modern':        [['Mo', 'đần'], 0, '/ˈmɒd.ərn/', 0],
    'motor':         [['Mâu', 'tơ'], 0, '/ˈmoʊ.tər/', 0],
    'network':       [['Nét', 'uớc'], 0, '/ˈnɛt.wɜːrk/', 0],
    'officially':    [['ơ', 'Phi', 'shờ', 'li'], 1, '/əˈfɪʃ.ə.li/', 1],
    'operated':      [['O', 'pơ', 'rây', 'tịđ'], 0, '/ˈɒp.ə.reɪ.tɪd/', 1],
    'origin':        [['O', 'ri', 'jin'], 0, '/ˈɒr.ɪ.dʒɪn/', 1],
    'packed':        [['Pẹkt'], 0, '/pækt/', 0],
    'personal':      [['Pơ', 'xờ', 'nồ'], 0, '/ˈpɜːr.sə.nəl/', 0],
    'piece':         [['Pi-x'], 0, '/piːs/', 0],
    'pistons':       [['Pít', 'tầnz'], 0, '/ˈpɪs.tənz/', 1],
    'placed':        [['Plêxt'], 0, '/pleɪst/', 0],
    'power':         [['Pao', 'ơ'], 0, '/ˈpaʊ.ər/', 0],
    'prayed':        [['Prâyđ'], 0, '/preɪd/', 0],
    'progress':      [['Prâu', 'grés'], 0, '/ˈproʊ.ɡrɛs/', 1],
    'propeller':     [['prơ', 'Pe', 'lơ'], 1, '/prəˈpɛl.ər/', 1],
    'protected':     [['prơ', 'Ték', 'tịđ'], 1, '/prəˈtɛk.tɪd/', 1],
    'protecting':    [['prơ', 'Ték', 'ting'], 1, '/prəˈtɛk.tɪŋ/', 1],
    'qualified':     [['Quo', 'li', 'phaiđ'], 0, '/ˈkwɒl.ɪ.faɪd/', 1],
    'raised':        [['Râyzđ'], 0, '/reɪzd/', 0],
    'raising':       [['Rây', 'zing'], 0, '/ˈreɪ.zɪŋ/', 0],
    'recovered':     [['ri', 'Că', 'vơđ'], 1, '/rɪˈkʌv.ərd/', 1],
    'recovery':      [['ri', 'Că', 'vơ', 'ri'], 1, '/rɪˈkʌv.ə.ri/', 1],
    'regular':       [['Ré', 'giu', 'lơ'], 0, '/ˈrɛɡ.jʊ.lər/', 1],
    'reliably':      [['ri', 'Lai', 'ơ', 'bli'], 1, '/rɪˈlaɪ.ə.bli/', 1],
    'remained':      [['ri', 'Mênđ'], 1, '/rɪˈmeɪnd/', 1],
    'repacking':     [['ri', 'Pẹk', 'king'], 1, '/ˌriːˈpæk.ɪŋ/', 1],
    'revolutionized':[['re', 'vơ', 'Lu', 'shờ', 'naiđ'], 2, '/ˌrɛv.əˈluː.ʃə.naɪzd/', 1],
    'routes':        [['Ru-tx'], 0, '/ruːts/', 1],
    'sacks':         [['Xẹkx'], 0, '/sæks/', 0],
    'sailed':        [['Xâyồđ'], 0, '/seɪld/', 0],
    'sailing':       [['Xây', 'ling'], 0, '/ˈseɪ.lɪŋ/', 0],
    'saving':        [['Xây', 'ving'], 0, '/ˈseɪ.vɪŋ/', 0],
    'scaling':       [['Xkây', 'ling'], 0, '/ˈskeɪ.lɪŋ/', 1],
    'scheduled':     [['Xké', 'chuổđ'], 0, '/ˈskɛdʒ.uːld/', 1],
    'schedules':     [['Xké', 'chuổlz'], 0, '/ˈskɛdʒ.uːlz/', 1],
    'sealed':        [['Xiồđ'], 0, '/siːld/', 1],
    'seriously':     [['Xia', 'ri', 'ớs', 'li'], 0, '/ˈsɪə.ri.əs.li/', 1],
    'service':       [['Xơ', 'vịx'], 0, '/ˈsɜːr.vɪs/', 0],
    'seven-pointed': [['xé', 'vần', 'Poin', 'tịđ'], 2, '/ˌsɛv.ən ˈpɔɪn.tɪd/', 1],
    'shipments':     [['Síp', 'mầnx'], 0, '/ˈʃɪp.mənts/', 1],
    'shipping':      [['Síp', 'ping'], 0, '/ˈʃɪp.ɪŋ/', 0],
    'single':        [['Xing', 'gồ'], 0, '/ˈsɪŋ.ɡəl/', 0],
    'smoothly':      [['Xmút', 'li'], 0, '/ˈsmuːð.li/', 1],
    'solved':        [['Xolvđ'], 0, '/sɒlvd/', 0],
    'standard':      [['Xtẹn', 'đơđ'], 0, '/ˈstæn.dərd/', 0],
    'standardisation': [['xtẹn', 'đơ', 'đai', 'Zây', 'shần'], 3, '/ˌstæn.də.daɪˈzeɪ.ʃən/', 1],
    'standardization': [['xtẹn', 'đơ', 'đai', 'Zây', 'shần'], 3, '/ˌstæn.də.daɪˈzeɪ.ʃən/', 1],
    'standardised':  [['Xtẹn', 'đơ', 'đaiđ'], 0, '/ˈstæn.də.daɪzd/', 1],
    'standardized':  [['Xtẹn', 'đơ', 'đaiđ'], 0, '/ˈstæn.də.daɪzd/', 1],
    'steam':         [['Xtim'], 0, '/stiːm/', 0],
    'steamship':     [['Xtim', 'síp'], 0, '/ˈstiːm.ʃɪp/', 0],
    'steamships':    [['Xtim', 'sípx'], 0, '/ˈstiːm.ʃɪps/', 0],
    'steel':         [['Xtiồ'], 0, '/stiːl/', 0],
    'storm':         [['Xtom'], 0, '/stɔːrm/', 0],
    'straight':      [['Xtrêyt'], 0, '/streɪt/', 0],
    'studied':       [['Xtă', 'điđ'], 0, '/ˈstʌd.id/', 0],
    'supply':        [['xơ', 'Plai'], 1, '/səˈplaɪ/', 0],
    'technology':    [['tek', 'No', 'lơ', 'ji'], 1, '/tɛkˈnɒl.ə.dʒi/', 1],
    'through':       [['Thru'], 0, '/θruː/', 1],
    'timetables':    [['Taim', 'tây', 'bồlz'], 0, '/ˈtaɪm.teɪ.bəlz/', 1],
    'tramp':         [['Trẹmp'], 0, '/træmp/', 1],
    'transport':     [['Trẹn', 'xpoót'], 0, '/ˈtræn.spɔːrt/', 1],
    'transportation':[['trẹn', 'xpo', 'Tây', 'shần'], 2, '/ˌtræn.spɔːrˈteɪ.ʃən/', 1],
    'turning':       [['Tơ', 'ning'], 0, '/ˈtɜːr.nɪŋ/', 0],
    'uniform':       [['Diu', 'ni', 'phom'], 0, '/ˈjuː.nɪ.fɔːrm/', 1],
    'unit':          [['Diu', 'nịt'], 0, '/ˈjuː.nɪt/', 1],
    'vessel':        [['Vé', 'xồ'], 0, '/ˈvɛs.əl/', 1],
    'vessels':       [['Vé', 'xồlz'], 0, '/ˈvɛs.əlz/', 1],
    'voyage':        [['Voi', 'ịj'], 0, '/ˈvɔɪ.ɪdʒ/', 1],
    'voyages':       [['Voi', 'ị', 'jịt'], 0, '/ˈvɔɪ.ɪ.dʒɪz/', 1],
    'wherever':      [['ueơ', 'É', 'vơ'], 1, '/wɛəˈrɛv.ər/', 1],
    'whole':         [['Hâuồ'], 0, '/hoʊl/', 0],
    'without':       [['uýt', 'Đao'], 1, '/wɪˈðaʊt/', 0],
    'wooden':        [['Uút', 'đần'], 0, '/ˈwʊd.ən/', 0],
    'worldwide':     [['Uơlđ', 'uaiđ'], 0, '/ˌwɜːrldˈwaɪd/', 0],

    // --- Common Everyday Words (difficult = 0; shown ONLY in FULL_PRONUNCIATION mode) ---
    'a': [['ơ'], 0, '/ə/', 0], 'age': [['âyj'], 0, '/eɪdʒ/', 0], 'ago': [['ơ', 'Gâu'], 1, '/əˈɡoʊ/', 0],
    'an': [['ần'], 0, '/æn/', 0], 'and': [['èn'], 0, '/ænd/', 0], 'as': [['éz'], 0, '/æz/', 0],
    'at': [['ẹt'], 0, '/æt/', 0], 'both': [['bâuth'], 0, '/boʊθ/', 0], 'box': [['bóks'], 0, '/bɒks/', 0],
    'break': [['brêk'], 0, '/breɪk/', 0], 'broke': [['brâuk'], 0, '/broʊk/', 0], 'but': [['băt'], 0, '/bʌt/', 0],
    'by': [['bai'], 0, '/baɪ/', 0], 'came': [['kêm'], 0, '/keɪm/', 0], 'change': [['chênj'], 0, '/tʃeɪndʒ/', 0],
    'chose': [['châuz'], 0, '/tʃoʊz/', 0], 'come': [['căm'], 0, '/kʌm/', 0], 'could': [['cuđ'], 0, '/kʊd/', 0],
    'cuts': [['cắtx'], 0, '/kʌts/', 0], 'dark': [['đác'], 0, '/dɑːrk/', 0], 'did': [['địđ'], 0, '/dɪd/', 0],
    'easy': [['I', 'zi'], 0, '/ˈiː.zi/', 0], 'every': [['É', 'vri'], 0, '/ˈɛv.ri/', 0], 'fell': [['pheo'], 0, '/fɛl/', 0],
    'first': [['phơxt'], 0, '/fɜːrst/', 0], 'flag': [['phlẹg'], 0, '/flæɡ/', 0], 'for': [['pho'], 0, '/fɔːr/', 0],
    'from': [['phrọm'], 0, '/frɒm/', 0], 'giving': [['Gi', 'ving'], 0, '/ˈɡɪv.ɪŋ/', 0], 'good': [['guđ'], 0, '/ɡʊd/', 0],
    'goods': [['guđz'], 0, '/ɡʊdz/', 0], 'hand': [['henđ'], 0, '/hænd/', 0], 'he': [['hi'], 0, '/hiː/', 0],
    'helped': [['heopt'], 0, '/hɛlpt/', 0], 'her': [['hơ'], 0, '/hɜːr/', 0], 'his': [['hiz'], 0, '/hɪz/', 0],
    'hope': [['hâup'], 0, '/hoʊp/', 0], 'how': [['hao'], 0, '/haʊ/', 0], 'i': [['ai'], 0, '/aɪ/', 0],
    'ill': [['iồ'], 0, '/ɪl/', 0], 'in': [['in'], 0, '/ɪn/', 0], 'into': [['In', 'tu'], 0, '/ˈɪn.tuː/', 0],
    'is': [['iz'], 0, '/ɪz/', 0], 'it': [['ịt'], 0, '/ɪt/', 0], 'its': [['ịtx'], 0, '/ɪts/', 0],
    'later': [['Lây', 'tơ'], 0, '/ˈleɪ.tər/', 0], 'learn': [['lơn'], 0, '/lɜːrn/', 0], 'let': [['lét'], 0, '/lɛt/', 0],
    'lift': [['lípt'], 0, '/lɪft/', 0], 'like': [['laik'], 0, '/laɪk/', 0], 'look': [['lúc'], 0, '/lʊk/', 0],
    'looked': [['lúkt'], 0, '/lʊkt/', 0], 'looks': [['lúkx'], 0, '/lʊks/', 0], 'lost': [['lóst'], 0, '/lɒst/', 0],
    'more': [['mo'], 0, '/mɔːr/', 0], 'morning': [['Mo', 'ning'], 0, '/ˈmɔːr.nɪŋ/', 0], 'move': [['muv'], 0, '/muːv/', 0],
    'moved': [['muvđ'], 0, '/muːvd/', 0], 'moves': [['muvz'], 0, '/muːvz/', 0], 'needs': [['niđz'], 0, '/niːdz/', 0],
    'no': [['nâu'], 0, '/noʊ/', 0], 'of': [['ơv'], 0, '/ɒv/', 0], 'off': [['óp'], 0, '/ɒf/', 0],
    'old': [['âuồđ'], 0, '/oʊld/', 0], 'on': [['on'], 0, '/ɒn/', 0], 'once': [['oănx'], 0, '/wʌns/', 0],
    'one': [['oăn'], 0, '/wʌn/', 0], 'or': [['o'], 0, '/ɔːr/', 0], 'over': [['Âu', 'vơ'], 0, '/ˈoʊ.vər/', 0],
    'p': [['Pi'], 0, '/piː/', 0], 'plan': [['plen'], 0, '/plæn/', 0], 'point': [['poin'], 0, '/pɔɪnt/', 0],
    'port': [['poót'], 0, '/pɔːrt/', 0], 'put': [['put'], 0, '/pʊt/', 0], 'ran': [['ren'], 0, '/ræn/', 0],
    'real': [['riồ'], 0, '/rɪəl/', 0], 'safe': [['xêyph'], 0, '/seɪf/', 0], 'sail': [['xâyồ'], 0, '/seɪl/', 0],
    'same': [['xêm'], 0, '/seɪm/', 0], 'saw': [['xo'], 0, '/sɔː/', 0], 'sea': [['xi'], 0, '/siː/', 0],
    'see': [['xi'], 0, '/siː/', 0], 'share': [['seơ'], 0, '/ʃɛər/', 0], 'shared': [['seơđ'], 0, '/ʃɛərd/', 0],
    'ship': [['síp'], 0, '/ʃɪp/', 0], 'ships': [['sípx'], 0, '/ʃɪps/', 0], 'showing': [['Sâu', 'ing'], 0, '/ˈʃoʊ.ɪŋ/', 0],
    'sky': [['xkai'], 0, '/skaɪ/', 0], 'slow': [['xlâu'], 0, '/sloʊ/', 0], 'so': [['xâu'], 0, '/soʊ/', 0],
    'son': [['xăn'], 0, '/sʌn/', 0], 'stands': [['xtẹnđz'], 0, '/stændz/', 0], 'star': [['xta'], 0, '/stɑːr/', 0],
    "star's": [['xtaz'], 0, '/stɑːrz/', 0], 'stayed': [['xtâyđ'], 0, '/steɪd/', 0], 'still': [['xtiồ'], 0, '/stɪl/', 0],
    'story': [['Xto', 'ri'], 0, '/ˈstɔːr.i/', 0], 'than': [['đen'], 0, '/ðæn/', 0], 'thank': [['thẹnk'], 0, '/θæŋk/', 0],
    'that': [['đẹt'], 0, '/ðæt/', 0], 'the': [['đờ'], 0, '/ðə/', 0], 'their': [['đeơ'], 0, '/ðɛər/', 0],
    'then': [['đen'], 0, '/ðɛn/', 0], 'this': [['đís'], 0, '/ðɪs/', 0], 'time': [['taim'], 0, '/taɪm/', 0],
    'to': [['tu'], 0, '/tuː/', 0], 'today': [['tơ', 'Đây'], 1, '/təˈdeɪ/', 0], 'trade': [['trêyđ'], 0, '/treɪd/', 0],
    'train': [['trên'], 0, '/treɪn/', 0], 'truck': [['trắk'], 0, '/trʌk/', 0], 'up': [['ắp'], 0, '/ʌp/', 0],
    'was': [['uơz'], 0, '/wɒz/', 0], 'we': [['ui'], 0, '/wiː/', 0], 'what': [['uoát'], 0, '/wɒt/', 0],
    'when': [['uen'], 0, '/wɛn/', 0], 'where': [['ueơ'], 0, '/wɛər/', 0], 'which': [['uích'], 0, '/wɪtʃ/', 0],
    'white': [['oai'], 0, '/waɪt/', 0], 'wife': [['oaiph'], 0, '/waɪf/', 0], 'will': [['uiồ'], 0, '/wɪl/', 0],
    'wind': [['uinđ'], 0, '/wɪnd/', 0], 'with': [['uýt'], 0, '/wɪð/', 0], 'world': [['uơlđ'], 0, '/wɜːrld/', 0],
    'yet': [['dét'], 0, '/jɛt/', 0], 'you': [['diu'], 0, '/juː/', 0]
  };

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function normalizeLookupKey(rawToken) {
    return String(rawToken || '')
      .replace(/[’‘]/g, "'")
      .replace(/^[^A-Za-zÀ-ÖØ-öø-ÿ0-9]+|[^A-Za-zÀ-ÖØ-öø-ÿ0-9']+$/g, '')
      .toLowerCase();
  }

  function formatSyllablesHtml(entry) {
    var syls = entry[0] || [];
    var stressIdx = typeof entry[1] === 'number' ? entry[1] : 0;
    return syls.map(function (s, idx) {
      if (idx === stressIdx && syls.length > 1) {
        return '<mark class="pc-rb-stress">' + esc(s.toUpperCase()) + '</mark>';
      }
      if (idx === stressIdx && syls.length === 1 && entry[3]) {
        return '<mark class="pc-rb-stress">' + esc(s) + '</mark>';
      }
      return esc(s.toLowerCase());
    }).join('<span class="pc-rb-dot">·</span>');
  }

  function formatSyllablesPlain(entry) {
    var syls = entry[0] || [];
    var stressIdx = typeof entry[1] === 'number' ? entry[1] : 0;
    return syls.map(function (s, idx) {
      return (idx === stressIdx && syls.length > 1) ? s.toUpperCase() : s;
    }).join('-');
  }

  function CIFPresenterPronunciation(schema) {
    this.schema = schema;
    this.mode = MODES.DIFFICULT_ONLY; // DEFAULT RECOMMENDED: crisp inline ruby beneath difficult words only!
    this.showVi = true;
    this.customEntries = Object.create(null);
    this._mergeSchemaLexicon();
  }

  CIFPresenterPronunciation.prototype._mergeSchemaLexicon = function () {
    var meta = (this.schema && typeof this.schema.getMeta === 'function') ? this.schema.getMeta() : {};
    var lex = Array.isArray(meta.lexicon) ? meta.lexicon : [];
    for (var i = 0; i < lex.length; i++) {
      var item = lex[i];
      if (!item || !item.word) continue;
      var k = normalizeLookupKey(item.word);
      if (k && !DICT[k]) {
        var parts = String(item.pron || item.word).split(/[-\s·]+/).filter(Boolean);
        this.customEntries[k] = [parts.length ? parts : [item.pron || item.word], 0, item.ipa || '', 1, item.danishNote || ''];
      }
    }
  };

  CIFPresenterPronunciation.prototype.setMode = function (mode) {
    var m = String(mode || '').toUpperCase();
    if (MODES[m]) this.mode = MODES[m];
    return this.mode;
  };

  CIFPresenterPronunciation.prototype.setShowVi = function (on) {
    this.showVi = Boolean(on);
    return this.showVi;
  };

  CIFPresenterPronunciation.prototype.lookupWord = function (rawWord) {
    var k = normalizeLookupKey(rawWord);
    if (!k) return null;
    var entry = DICT[k] || this.customEntries[k] || null;
    if (!entry) return null;
    return {
      key: k,
      syllables: entry[0],
      stressIndex: entry[1],
      ipa: entry[2] || '',
      difficult: Boolean(entry[3]),
      danishNote: entry[4] || '',
      viApproxPlain: formatSyllablesPlain(entry),
      viApproxHtml: formatSyllablesHtml(entry)
    };
  };

  CIFPresenterPronunciation.prototype.getDisclosure = function () {
    return 'Phiên âm tiếng Việt chỉ là mẹo đọc gần đúng giúp tự tin khi thuyết trình trên lớp — KHÔNG thay thế hoàn toàn chuẩn IPA hay phát âm bản ngữ tiếng Anh / tiếng Đan Mạch.';
  };

  /**
   * Renders an English sentence (which may contain **emphasis** markers) with
   * inline word-aligned ruby placed directly beneath words according to active mode!
   */
  CIFPresenterPronunciation.prototype.renderInlineSentenceHtml = function (enText, opts) {
    var options = opts || {};
    var mode = options.mode || this.mode;
    var raw = String(enText || '');
    if (!raw) return '';

    // Parse **emphasis** spans first (folding immediately trailing punctuation like **1928**, inside so ruby stays tight!)
    var segs = [];
    var reEm = /\*\*([^*]+)\*\*([.,;:!?—]?)/g;
    var last = 0, m;
    while ((m = reEm.exec(raw)) !== null) {
      if (m.index > last) segs.push({ text: raw.slice(last, m.index), emph: false });
      segs.push({ text: m[1] + (m[2] || ''), emph: true });
      last = m.index + m[0].length;
    }
    if (last < raw.length) segs.push({ text: raw.slice(last), emph: false });

    var self = this;
    var htmlParts = [];

    for (var s = 0; s < segs.length; s++) {
      var seg = segs[s];
      // Tokenize keeping trailing punctuation attached cleanly to its word (e.g. "1928," stays tight!)
      var tokens = seg.text.match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:[-'’][A-Za-zÀ-ÖØ-öø-ÿ0-9]+)*[.,;:!?—]?|\s+|[^\sA-Za-zÀ-ÖØ-öø-ÿ0-9]+/g) || [];
      for (var t = 0; t < tokens.length; t++) {
        var tok = tokens[t];
        if (/^\s+$/.test(tok)) {
          htmlParts.push(' ');
          continue;
        }
        // Special A.P. abbreviation handling
        var info = self.lookupWord(tok);
        if (!info || mode === MODES.ENGLISH_ONLY) {
          htmlParts.push(seg.emph ? ('<span class="pc-w-emph">' + esc(tok) + '</span>') : esc(tok));
          continue;
        }

        var showRuby = false;
        var rubyHtml = '';
        if (mode === MODES.DIFFICULT_ONLY) {
          if (info.difficult) {
            showRuby = true;
            rubyHtml = info.viApproxHtml;
          }
        } else if (mode === MODES.FULL_PRONUNCIATION) {
          showRuby = true;
          rubyHtml = info.viApproxHtml;
        } else if (mode === MODES.IPA_MODE) {
          if (info.difficult && info.ipa) {
            showRuby = true;
            rubyHtml = '<span class="pc-rb-ipa">' + esc(info.ipa) + '</span>';
          }
        }

        if (!showRuby) {
          htmlParts.push(seg.emph ? ('<span class="pc-w-emph">' + esc(tok) + '</span>') : esc(tok));
        } else {
          var cls = 'pc-w' + (info.difficult ? ' is-hard' : '') + (seg.emph ? ' is-emph' : '') + (info.danishNote ? ' is-danish' : '');
          var titleAttr = info.danishNote
            ? (' title="' + esc(info.ipa + ' — ' + info.danishNote) + '"')
            : (info.ipa ? (' title="' + esc(info.ipa) + '"') : '');
          htmlParts.push(
            '<span class="' + cls + '" data-word="' + esc(info.key) + '"' + titleAttr + '>' +
              '<span class="pc-w-en">' + esc(tok) + '</span>' +
              '<span class="pc-w-rb">' + rubyHtml + '</span>' +
            '</span>'
          );
        }
      }
    }

    return htmlParts.join('');
  };

  CIFPresenterPronunciation.prototype.getDifficultEntriesForSentence = function (enText) {
    var clean = String(enText || '').replace(/\*\*/g, '');
    var tokens = clean.match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:[-'’][A-Za-zÀ-ÖØ-öø-ÿ0-9]+)*/g) || [];
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var info = this.lookupWord(tokens[i]);
      if (info && info.difficult && !seen[info.key]) {
        seen[info.key] = true;
        out.push(Object.assign({ displayWord: tokens[i] }, info));
      }
    }
    return out;
  };

  CIFPresenterPronunciation.prototype.getFullLexicon = function () {
    var meta = (this.schema && typeof this.schema.getMeta === 'function') ? this.schema.getMeta() : {};
    var curated = Array.isArray(meta.lexicon) ? meta.lexicon.slice() : [];
    var seen = Object.create(null);
    curated.forEach(function (x) { seen[normalizeLookupKey(x.word)] = true; });
    Object.keys(DICT).forEach(function (k) {
      var entry = DICT[k];
      if (!entry[3] || seen[k] || /^\d+$/.test(k)) return;
      seen[k] = true;
      curated.push({
        word: k.charAt(0).toUpperCase() + k.slice(1),
        ipa: entry[2],
        pron: formatSyllablesPlain(entry),
        isDanishApprox: Boolean(entry[4]),
        danishNote: entry[4] || '',
        meaningVi: ''
      });
    });
    return curated;
  };

  CIFPresenterPronunciation.prototype.getDictionaryCoverage = function (texts) {
    var total = 0, covered = 0, difficult = 0, missing = [];
    var seen = Object.create(null);
    (texts || []).forEach(function (txt) {
      var toks = String(txt || '').replace(/\*\*/g, '').match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:[-'’][A-Za-zÀ-ÖØ-öø-ÿ0-9]+)*/g) || [];
      toks.forEach(function (t) {
        var k = normalizeLookupKey(t);
        if (!k || seen[k]) return;
        seen[k] = true;
        total += 1;
        var entry = DICT[k];
        if (entry) {
          covered += 1;
          if (entry[3]) difficult += 1;
        } else {
          missing.push(k);
        }
      });
    });
    return { totalUnique: total, covered: covered, difficultCount: difficult, missing: missing };
  };

  CIFPresenterPronunciation.MODES = MODES;
  CIFPresenterPronunciation.DICT = DICT;
  global.CIFPresenterPronunciation = CIFPresenterPronunciation;
})(typeof window !== 'undefined' ? window : globalThis);
