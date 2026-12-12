import type { ConversationPrompt, EpisodeId, GrammarPoint } from './types';

function toSec(t: string): number {
  const [m, s] = t.split(':').map(Number);
  return (m || 0) * 60 + (s || 0);
}

// ---------- ESPAÑOL ARGENTINO (VOSEO) ----------
export interface VoseoPair {
  tu: string;
  vos: string;
  hy: string;
  type: 'Presente' | 'Imperativo';
  dialogueEs: string;
  dialogueHy: string;
  episodeId: EpisodeId;
  time: string;
}

export const VOSEO_EXPLANATION = {
  titleEs: 'El voseo argentino: ¿tú o vos?',
  titleHy: 'Արգենտինական «voseo». «tú» թե՞ «vos»։',
  introEs:
    'En Argentina (y en toda la serie Muñeca Brava) casi nunca se usa «tú». En su lugar se usa «vos», que cambia la acentuación del verbo en presente de indicativo y en imperativo afirmativo.',
  introHy:
    'Արգենտինայում (և ամբողջ «Muñeca Brava» սերիալում) գրեթե չեն օգտագործում «tú»։ Դրա փոխարեն օգտագործվում է «vos», որը փոխում է բայի շեշտադրումը ներկա ժամանակում և հրամայական եղանակում։',
  presentRuleEs:
    'Presente de indicativo: quita la -r del infinitivo y agrega -ás (-ar), -és (-er), -ís (-ir). ¡Nunca hay cambio de raíz (tener → tenés, poder → podés, querer → querés)!',
  presentRuleHy:
    'Ներկա ժամանակ (Presente). հանում ենք անորոշի -r վերջավորությունը և ավելացնում -ás (-ar), -és (-er), -ís (-ir)։ Արմատի ձայնավորը երբեք չի փոխվում (tener → tenés, poder → podés, querer → querés)։',
  imperativeRuleEs:
    'Imperativo afirmativo: quita la -r del infinitivo y coloca tilde en la última vocal: hablar → hablá, venir → vení, decir → decí, mirar → mirá, escuchar → escuchá. Con pronombre: decime, mirame, escuchame.',
  imperativeRuleHy:
    'Հրամայական եղանակ (Imperativo). հանում ենք անորոշի -r-ն և շեշտը դնում վերջին ձայնավորի վրա՝ hablar → hablá, venir → vení, decir → decí, mirar → mirá, escuchar → escuchá։ Դերանունով՝ decime, mirame, escuchame։',
};

export const VOSEO_PAIRS: VoseoPair[] = [
  {
    tu: 'Tú tienes',
    vos: 'Vos tenés',
    hy: 'Դու ունես',
    type: 'Presente',
    dialogueEs: 'No tenés la culpa, ¿entendés?',
    dialogueHy: 'Դու մեղավոր չես, հասկանո՞ւմ ես։',
    episodeId: 26,
    time: '34:13',
  },
  {
    tu: 'Tú eres',
    vos: 'Vos sos',
    hy: 'Դու ես',
    type: 'Presente',
    dialogueEs: 'Para mí, vos sos como sos.',
    dialogueHy: 'Ինձ համար դու այնպիսին ես, ինչպիսին կաս։',
    episodeId: 28,
    time: '17:40',
  },
  {
    tu: 'Tú puedes',
    vos: 'Vos podés',
    hy: 'Դու կարող ես',
    type: 'Presente',
    dialogueEs: '¿Podés cambiar esa cara?',
    dialogueHy: 'Կարո՞ղ ես դեմքիդ այդ արտահայտությունը փոխել։',
    episodeId: 27,
    time: '20:23',
  },
  {
    tu: 'Tú quieres',
    vos: 'Vos querés',
    hy: 'Դու ուզում ես',
    type: 'Presente',
    dialogueEs: '¿Qué querés que le diga a la gente?',
    dialogueHy: 'Ի՞նչ ես ուզում ասեմ մարդկանց։',
    episodeId: 28,
    time: '31:59',
  },
  {
    tu: 'Tú sabes',
    vos: 'Vos sabés',
    hy: 'Դու գիտես',
    type: 'Presente',
    dialogueEs: 'Vos lo sabés muy bien.',
    dialogueHy: 'Դու դա շատ լավ գիտես։',
    episodeId: 26,
    time: '35:53',
  },
  {
    tu: 'Tú dices',
    vos: 'Vos decís',
    hy: 'Դու ասում ես',
    type: 'Presente',
    dialogueEs: '¿Qué decís, mamá?',
    dialogueHy: 'Ի՞նչ ես ասում, մայրիկ։',
    episodeId: 26,
    time: '33:05',
  },
  {
    tu: 'Ven',
    vos: 'Vení',
    hy: 'Արի՛',
    type: 'Imperativo',
    dialogueEs: 'Vos no te vas a ningún lado, vení para acá.',
    dialogueHy: 'Դու ոչ մի տեղ չես գնում, արի այստեղ։',
    episodeId: 28,
    time: '20:22',
  },
  {
    tu: 'Dime',
    vos: 'Decime',
    hy: 'Ասա՛ ինձ',
    type: 'Imperativo',
    dialogueEs: 'Decime por qué la echaste, mamá.',
    dialogueHy: 'Ասա ինձ՝ ինչո՞ւ վռնդեցիր նրան, մայրիկ։',
    episodeId: 28,
    time: '20:28',
  },
  {
    tu: 'Mira',
    vos: 'Mirá',
    hy: 'Նայի՛ր',
    type: 'Imperativo',
    dialogueEs: 'Mirá, yo nunca hice nada en la vida por mí misma.',
    dialogueHy: 'Նայիր, ես կյանքում երբեք ոչինչ ինքս ինձ համար չեմ արել։',
    episodeId: 26,
    time: '35:44',
  },
  {
    tu: 'Escucha',
    vos: 'Escuchá',
    hy: 'Լսի՛ր',
    type: 'Imperativo',
    dialogueEs: 'No, escuchá una cosa, Ivo.',
    dialogueHy: 'Ոչ, լսիր մի բան, Իվո։',
    episodeId: 26,
    time: '34:05',
  },
];

