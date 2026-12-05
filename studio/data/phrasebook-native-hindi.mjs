/* ==========================================================================
   Native Hindi phrasebook metadata
   Keyed by the shared phrase id. The Hindi text, romanisation and short note
   already live in the British phrasebook's equivalents; this module adds the
   native example, its English translation, two Hindi synonyms and any
   register override needed for the Hindi phrasebook view.
   ========================================================================== */

export const HINDI_NATIVE = {
  'jolly-good': {
    example: 'खाना बहुत बढ़िया था।',
    exampleEn: 'The food was very good.',
    synonyms: ['शानदार', 'लाजवाब'],
  },
  'brilliant': {
    example: 'तुम्हारा आइडिया शानदार है।',
    exampleEn: 'Your idea is brilliant.',
    synonyms: ['बढ़िया', 'ज़बरदस्त'],
  },
  'smashing': {
    example: 'उनकी नई फ़िल्म लाजवाब है।',
    exampleEn: 'Her new film is smashing.',
    synonyms: ['शानदार', 'कमाल'],
  },
  'cheers': {
    example: 'शुक्रिया, मदद के लिए!',
    exampleEn: 'Cheers for the help!',
    synonyms: ['धन्यवाद', 'थैंक्स'],
  },
  'ta': {
    example: 'यह लो, तुम्हारी किताब। शुक्रिया!',
    exampleEn: 'Here is your book. Ta!',
    synonyms: ['शुक्रिया', 'धन्यवाद'],
  },
  'fair-enough': {
    example: 'ठीक है, मैं समझ गया।',
    exampleEn: 'Fair enough, I understand.',
    synonyms: ['समझ गया', 'कोई बात नहीं'],
  },
  'chuffed': {
    example: 'मैं अपने नतीजे से गदगद हूँ।',
    exampleEn: 'I am chuffed with my result.',
    synonyms: ['खुश', 'प्रसन्न'],
  },
  'gutted': {
    example: 'मैच हारकर मैं बहुत निराश हूँ।',
    exampleEn: 'I am gutted after losing the match.',
    synonyms: ['निराश', 'दुखी'],
  },
  'knackered': {
    example: 'आज काम के बाद मैं चूर हूँ।',
    exampleEn: 'I am knackered after work today.',
    synonyms: ['थका', 'हारा'],
  },
  'peckish': {
    example: 'मुझे थोड़ी भूख लगी है।',
    exampleEn: 'I am a little peckish.',
    synonyms: ['भूखा', 'हल्की भूख'],
    register: 'Neutral · descriptive',
  },
  'under-the-weather': {
    example: 'आज मेरी तबीयत ठीक नहीं है।',
    exampleEn: 'I am a bit under the weather today.',
    synonyms: ['अस्वस्थ', 'बीमार'],
    register: 'Polite · neutral',
  },
  'over-the-moon': {
    example: 'नौकरी मिलने पर मैं बहुत खुश हूँ।',
    exampleEn: 'I am over the moon about getting the job.',
    synonyms: ['बहुत खुश', 'प्रसन्न'],
  },
  'full-of-beans': {
    example: 'सुबह से बच्चे फुर्तीले हैं।',
    exampleEn: 'The children have been full of beans since morning.',
    synonyms: ['ऊर्जावान', 'चुस्त'],
  },
  'dodgy': {
    example: 'वह दुकान थोड़ी संदिग्ध लगी।',
    exampleEn: 'That shop seemed a bit dodgy.',
    synonyms: ['संदिग्ध', 'अविश्वसनीय'],
    register: 'Neutral · descriptive',
  },
  'naff': {
    example: 'यह पुराना डिज़ाइन बहुत घटिया लगता है।',
    exampleEn: 'This old design looks very naff.',
    synonyms: ['घटिया', 'बेकार'],
  },
  'cheeky': {
    example: 'वह बच्चा बहुत शरारती है।',
    exampleEn: 'That child is very cheeky.',
    synonyms: ['शरारती', 'नटखट'],
  },
  'on-the-ball': {
    example: 'कर्मचारी बहुत होशियार हैं।',
    exampleEn: 'The staff are very on the ball.',
    synonyms: ['होशियार', 'चुस्त'],
  },
  'sorted': {
    example: 'टिकटों का इंतज़ाम हो गया है।',
    exampleEn: 'The tickets are sorted.',
    synonyms: ['तय', 'व्यवस्थित'],
  },
  'cuppa': {
    example: 'चलो, एक कप चाय पिएँ।',
    exampleEn: 'Let’s have a cuppa.',
    synonyms: ['चाय', 'कप चाय'],
  },
  'quid': {
    example: 'इसकी कीमत बीस पाउंड थी।',
    exampleEn: 'It cost twenty quid.',
    synonyms: ['पाउंड', 'स्टर्लिंग'],
    register: 'Neutral · money',
  },
  'loo': {
    example: 'टॉयलेट कहाँ है?',
    exampleEn: 'Where is the loo?',
    synonyms: ['शौचालय', 'बाथरूम'],
    register: 'Neutral · polite',
  },
  'piece-of-cake': {
    example: 'यह परीक्षा बाएं हाथ का खेल थी।',
    exampleEn: 'The test was a piece of cake.',
    synonyms: ['आसान', 'सरल'],
    literal: 'Literally “a game for the left hand” — something very easy.',
  },
  'cost-a-bomb': {
    example: 'यह होटल बहुत महंगा था।',
    exampleEn: 'That hotel cost a bomb.',
    synonyms: ['बहुत महंगा', 'कीमती'],
    register: 'Neutral · descriptive',
  },
  'bobs-your-uncle': {
    example: 'इसे ओवन में रखो — बस, हो गया।',
    exampleEn: 'Put it in the oven — and Bob’s your uncle.',
    synonyms: ['हो गया', 'बस'],
  },
  'not-my-cup-of-tea': {
    example: 'ओपेरा मेरी पसंद नहीं है।',
    exampleEn: 'Opera is not my cup of tea.',
    synonyms: ['पसंद नहीं', 'मेरा स्वाद नहीं'],
    register: 'Neutral · polite',
  },
  'throw-a-spanner-in-the-works': {
    example: 'बारिश ने हमारी योजना में पानी फेर दिया।',
    exampleEn: 'The rain threw a spanner in the works.',
    synonyms: ['योजना बिगाड़ना', 'रुकावट डालना'],
    literal: 'Literally “to turn the water” — to spoil a plan.',
  },
  'take-the-mickey': {
    example: 'वे हमेशा उसका मजाक उड़ाते हैं।',
    exampleEn: 'They are always taking the mickey out of him.',
    synonyms: ['मजाक उड़ाना', 'चिढ़ाना'],
  },
  'fancy': {
    example: 'मेरा चाय पीने का मन कर रहा है।',
    exampleEn: 'I fancy a cup of tea.',
    synonyms: ['चाहना', 'मन करना'],
    register: 'Neutral · common',
  },
  'chin-up': {
    example: 'हिम्मत रखो, सब ठीक हो जाएगा।',
    exampleEn: 'Chin up, everything will be fine.',
    synonyms: ['हिम्मत रखो', 'साहस रखो'],
    register: 'Informal · encouraging',
  },
  'raining-cats-and-dogs': {
    example: 'बाहर मूसलाधार बारिश हो रही है।',
    exampleEn: 'It is raining cats and dogs outside.',
    synonyms: ['मूसलाधार बारिश', 'जोर की बारिश'],
    register: 'Neutral · descriptive',
  },
  'mate': {
    example: 'अरे यार, क्या हो रहा है?',
    exampleEn: 'Hey mate, what is happening?',
    synonyms: ['दोस्त', 'भाई'],
  },
  'brolly': {
    example: 'छाता ले जाओ, बारिश होने वाली है।',
    exampleEn: 'Take your brolly, it is going to rain.',
    synonyms: ['छाता', 'छतरी'],
    register: 'Neutral · common',
  },
};
