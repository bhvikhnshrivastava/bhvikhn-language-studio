/* ==========================================================================
   Urdu phrasebook
   Natural Urdu equivalents for the 32 British concepts. The British
   phrasebook stays the concept source; this module makes Urdu a phrasebook
   in its own right.
   ========================================================================== */

const E = (text, roman, note) => ({ text, roman, note });

export const URDU_PHRASE_EQUIVALENTS = {
  'jolly-good': E('بہت خوب', 'bahut khoob', 'Warm, slightly emphatic approval; very common.'),
  brilliant: E('شاندار', 'shaandaar', 'Strong praise for something excellent or very clever.'),
  smashing: E('زبردست', 'zabardast', 'Enthusiastic approval; a little old-fashioned but warm.'),
  cheers: E('شکریہ / خوش رہیں', 'shukriya / khush rahein', 'Thanks in everyday use; اللہ حافظ (Allah hafiz) is the goodbye, and چیرز is said as a toast.'),
  ta: E('شکریہ', 'shukriya', 'The ordinary word for thanks; a light tone makes it casual.'),
  'fair-enough': E('ٹھیک ہے', 'theek hai', 'That is reasonable; I accept it. Very common.'),
  chuffed: E('بہت خوش', 'bahut khush', 'Very pleased; a warm, informal tone.'),
  gutted: E('بہت مایوس', 'bahut mayoos', 'Very disappointed or upset.'),
  knackered: E('بے حد تھکا ہوا', 'be-had thaka hua', 'Exhausted; also used for something worn out.'),
  peckish: E('ہلکی بھوک', 'hulki bhookh', 'A little hungry, ready for a snack.'),
  'under-the-weather': E('طبیعت ناساز', 'tabiyat na-saaz', 'Slightly unwell; milder than properly ill.'),
  'over-the-moon': E('بے حد خوش', 'be-had khush', 'Delighted; literally “limitlessly happy”.'),
  'full-of-beans': E('جوش سے بھرا', 'josh se bhara', 'Full of energy and high spirits.'),
  dodgy: E('مشکوک', 'mashkook', 'Suspicious, unreliable or unsafe.'),
  naff: E('بے ذوق', 'be-zauq', 'Tasteless, uncool or slightly ridiculous.'),
  cheeky: E('شرارتی', 'sharaarti', 'Playfully bold or slightly rude, in an endearing way.'),
  'on-the-ball': E('ہوشیار', 'hoshyaar', 'Alert, quick to understand and well organised.'),
  sorted: E('ٹھیک ہو گیا', 'theek ho gaya', 'Arranged or fixed; the problem is taken care of.'),
  cuppa: E('ایک کپ چائے', 'ek cup chai', 'A cup of tea; چائے is the everyday word.'),
  quid: E('پاؤنڈ', 'pound', 'A pound sterling; the plural stays پاؤنڈ. Pakistani rupees are روپے (rupees).'),
  loo: E('غسل خانہ', 'ghusl-khaana', 'Toilet; باتھ روم (bathroom) is also common.'),
  'piece-of-cake': E('بہت آسان', 'bahut aasaan', 'Very easy; literally “very easy”.'),
  'cost-a-bomb': E('بہت مہنگا ہونا', 'bahut mehnga hona', 'To be very expensive.'),
  'bobs-your-uncle': E('بس کام ہو گیا', 'bas kaam ho gaya', 'And there you go; done. Literally “the work is simply done”.'),
  'not-my-cup-of-tea': E('میری پسند نہیں', 'meri pasand nahin', 'Not to my taste.'),
  'throw-a-spanner-in-the-works': E('کام میں رکاوٹ ڈالنا', 'kaam mein rukaawat daalna', 'To disrupt a plan.'),
  'take-the-mickey': E('مذاق اڑانا', 'mazaak udaana', 'To tease or make fun of someone.'),
  fancy: E('چاہنا', 'chaahna', 'To want or feel like; also دل چاہنا (dil chaahna).'),
  'chin-up': E('ہمت نہ ہاریں', 'himmat na haaren', 'Cheer up; keep going.'),
  'raining-cats-and-dogs': E('موسلادھار بارش', 'mooslaadhaar baarish', 'Raining very heavily; a common Urdu idiom.'),
  mate: E('دوست', 'dost', 'Friend, or a friendly way to address someone; یار (yaar) is more casual.'),
  brolly: E('چھتری', 'chhatri', 'Umbrella.'),
};