export const ARGENTINE_EXPRESSIONS = [
  {
    es: 'Che',
    hy: 'Չե՛ / լսիր (արգենտինական դիմելաձև)',
    noteEs: 'Interjección típica de Argentina para llamar la atención o expresar emoción.',
    noteHy: 'Արգենտինայում ամենատարածված բացականչությունը՝ ուշադրություն գրավելու համար։',
    exampleEs: 'Uf, che, al final todo el mundo se enoja conmigo.',
    exampleHy: 'Ուֆ, չե՛, վերջում բոլորն ինձ վրա են բարկանում։',
  },
  {
    es: 'No te banco',
    hy: 'Քեզ չեմ հանդուրժում',
    noteEs: '«Bancar» significa soportar, aguantar o apoyar a alguien.',
    noteHy: '«Bancar» բայը նշանակում է դիմանալ, հանդուրժել կամ աջակցել։',
    exampleEs: 'Papá no se banca que vos me hayas dado el poder a mí.',
    exampleHy: 'Հայրիկը չի հանդուրժում, որ դու լիազորությունն ինձ տվեցիր։',
  },
  {
    es: 'Bailanta / Boliche',
    hy: 'Պարահրապարակ / ակումբ',
    noteEs: 'Lugares típicos de salida nocturna y música popular en Buenos Aires.',
    noteHy: 'Բուենոս Այրեսի երեկոյան պարահրապարակներ ու ակումբներ։',
    exampleEs: 'Podíamos ir a un bolichito, no a una bailanta.',
    exampleHy: 'Կարող էինք մի լավ ակումբ գնալ, ոչ թե պարահրապարակ։',
  },
  {
    es: 'Lorca (vesre de calor)',
    hy: 'Շոգ («calor» բառը՝ շրջված վանկերով)',
    noteEs: 'El «vesre» consiste en invertir las sílabas de una palabra: calor → lorca, café → feca.',
    noteHy: '«Վեսրեն» արգենտինական խաղ է, երբ բառի վանկերը շրջում են՝ calor → lorca։',
    exampleEs: 'Ah, si tiene "lorca", le abro la ventana.',
    exampleHy: 'Ահ, եթե շոգ է, պատուհանը բացեմ Ձեզ համար։',
  },
  {
    es: 'Pibe / Guita / Macana',
    hy: 'Տղա / Փող / Սխալ (չարաճճիություն)',
    noteEs: 'Tres palabras esenciales del lunfardo cotidiano de Buenos Aires.',
    noteHy: 'Բուենոս Այրեսի ամենօրյա խոսակցական երեք կարևոր բառ։',
    exampleEs: 'No deje que ese pibe lo odie.',
    exampleHy: 'Մի՛ թողեք, որ այդ երեխան Ձեզ ատի։',
  },
  {
    es: 'Re- (re contenta, reculpable)',
    hy: 'Շատ / չափազանց (ուժեղացնող նախածանց)',
    noteEs: 'En Argentina se usa «re» antes de adjetivos o adverbios en lugar de «muy».',
    noteHy: 'Արգենտիներենում «muy»-ի փոխարեն հաճախ օգտագործում են «re»։',
    exampleEs: 'Tenés que estar re contenta vos, porque Ivo te defendió.',
    exampleHy: 'Դու պետք է շատ ուրախ լինես, որովհետև Իվոն քեզ պաշտպանեց։',
  },
];

// ---------- GRAMÁTICA DEL EPISODIO (10 topics per episode = 30 total) ----------
type RawGrammar = [
  string, // topic
  string, // topicHy
  string, // exampleEs
  string, // exampleHy
  string, // highlight
  string, // explanationEs
  string, // explanationHy
  string  // time
];

function mapGrammar(episodeId: EpisodeId, raw: RawGrammar[]): GrammarPoint[] {
  return raw.map((r, i) => ({
    id: `g${episodeId}_${i + 1}`,
    episodeId,
    topic: r[0],
    topicHy: r[1],
    exampleEs: r[2],
    exampleHy: r[3],
    highlight: r[4],
    explanationEs: r[5],
    explanationHy: r[6],
    time: r[7],
    seconds: toSec(r[7]),
  }));
}

const GRAMMAR_26: RawGrammar[] = [
  [
    'Presente de indicativo',
    'Սահմանական եղանակի ներկա',
    'Necesito hablar con vos.',
    'Ես պետք է քեզ հետ խոսեմ։',
    'Necesito',
    'Expresa necesidades, hechos actuales y verdades del momento presente.',
    'Արտահայտում է ներկա կարիք, վիճակ կամ փաստ (necesitar → necesito)։',
    '06:27',
  ],
  [
    'Pretérito indefinido',
    'Անցյալ կատարյալ (պարզ)',
    'Me casé con Federico porque papá me obligó.',
    'Ամուսնացա Ֆեդերիկոյի հետ, որովհետև հայրիկը ստիպեց ինձ։',
    'me casé / obligó',
    'Describe acciones terminadas y puntuales en el pasado.',
    'Ցույց է տալիս անցյալում ավարտված կոնկրետ գործողություններ։',
    '35:50',
  ],
  [
    'Pretérito imperfecto',
    'Անցյալ անկատար',
    'Como usted sabe, su madre vivía encerrada acá hace 18 años.',
    'Ինչպես Դուք գիտեք, Ձեր մայրը 18 տարի փակված ապրում էր այստեղ։',
    'vivía',
    'Describe estados continuos, hábitos o contextos en el pasado.',
    'Նկարագրում է անցյալում տևական վիճակ կամ սովորություն։',
    '07:57',
  ],
  [
    'Pretérito pluscuamperfecto',
    'Անցյալ վաղակատար (և պայմանական)',
    'Si lo hubiera sabido desde el principio, con el tiempo lo hubiera superado.',
    'Եթե սկզբից իմացած լինեի, ժամանակի ընթացքում կհաղթահարեի։',
    'hubiera sabido / hubiera superado',
    'Combina haber + participio para hechos anteriores o hipótesis irreales del pasado.',
    'Կազմվում է haber + դերբայով՝ անցյալում չիրականացած պայման արտահայտելու համար։',
    '32:54',
  ],
  [
    'Futuro simple',
    'Ապառնի պարզ',
    '¿Y vos pensás que no me volverá loca el dolor de saber que no existe?',
    'Իսկ դու կարծո՞ւմ ես՝ ինձ չի խելագարեցնի այն ցավը, որ նա գոյություն չունի։',
    'volverá',
    'Expresa consecuencias futuras o predicciones sobre lo que pasará.',
    'Արտահայտում է ապագայում սպասվող գործողություն կամ հետևանք։',
    '32:47',
  ],
  [
    'Condicional',
    'Պայմանական եղանակ',
    'Yo no sé en qué nos escudaríamos si no existiera la fatalidad.',
    'Չգիտեմ՝ ինչի հետևում կթաքնվեինք, եթե դժբախտ պատահարը չլիներ։',
    'nos escudaríamos',
    'Plantea situaciones hipotéticas o imaginarias.',
    'Օգտագործվում է ենթադրական իրավիճակներ («կթաքնվեինք») արտահայտելու համար։',
    '21:49',
  ],
  [
    'Subjuntivo',
    'Ստորադասական եղանակ',
    'Pero tampoco voy a permitir que me humilles.',
    'Բայց նաև թույլ չեմ տա, որ ինձ նվաստացնես։',
    'me humilles',
    'Se usa después de verbos de voluntad, permiso o negación (permitir que + subjuntivo).',
    'Օգտագործվում է կամք, արգելք կամ ցանկություն արտահայտող բայերից հետո (permitir que)։',
    '06:01',
  ],
  [
    'Imperativo',
    'Հրամայական եղանակ',
    'No te atrevas a decírsela.',
    'Չհամարձակվես նրան ասել։',
    'No te atrevas',
    'Da órdenes o prohibiciones directas. En negativo usa formas de subjuntivo.',
    'Արտահայտում է հրաման կամ արգելք։ Ժխտական ձևը կազմվում է subjuntivo-ով։',
    '14:10',
  ],
  [
    'Pronombres personales',
    'Անձնական դերանուններ',
    'Si usted me permite decirlo, la verdad le va a hacer mucho mejor.',
    'Եթե թույլ տաք ասել, ճշմարտությունը նրա համար շատ ավելի լավ կլինի։',
    'usted / me / lo / le',
    'Combina trato formal (usted) con pronombres de objeto directo (lo) e indirecto (me, le).',
    'Ցույց է տալիս հարգալից «usted»-ը և ուղիղ ու անուղղակի խնդրի դերանունները։',
    '13:55',
  ],
  [
    'Perífrasis verbales',
    'Բայական բարդ կառուցվածքներ',
    'Me estuviste engañando durante años.',
    'Դու ինձ տարիներ շարունակ խաբել ես։',
    'estuviste engañando',
    'Estar + gerundio enfatiza la duración prolongada de una acción en el pasado.',
    'Estar + gerundio կառուցվածքն ընդգծում է անցյալում երկար շարունակված գործողությունը։',
    '32:19',
  ],
];

const GRAMMAR_27: RawGrammar[] = [
  [
    'Presente de indicativo',
    'Սահմանական եղանակի ներկա',
    'Acepto la invitación. Quiero sentirme viva.',
    'Ես ընդունում եմ հրավերը։ Ես ուզում եմ ինձ կենդանի զգալ։',
    'Acepto / Quiero',
    'Expresa decisiones firmes y deseos actuales del hablante.',
    'Արտահայտում է ներկա որոշում և ցանկություն։',
    '09:23',
  ],
  [
    'Pretérito indefinido',
    'Անցյալ կատարյալ (պարզ)',
    'No disparaste el arma pero le pusiste la bala.',
    'Զենքից չկրակեցիր, բայց փամփուշտը դու դրեցիր։',
    'disparaste / pusiste',
    'Narra hechos concretos concluidos; «poner» es irregular (pusiste).',
    'Ավարտված անցյալ գործողություններ. «poner» բայը անկանոն է (pusiste)։',
    '20:34',
  ],
  [
    'Pretérito imperfecto',
    'Անցյալ անկատար',
    'No conocía esa veta religiosa tuya.',
    'Քո այդ կրոնական կողմը չգիտեի։',
    'conocía',
    'Describe conocimiento o estado sostenido en el pasado.',
    'Ցույց է տալիս անցյալում տևական վիճակ կամ չիմացություն։',
    '11:50',
  ],
  [
    'Pretérito pluscuamperfecto',
    'Անցյալ վաղակատար',
    'Quizá yo le tendría que haber dicho la verdad a ese muchacho.',
    'Գուցե ես պետք է ճշմարտությունը ասած լինեի այդ տղային։',
    'haber dicho',
    'Infinitivo compuesto (haber + participio) para reflexionar sobre acciones pasadas no realizadas.',
    'Անցյալում չկատարված քայլի մասին զղջում կամ մտորում (haber + participio)։',
    '16:54',
  ],
  [
    'Futuro simple',
    'Ապառնի պարզ',
    '¿Qué más puedo pedir? — Y tendré que pensar con qué me vas a convencer.',
    'Եվ պետք է մտածեմ՝ ինչով ես ինձ համոզելու։',
    'tendré',
    'El verbo «tener» tiene raíz irregular en futuro: tendré, tendrás, tendrá.',
    '«Tener» բայը ապառնիում անկանոն արմատ ունի՝ tendré։',
    '26:01',
  ],
  [
    'Condicional',
    'Պայմանական եղանակ',
    'Podría aprovechar este fin de semana largo, ¿creés?',
    'Կարող էի օգտվել այս երկար հանգստյան օրերից, ի՞նչ ես կարծում։',
    'Podría',
    'Se utiliza para hacer sugerencias suaves o plantear posibilidades.',
    'Օգտագործվում է մեղմ առաջարկ կամ հնարավորություն ներկայացնելու համար։',
    '09:41',
  ],
  [
    'Subjuntivo',
    'Ստորադասական եղանակ',
    'Tu abuela me pidió que me mudara lo antes posible.',
    'Քո տատիկը խնդրեց, որ հնարավորինս շուտ տեղափոխվեմ։',
    'me mudara',
    'Imperfecto de subjuntivo tras verbo de petición en pasado (pidió que + mudara).',
    'Անցյալում արված խնդրանքից հետո օգտագործվում է անցյալ ստորադասական։',
    '10:50',
  ],
  [
    'Imperativo',
    'Հրամայական եղանակ',
    'Prometeme que no te vas a acercar nunca más a la Cholito.',
    'Խոստացիր ինձ, որ այլևս երբեք չես մոտենա Չոլիտոյին։',
    'Prometeme',
    'Imperativo voseo (prometé + me = prometeme) sin tilde al añadir el pronombre.',
    'Արգենտինական voseo հրամայական՝ դերանունով միացված (prometeme)։',
    '05:59',
  ],
  [
    'Pronombres personales',
    'Անձնական դերանուններ',
    'A partir de ahora voy a pensar muy bien a quién voy a apoyar.',
    'Այսուհետ շատ լավ եմ մտածելու՝ ում եմ աջակցելու։',
    'a quién / vos',
    'Uso de pronombres interrogativos y personales tónicos («vos», «mí», «vosotros» en Argentina sustituido por «ustedes»).',
    'Հարցական և անձնական դերանունների կիրառություն խոսքում։',
    '25:53',
  ],
  [
    'Perífrasis verbales',
    'Բայական բարդ կառուցվածքներ',
    'Voy a nombrar a un apoderado para que me represente.',
    'Լիազորված ներկայացուցիչ եմ նշանակելու, որ ինձ ներկայացնի։',
    'Voy a nombrar',
    'Ir a + infinitivo es la forma más frecuente de expresar futuro en español argentino.',
    'Ir a + անորոշ կառուցվածքը արգենտիներենում ապագան արտահայտելու ամենահաճախակի ձևն է։',
    '21:58',
  ],
];

const GRAMMAR_28: RawGrammar[] = [
  [
    'Presente de indicativo',
    'Սահմանական եղանակի ներկա',
    'Las personas valen por lo que son y no por lo que llevan puesto.',
    'Մարդիկ արժևորվում են նրանով, թե ով են, և ոչ թե ըստ այն բանի, թե ինչ են հագել։',
    'valen / son / llevan',
    'Presente gnómico usado para verdades generales y principios morales.',
    'Ներկա ժամանակ՝ ընդհանուր ճշմարտություններ և արժեքներ արտահայտելու համար։',
    '15:02',
  ],
  [
    'Pretérito indefinido',
    'Անցյալ կատարյալ (պարզ)',
    'Usted me decepcionó a mí.',
    'Դուք ինձ հիասթափեցրիք։',
    'decepcionó',
    'Indica un hecho puntual que provocó un cambio emocional inmediato.',
    'Ցույց է տալիս կոնկրետ ավարտված գործողություն, որը հիասթափություն պատճառեց։',
    '14:41',
  ],
  [
    'Pretérito imperfecto',
    'Անցյալ անկատար',
    'Pero yo creía que usted era diferente.',
    'Բայց ես կարծում էի, որ դուք ուրիշ եք։',
    'creía / era',
    'Expresa una creencia anterior que contrasta con la realidad actual.',
    'Ցույց է տալիս նախկին համոզմունք, որը հակադրվում է ներկային։',
    '14:52',
  ],
  [
    'Pretérito pluscuamperfecto',
    'Անցյալ վաղակատար',
    'Esa obsesión se había convertido para mi madre en la razón de su vida.',
    'Այդ մոլուցքը մորս համար դարձել էր իր կյանքի իմաստը։',
    'se había convertido',
    'Describe un proceso ya completado antes de otro momento del pasado.',
    'Ցույց է տալիս գործողություն, որն արդեն ավարտվել էր անցյալի մեկ այլ պահից առաջ։',
    '36:59',
  ],
  [
    'Futuro simple',
    'Ապառնի պարզ',
    'Angélica, supongo que no seguirá defendiéndola.',
    'Անխելիկա, ենթադրում եմ՝ այլևս չեք շարունակի պաշտպանել նրան։',
    'seguirá',
    'Proyecta una expectativa o advertencia sobre el comportamiento futuro.',
    'Արտահայտում է սպասում կամ ենթադրություն ապագայի վերաբերյալ։',
    '12:51',
  ],
  [
    'Condicional',
    'Պայմանական եղանակ',
    'Jamás lo entenderías. / Quizá lo mejor sería que yo volviese a ese lugar.',
    'Դու երբեք չէիր հասկանա։ / Գուցե ամենալավը լիներ, որ ես վերադառնայի այդ տեղը։',
    'entenderías / sería',
    'Expresa hipótesis y valoraciones sobre qué sería conveniente hacer.',
    'Օգտագործվում է ենթադրության և խորհրդի համար («չէիր հասկանա», «կլիներ»)։',
    '36:54',
  ],
  [
    'Subjuntivo',
    'Ստորադասական եղանակ',
    'No quiero que se vuelva al convento. / Quiero que lo conozcas.',
    'Չեմ ուզում, որ վերադառնա վանք։ / Ուզում եմ, որ ճանաչես նրան։',
    'se vuelva / lo conozcas',
    'Querer que + subjuntivo cuando el sujeto que quiere y quien realiza la acción son distintos.',
    'Երբ «ուզել» բայի ենթական տարբեր է երկրորդ գործողության ենթակայից, պարտադիր է subjuntivo։',
    '15:55',
  ],
  [
    'Imperativo',
    'Հրամայական եղանակ',
    'Déjeme ayudarlo, por usted y por él.',
    'Թույլ տվեք օգնեմ Ձեզ՝ և՛ Ձեր, և՛ նրա համար։',
    'Déjeme',
    'Imperativo formal (usted) con pronombre enclítico: deje + me = déjeme.',
    'Հարգալից հրամայական (usted)՝ դերանվան հետ միացված (déjeme)։',
    '39:08',
  ],
  [
    'Pronombres personales',
    'Անձնական դերանուններ',
    'A vos qué te importa lo que le diga a la mamita.',
    'Իսկ քեզ ի՞նչ՝ ինչ է ասում մայրիկին։',
    'A vos / te / le',
    'Duplicación enfática del pronombre indirecto («a vos... te»), muy frecuente en español.',
    'Անուղղակի խնդրի կրկնում («a vos ... te»)՝ շեշտադրման համար։',
    '22:33',
  ],
  [
    'Perífrasis verbales',
    'Բայական բարդ կառուցվածքներ',
    'Lo más curioso es que le estoy tomando cariño a esa mocosita.',
    'Ամենազարմանալին այն է, որ կապվում եմ այդ փոքրիկի հետ։',
    'estoy tomando',
    'Estar + gerundio muestra un sentimiento que está creciendo progresivamente en el presente.',
    'Estar + gerundio-ն ցույց է տալիս ներկայում աստիճանաբար զարգացող զգացմունք։',
    '32:40',
  ],
];

export const GRAMMAR_BY_EPISODE: Record<EpisodeId, GrammarPoint[]> = {
  26: mapGrammar(26, GRAMMAR_26),
  27: mapGrammar(27, GRAMMAR_27),
  28: mapGrammar(28, GRAMMAR_28),
};

// ---------- CONVERSACIÓN (15 open questions per episode = 45 total) ----------
type RawConv = [string, string, string, string];

function mapConv(episodeId: EpisodeId, raw: RawConv[]): ConversationPrompt[] {
  return raw.map((r, i) => ({
    id: `conv${episodeId}_${i + 1}`,
    episodeId,
    questionEs: r[0],
    questionHy: r[1],
    sampleAnswerEs: r[2],
    sampleAnswerHy: r[3],
  }));
}

const CONV_26: RawConv[] = [
  [
    '¿Creés que es importante decir siempre la verdad, incluso cuando duele?',
    'Կարծո՞ւմ ես՝ կարևոր է միշտ ճշմարտությունն ասել, նույնիսկ երբ այն ցավոտ է։',
    'Creo que la verdad casi siempre es mejor, porque una mentira sostenida durante años termina haciendo más daño. Como dice Angélica, si hubiera sabido la verdad al principio, habría tenido tiempo para sanar.',
    'Կարծում եմ՝ ճշմարտությունը գրեթե միշտ ավելի լավ է, որովհետև տարիներ շարունակ պահված սուտը վերջում ավելի մեծ ցավ է պատճառում։ Ինչպես ասում է Անխելիկան, եթե սկզբից իմանար, բուժվելու ժամանակ կունենար։',
  ],
  [
    '¿Qué opinás de la actitud de Federico al mentirle a su propia madre?',
    'Ի՞նչ կարծիք ունես Ֆեդերիկոյի պահվածքի մասին՝ իր իսկ մորը ստելով։',
    'Me parece muy egoísta y cobarde. Federico dice que lo hizo para proteger a Angélica, pero en realidad solo quiere evitar un escándalo y no asumir su responsabilidad.',
    'Ինձ շատ էգոիստ և վախկոտ է թվում։ Ֆեդերիկոն ասում է, թե դա արել է Անխելիկային պաշտպանելու համար, բայց իրականում պարզապես խուսափում է պատասխանատվությունից։',
  ],
  [
    '¿Qué harías vos en el lugar de Bernardo cuando Federico lo amenaza?',
    'Ի՞նչ կանեիր դու Բեռնարդոյի փոխարեն, երբ Ֆեդերիկոն սպառնում է նրան։',
    'En el lugar de Bernardo, buscaría una manera cuidadosa de proteger la salud de Angélica sin traicionar su confianza, porque la lealtad verdadera también implica honestidad.',
    'Բեռնարդոյի փոխարեն ես զգույշ միջոց կգտնեի Անխելիկայի առողջությունը պաշտպանելու համար՝ չդավաճանելով նրա վստահությանը, քանի որ իրական նվիրվածությունը նաև ազնվություն է պահանջում։',
  ],
  [
    '¿Cómo se siente Ivo después de la muerte del obrero en la obra?',
    'Ինչպե՞ս է իրեն զգում Իվոն շինհրապարակում բանվորի մահից հետո։',
    'Ivo se siente profundamente culpable y angustiado porque sabía que los materiales eran malos y no lo denunció a tiempo. Esa culpa demuestra que tiene conciencia y sensibilidad.',
    'Իվոն խորապես մեղավոր ու տանջված է զգում, որովհետև գիտեր վատ նյութերի մասին ու ժամանակին չբողոքեց։ Այդ մեղքի զգացումը ցույց է տալիս, որ նա խիղճ և զգայունություն ունի։',
  ],
  [
    '¿Por qué Milagros tiene tanto miedo de enamorarse y formar una familia?',
    'Ինչո՞ւ է Միլագրոսն այդքան վախենում սիրահարվելուց և ընտանիք կազմելուց։',
    'Milagros carga con el dolor de la historia de su madre, que fue abandonada. Por eso cree que el amor siempre trae sufrimiento y prefiere proteger su corazón.',
    'Միլագրոսը կրում է իր լքված մոր պատմության ցավը։ Դրա համար նա կարծում է, որ սերը միշտ տառապանք է բերում և նախընտրում է պաշտպանել իր սիրտը։',
  ],
  [
    '¿Entendés la tristeza de Luisa cuando habla con Damián sobre su matrimonio?',
    'Հասկանո՞ւմ ես Լուիսայի տխրությունը, երբ Դամիանի հետ խոսում է իր ամուսնության մասին։',
    'Sí, aunque a veces Luisa trata mal a los demás, en esa escena se ve su lado humano: se casó obligada, nunca eligió su propio destino y bebe para olvidar su infelicidad.',
    'Այո, թեև Լուիսան երբեմն վատ է վերաբերվում մյուսներին, այդ տեսարանում երևում է նրա մարդկային կողմը՝ նա ամուսնացել է պարտադրանքով և խմում է իր դժբախտությունը մոռանալու համար։',
  ],
  [
    '¿Creés que es fácil perdonar a una persona que nos mintió durante años?',
    'Կարծո՞ւմ ես՝ հեշտ է ներել այն մարդուն, ով տարիներ շարունակ ստել է մեզ։',
    'No es nada fácil, porque la mentira prolongada rompe la confianza. Para perdonar hacen falta arrepentimiento sincero, tiempo y acciones reales de cambio.',
    'Բոլորովին հեշտ չէ, որովհետև երկար սուտը կոտրում է վստահությունը։ Ներելու համար անհրաժեշտ են անկեղծ զղջում, ժամանակ և իրական փոփոխության քայլեր։',
  ],
  [
    '¿Qué personaje te gusta más en el capítulo 26 y por qué?',
    'Ո՞ր կերպարն է քեզ ամենաշատը դուր գալիս 26-րդ սերիայում և ինչո՞ւ։',
    'En este capítulo me gustó mucho Bernardo por su valentía al defender a Angélica, y también Ivo por mostrar empatía hacia la familia del obrero.',
    'Այս սերիայում ինձ շատ դուր եկավ Բեռնարդոն՝ Անխելիկային պաշտպանելու իր խիզախության համար, ինչպես նաև Իվոն՝ բանվորի ընտանիքի նկատմամբ իր կարեկցանքի համար։',
  ],
  [
    '¿Qué significa el refrán «el hábito no hace al monje» en tu vida cotidiana?',
    'Ի՞նչ է նշանակում «հագուստը մարդուն չի դարձնում վանական» առածը քո առօրյայում։',
    'Significa que no debemos juzgar a nadie por su ropa, su apellido o su dinero, sino por sus valores y por cómo trata a los demás.',
    'Նշանակում է, որ չպետք է ոչ մեկին դատենք իր հագուստով, ազգանունով կամ փողով, այլ նրա արժեքներով և մարդկանց հանդեպ վերաբերմունքով։',
  ],
  [
    '¿Debería el Padre Manuel contarles la verdad a Milagros y a Ivo?',
    'Պե՞տք է արդյոք Հայր Մանուելը ճշմարտությունը պատմի Միլագրոսին և Իվոյին։',
    'Es un dilema muy difícil porque guardar un secreto así puede causar mucho dolor después. Hablar con honestidad a tiempo suele evitar tragedias mayores.',
    'Շատ դժվար երկընտրանք է, որովհետև նման գաղտնիք պահելը հետո կարող է մեծ ցավ պատճառել։ Ժամանակին անկեղծ խոսելը հաճախ կանխում է ավելի մեծ ողբերգությունները։',
  ],
  [
    '¿Cómo reaccionarías si un amigo te ocultara algo muy importante «por tu bien»?',
    'Ինչպե՞ս կարձագանքեիր, եթե ընկերդ քեզանից շատ կարևոր բան թաքցներ «քո լավի համար»։',
    'Me dolería mucho, porque prefiero tomar mis propias decisiones conociendo la realidad. Nadie tiene derecho a decidir por otro qué puede soportar.',
    'Շատ կնեղվեի, որովհետև նախընտրում եմ իմ որոշումները կայացնել՝ իմանալով իրականությունը։ Ոչ ոք իրավունք չունի ուրիշի փոխարեն որոշել՝ ինչին նա կարող է դիմանալ։',
  ],
  [
    '¿Por qué Angélica le dice a Ivo que hay personas que viven con muchas muertes en su conciencia?',
    'Ինչո՞ւ է Անխելիկան Իվոյին ասում, որ կան մարդիկ, որոնք շատ մահեր են կրում իրենց խղճին։',
    'Porque Angélica conoce la frialdad y la ambición del mundo de los negocios, y sabe que Ivo es distinto porque realmente sufre por las injusticias.',
    'Որովհետև Անխելիկան գիտի բիզնեսի աշխարհի սառնությունն ու ագահությունը, և գիտի, որ Իվոն ուրիշ է, քանի որ իսկապես տառապում է անարդարությունից։',
  ],
  [
    '¿Creés que las personas cambian cuando se enamoran de verdad?',
    'Կարծո՞ւմ ես՝ մարդիկ փոխվում են, երբ իսկապես սիրահարվում են։',
    'Sí, el amor sincero nos vuelve más valientes, más generosos y capaces de ver errores que antes no queríamos aceptar.',
    'Այո, անկեղծ սերը մեզ ավելի խիզախ, ավելի առատաձեռն է դարձնում և օգնում տեսնել մեր նախկին սխալները։',
  ],
  [
    '¿Qué consejo le darías a Luisa antes de tomar la decisión de viajar a Italia?',
    'Ի՞նչ խորհուրդ կտայիր Լուիսային՝ Իտալիա մեկնելու որոշում կայացնելուց առաջ։',
    'Le diría que primero busque ayuda para cuidar su salud emocional y que tome su decisión pensando en su bienestar real, no solo para escapar de un problema.',
    'Կասեի՝ նախ օգնություն փնտրի իր հուզական առողջության համար և որոշում կայացնի իր իրական բարօրության համար, ոչ թե պարզապես խնդրից փախչելու։',
  ],
  [
    '¿Te pareció justa la reacción de Federico al llamar «fatalidad» al accidente?',
    'Արդա՞ր թվաց քեզ Ֆեդերիկոյի արձագանքը՝ վթարը «դժբախտ պատահար» անվանելով։',
    'No, fue completamente injusta. Llamar fatalidad a una negligencia es una excusa para no asumir la culpa ni proteger a los trabajadores.',
    'Ոչ, լիովին անարդար էր։ Անփութությունը «դժբախտ պատահար» անվանելը պատրվակ է՝ մեղքը չընդունելու և աշխատողներին չպաշտպանելու համար։',
  ],
];

const CONV_27: RawConv[] = [
  [
    '¿Qué opinás de la decisión de Ivo de hacerle esa promesa al Padre Manuel?',
    'Ի՞նչ կարծիք ունես Իվոյի որոշման մասին՝ այդ խոստումը տալով Հայր Մանուելին։',
    'Creo que Ivo hizo la promesa por respeto al padre, sin saber el verdadero motivo. Sin embargo, es muy difícil cumplir una promesa que va en contra de los sentimientos.',
    'Կարծում եմ՝ Իվոն այդ խոստումը տվեց հոր հանդեպ հարգանքից՝ չիմանալով իրական պատճառը։ Սակայն շատ դժվար է պահել մի խոստում, որը հակասում է զգացմունքներին։',
  ],
  [
    '¿Cómo se siente Milagros cuando Ivo la evita después de haberla besado?',
    'Ինչպե՞ս է իրեն զգում Միլագրոսը, երբ Իվոն խուսափում է նրանից համբուրելուց հետո։',
    'Se siente confundida y herida, aunque intenta disimularlo diciendo que solo está cansada. Por eso le cuesta confiar en las palabras de Ivo.',
    'Նա իրեն շփոթված ու վիրավորված է զգում, թեև փորձում է թաքցնել՝ ասելով, թե պարզապես հոգնած է։ Դրա համար նրան դժվար է վստահել Իվոյի խոսքերին։',
  ],
  [
    '¿Creés que Angélica hizo bien en invitar a Andrea a vivir en la mansión?',
    'Կարծո՞ւմ ես՝ Անխելիկան ճիշտ վարվեց՝ Անդրեային հրավիրելով առանձնատանն ապրելու։',
    'Entiendo que Angélica se siente muy sola y quiere sentirse viva, pero Andrea tiene intereses propios y su presencia genera mucha tensión en la casa.',
    'Հասկանում եմ, որ Անխելիկան շատ մենակ է զգում և ուզում է կենդանի զգալ, բայց Անդրեան իր շահերն ունի, և նրա ներկայությունը լարվածություն է ստեղծում տանը։',
  ],
  [
    '¿Qué pensás del gesto de Milagros al proponerse como «nieta postiza» de Angélica?',
    'Ի՞նչ ես մտածում Միլագրոսի քայլի մասին՝ առաջարկելով դառնալ Անխելիկայի «որդեգրած թոռնուհին»։',
    'Me parece uno de los momentos más tiernos de la serie. Milagros tiene un corazón enorme y logra devolverle la sonrisa a Angélica cuando todos los demás solo discuten.',
    'Ինձ թվում է՝ դա սերիալի ամենաջերմ պահերից մեկն է։ Միլագրոսը հսկայական սիրտ ունի և կարողանում է վերադարձնել Անխելիկայի ժպիտը։',
  ],
  [
    '¿Hizo bien Luisa en nombrar a Ivo apoderado de sus acciones?',
    'Լուիսան ճի՞շտ արեց՝ Իվոյին նշանակելով իր բաժնետոմսերի լիազոր ներկայացուցիչ։',
    'Sí, fue un acto de valentía e independencia. Por primera vez Luisa tomó una decisión propia y le demostró a Ivo que confía en él.',
    'Այո, դա քաջության և անկախության քայլ էր։ Առաջին անգամ Լուիսան սեփական որոշում կայացրեց և ցույց տվեց Իվոյին, որ վստահում է նրան։',
  ],
  [
    '¿Por qué la Madre Superiora piensa que el Padre Manuel fue demasiado ingenuo?',
    'Ինչո՞ւ է Մայրապետը կարծում, որ Հայր Մանուելը չափազանց միամիտ էր։',
    'Porque sabe que cuando dos jóvenes se atraen tanto, una simple promesa sin explicación no alcanza para mantenerlos separados.',
    'Որովհետև գիտի, որ երբ երկու երիտասարդ այդքան ձգվում են իրար, առանց բացատրության մի խոստումը բավարար չէ նրանց հեռու պահելու համար։',
  ],
  [
    '¿Qué te parece la relación cómica entre Victoria, Rocky y Ramón?',
    'Ի՞նչ ես կարծում Վիկտորիայի, Ռոկիի և Ռամոնի զվարճալի հարաբերությունների մասին։',
    'Aporta mucho humor y frescura a la novela. El malentendido del casete de Mr. Misterio hace reír y suaviza los momentos más dramáticos.',
    'Շատ հումոր ու թարմություն է բերում սերիալին։ Միստր Միստերիոյի կասետի թյուրիմացությունը ծիծաղեցնում է և մեղմացնում դրամատիկ պահերը։',
  ],
  [
    '¿Cómo valorás la amistad entre Milagros, Lina y Socorro?',
    'Ինչպե՞ս ես գնահատում Միլագրոսի, Լինայի և Սոկոռոյի ընկերությունը։',
    'Es una amistad muy solidaria. Aunque a veces se meten en líos, siempre se ayudan entre ellas, como cuando logran recuperar los ahorros de Socorro.',
    'Շատ համերաշխ ընկերություն է։ Թեև երբեմն խառնաշփոթի մեջ են ընկնում, միշտ օգնում են իրար, ինչպես երբ վերադարձնում են Սոկոռոյի խնայողությունները։',
  ],
  [
    '¿Por qué Ivo termina yendo a la bailanta en Año Nuevo si le había prometido al padre alejarse?',
    'Ինչո՞ւ է Իվոն Ամանորին գնում պարահրապարակ, եթե հորը խոստացել էր հեռու մնալ։',
    'Porque sus sentimientos por Milagros son más fuertes que su razón. Aunque dice que no sabe por qué fue, en el fondo deseaba verla al empezar el año.',
    'Որովհետև Միլագրոսի հանդեպ նրա զգացմունքներն ավելի ուժեղ են, քան բանականությունը։ Խորքում նա ուզում էր տարին սկսել նրան տեսնելով։',
  ],
  [
    '¿Creés que el dinero y el poder en una familia siempre generan conflictos como entre Federico y Damián?',
    'Կարծո՞ւմ ես՝ ընտանիքում փողն ու իշխանությունը միշտ կոնֆլիկտներ են առաջացնում, ինչպես Ֆեդերիկոյի և Դամիանի միջև։',
    'Cuando las relaciones se basan en el interés y no en el afecto, el dinero divide a la familia. Damián y Federico se ven como rivales en lugar de apoyarse.',
    'Երբ հարաբերությունները հիմնված են շահի, այլ ոչ թե սիրո վրա, փողը բաժանում է ընտանիքը։ Դամիանն ու Ֆեդերիկոն իրար մրցակից են տեսնում։',
  ],
  [
    '¿Qué harías vos si alguien te pidiera una promesa importante sin explicarte el motivo?',
    'Ի՞նչ կանեիր դու, եթե ինչ-որ մեկը քեզանից կարևոր խոստում պահանջեր՝ պատճառը չբացատրելով։',
    'Pediría honestidad antes de prometer nada, porque las promesas solo tienen sentido cuando entendemos realmente lo que está en juego.',
    'Նախ անկեղծություն կպահանջեի, որովհետև խոստումներն իմաստ ունեն միայն այն ժամանակ, երբ իրապես հասկանում ենք՝ ինչ է կատարվում։',
  ],
  [
    '¿Te gustó la escena del regalo de Ramón (la zanahoria con moñito)? ¿Por qué?',
    'Քեզ դո՞ւր եկավ Ռամոնի նվերի տեսարանը (գազարը՝ ժապավենով)։ Ինչո՞ւ։',
    'Sí, porque demuestra que el valor de un regalo no está en su precio, sino en el cariño y la sinceridad con la que se entrega.',
    'Այո, որովհետև ցույց է տալիս, որ նվերի արժեքը գնի մեջ չէ, այլ այն ջերմության ու անկեղծության մեջ, որով այն տրվում է։',
  ],
  [
    '¿Qué opinás de la frase de Ivo: «No disparaste el arma, pero le pusiste la bala»?',
    'Ի՞նչ կարծիք ունես Իվոյի խոսքի մասին՝ «Զենքից չկրակեցիր, բայց փամփուշտը դու դրեցիր»։',
    'Es una frase muy fuerte y verdadera: cuando alguien toma decisiones irresponsables que ponen vidas en riesgo, también es responsable de las consecuencias.',
    'Շատ ուժեղ և ճիշտ խոսք է՝ երբ մարդն անպատասխանատու որոշում է կայացնում՝ վտանգելով կյանքեր, ինքն էլ է պատասխանատու հետևանքների համար։',
  ],
  [
    '¿Cómo solés celebrar la noche de Año Nuevo? ¿Te gusta más una cena tranquila o una fiesta con baile?',
    'Ինչպե՞ս ես սովորաբար նշում Ամանորի գիշերը՝ հանգիստ ընթրիքո՞վ, թե՞ պարային խնջույքով։',
    'Me gusta comenzar la noche cenando en familia y brindando a las doce, y después celebrar con música, baile y amigos, un poco como Milagros.',
    'Սիրում եմ երեկոն սկսել ընտանիքի հետ ընթրիքով և կեսգիշերին բաժակ բարձրացնելով, իսկ հետո նշել երաժշտությամբ ու ընկերներով՝ մի քիչ Միլագրոսի նման։',
  ],
  [
    '¿Qué personaje te sorprendió más en el capítulo 27?',
    'Ո՞ր կերպարը քեզ ամենաշատը զարմացրեց 27-րդ սերիայում։',
    'Me sorprendió mucho Luisa en la reunión del directorio, porque por fin enfrentó a Federico con firmeza y seguridad.',
    'Ինձ շատ զարմացրեց Լուիսան խորհրդի նիստում, որովհետև վերջապես վճռականությամբ ու ինքնավստահությամբ դիմակայեց Ֆեդերիկոյին։',
  ],
];

const CONV_28: RawConv[] = [
  [
    '¿Qué te pareció el discurso de Milagros a Angélica sobre el valor de las personas?',
    'Ինչպիսի՞ն թվաց քեզ Միլագրոսի խոսքը Անխելիկային՝ մարդկանց արժեքի մասին։',
    'Fue un momento brillante y muy emocionante. Milagros defendió su dignidad con respeto pero sin miedo, recordando que nadie vale por la ropa que lleva puesta.',
    'Փայլուն և շատ հուզիչ պահ էր։ Միլագրոսը պաշտպանեց իր արժանապատվությունը հարգանքով, բայց առանց վախի՝ հիշեցնելով, որ ոչ ոք չի արժևորվում հագուստով։',
  ],
  [
    '¿Alguna vez sentiste que alguien te juzgó solo por tu apariencia?',
    'Երբևէ զգացե՞լ ես, որ ինչ-որ մեկը քեզ դատել է միայն արտաքին տեսքով։',
    'Sí, creo que a casi todos nos pasó alguna vez. Esas situaciones nos enseñan a conocer primero el corazón y las acciones de las personas antes de opinar.',
    'Այո, կարծում եմ՝ գրեթե բոլորիս հետ էլ պատահել է։ Այդ իրավիճակները մեզ սովորեցնում են նախ ճանաչել մարդու սիրտն ու գործերը։',
  ],
  [
    '¿Por qué Milagros se sintió herida incluso cuando Ivo la defendió delante de Luisa?',
    'Ինչո՞ւ Միլագրոսը վիրավորված զգաց նույնիսկ այն ժամանակ, երբ Իվոն պաշտպանեց նրան Լուիսայի առաջ։',
    'Porque aunque Ivo impidió que la echaran, le prometió a su madre que no volvería a salir «con una sirvienta», y esa palabra la hizo sentir menospreciada.',
    'Որովհետև թեև Իվոն կանխեց նրա ազատումը, նա մորը խոստացավ այլևս դուրս չգալ «ծառայի հետ», և այդ բառը Միլագրոսին նվաստացված զգացրեց։',
  ],
  [
    '¿Cómo evoluciona la relación entre Angélica y Milagros en este episodio?',
    'Ինչպե՞ս են զարգանում Անխելիկայի և Միլագրոսի հարաբերությունները այս սերիայում։',
    'Al principio chocan por los prejuicios, pero luego se acercan mucho a través de la poesía de Lorca. Angélica incluso confiesa que le está tomando cariño.',
    'Սկզբում նրանք բախվում են նախապաշարմունքների պատճառով, բայց հետո շատ են մտերմանում Լորկայի պոեզիայի միջոցով։ Անխելիկան նույնիսկ խոստովանում է, որ կապվում է նրա հետ։',
  ],
  [
    '¿Qué opinás de la escena en la que Angélica recita «Doña Rosita la soltera»?',
    'Ի՞նչ կարծիք ունես այն տեսարանի մասին, երբ Անխելիկան ասմունքում է «Դոնյա Ռոսիտա միայնակը»։',
    'Es una escena bellísima porque revela el sueño frustrado de Angélica de ser actriz y despierta en Milagros una nueva pasión por el teatro.',
    'Շատ գեղեցիկ տեսարան է, որովհետև բացահայտում է Անխելիկայի չիրականացած երազանքը՝ դերասանուհի դառնալու, և Միլագրոսի մեջ թատրոնի սեր է արթնացնում։',
  ],
  [
    '¿Creés que es triste vivir sin esperanza, como dice Angélica?',
    'Կարծո՞ւմ ես՝ տխուր է ապրել առանց հույսի, ինչպես ասում է Անխելիկան։',
    'Sí, la esperanza es el motor que nos ayuda a levantarnos cada día. Cuando recuperamos la ilusión, todo vuelve a tener sentido.',
    'Այո, հույսն այն ուժն է, որն ամեն օր օգնում է մեզ առաջ գնալ։ Երբ հույսը վերադառնում է, ամեն ինչ նորից իմաստ է ստանում։',
  ],
  [
    '¿Hizo bien Milagros en rechazar el departamento que le ofreció Pablo?',
    'Միլագրոսը ճի՞շտ վարվեց՝ մերժելով Պաբլոյի առաջարկած բնակարանը։',
    'Sí, demostró integridad y orgullo sano. Ella no acepta favores interesados y además le exige a Pablo que deje de mentir sobre su enfermedad.',
    'Այո, նա ցույց տվեց ազնվություն և առողջ հպարտություն։ Նա չի ընդունում շահադիտական նվերներ և պահանջում է Պաբլոյից դադարեցնել ստելը։',
  ],
  [
    '¿Qué pensás de la ambición política de Federico cuando habla con Ripetti?',
    'Ի՞նչ ես մտածում Ֆեդերիկոյի քաղաքական հավակնությունների մասին, երբ նա խոսում է Ռիպետիի հետ։',
    'Muestra la hipocresía de cierta política: le preocupa más proyectar una imagen de «marido y padre ejemplar» que ser realmente honesto con su familia.',
    'Ցույց է տալիս կեղծավորությունը՝ նրան ավելի շատ հետաքրքրում է «օրինակելի ամուսնու և հոր» կերպար ստեղծելը, քան ընտանիքի հետ իրապես ազնիվ լինելը։',
  ],
  [
    '¿Qué te provoca el momento final cuando Milagros promete ayudar a Federico a buscar a su hijo?',
    'Ի՞նչ զգացումներ է առաջացնում վերջին պահը, երբ Միլագրոսը խոստանում է օգնել Ֆեդերիկոյին գտնել իր երեխային։',
    'Es muy conmovedor e irónico a la vez, porque el público sabe que ella está buscando a su propio padre sin sospecharlo, movida solo por su gran empatía.',
    'Միաժամանակ շատ հուզիչ և հեգնական է, որովհետև հանդիսատեսը գիտի, որ նա իր իսկ հորն է փնտրում՝ առաջնորդվելով միայն իր մեծ սրտով։',
  ],
  [
    '¿Por qué Bernardo empieza a simpatizar con Milagros a pesar de ser tan estricto?',
    'Ինչո՞ւ է Բեռնարդոն սկսում համակրել Միլագրոսին՝ չնայած իր խստությանը։',
    'Porque ve que Milagros es genuina, honesta y le devolvió la alegría y la sonrisa a la señora Angélica.',
    'Որովհետև տեսնում է, որ Միլագրոսը անկեղծ է, ազնիվ և վերադարձրել է տիկին Անխելիկայի ուրախությունն ու ժպիտը։',
  ],
  [
    '¿Qué opinás de las mentiras de Rocky para conquistar a Victoria?',
    'Ի՞նչ կարծիք ունես Ռոկիի ստերի մասին՝ Վիկտորիային գրավելու համար։',
    'Aunque Rocky es simpático y está enamorado de verdad, mentir siempre termina mal; es mejor que Victoria lo quiera por quien realmente es.',
    'Թեև Ռոկին համակրելի է և իսկապես սիրահարված է, սուտը միշտ վատ է վերջանում. ավելի լավ է՝ Վիկտորիան նրան սիրի այնպիսին, ինչպիսին նա իրականում է։',
  ],
  [
    '¿Alguna vez escuchaste una conversación sin querer y dudaste si debías intervenir, como Milagros?',
    'Երբևէ պատահաբար լսե՞լ ես զրույց և տատանվել՝ միջամտե՞լ, թե՞ ոչ, ինչպես Միլագրոսը։',
    'Es una situación incómoda, pero si lo que escuchás afecta gravemente a alguien que querés, hablar con sinceridad puede marcar una gran diferencia.',
    'Անհարմար իրավիճակ է, բայց եթե լսածդ լրջորեն ազդում է քո սիրելի մարդու վրա, անկեղծ խոսելը կարող է մեծ փոփոխություն բերել։',
  ],
  [
    '¿Qué significa la frase «preguntando se llega a Roma»?',
    'Ի՞նչ է նշանակում «հարցնելով Հռոմ են հասնում» արտահայտությունը։',
    'Quiere decir que con curiosidad, humildad para pedir ayuda y perseverancia siempre se puede encontrar una solución o un camino.',
    'Նշանակում է, որ հետաքրքրասիրությամբ, օգնություն խնդրելու համեստությամբ և համառությամբ միշտ կարելի է գտնել ճանապարհը։',
  ],
  [
    '¿Cuál fue tu escena favorita entre los tres capítulos (26, 27 y 28)?',
    'Ո՞րն էր քո ամենասիրելի տեսարանը երեք սերիաներից (26, 27 և 28)։',
    'Mi escena favorita fue la conversación de Milagros con Angélica en el capítulo 28, porque mezcla valentía, emoción y una gran lección humana.',
    'Իմ ամենասիրելի տեսարանը 28-րդ սերիայում Միլագրոսի և Անխելիկայի զրույցն էր, որովհետև այն համատեղում է խիզախություն, հուզմունք և մեծ մարդկային դաս։',
  ],
  [
    'Si pudieras escribir el próximo capítulo, ¿qué pasaría entre Milagros, Federico e Ivo?',
    'Եթե կարողանայիր գրել հաջորդ սերիան, ի՞նչ կկատարվեր Միլագրոսի, Ֆեդերիկոյի և Իվոյի միջև։',
    'Haría que Federico descubra el noble corazón de Milagros mientras buscan juntos la verdad, y que Ivo sea por fin totalmente sincero con ella sobre sus sentimientos.',
    'Կանեի այնպես, որ Ֆեդերիկոն բացահայտի Միլագրոսի ազնիվ սիրտը՝ միասին ճշմարտությունը փնտրելիս, իսկ Իվոն վերջապես լիովին անկեղծ լինի իր զգացմունքների մեջ։',
  ],
];

export const CONVERSATION_BY_EPISODE: Record<EpisodeId, ConversationPrompt[]> = {
  26: mapConv(26, CONV_26),
  27: mapConv(27, CONV_27),
  28: mapConv(28, CONV_28),
};
