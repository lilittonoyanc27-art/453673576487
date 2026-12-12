import type {
  CharacterName,
  EpisodeId,
  FillBlankQuestion,
  TrueFalseQuestion,
  WhoSaidItQuestion,
} from './types';

function toSec(t: string): number {
  const [m, s] = t.split(':').map(Number);
  return (m || 0) * 60 + (s || 0);
}

// ---------- ¿VERDADERO O FALSO? (15 per episode = 45 total) ----------
type RawTF = [string, string, boolean, string, string, string];

function mapTF(episodeId: EpisodeId, raw: RawTF[]): TrueFalseQuestion[] {
  return raw.map((r, i) => ({
    id: `tf${episodeId}_${i + 1}`,
    episodeId,
    statementEs: r[0],
    statementHy: r[1],
    isTrue: r[2],
    explanationEs: r[3],
    explanationHy: r[4],
    time: r[5],
    seconds: toSec(r[5]),
  }));
}

const TF_26: RawTF[] = [
  ['Luisa le pide a Federico que la acompañe a la fiesta de los Martínez Guaira.', 'Լուիսան խնդրում է Ֆեդերիկոյին ուղեկցել իրեն Մարտինես Գուայրաների խնջույքին։', true, 'Luisa necesita resolver si Federico la acompañará a esa fiesta.', 'Լուիսան ուզում է իմանալ՝ արդյոք Ֆեդերիկոն կուղեկցի իրեն այդ խնջույքին։', '06:39'],
  ['Federico acepta con entusiasmo acompañar a Luisa a la fiesta.', 'Ֆեդերիկոն ոգևորությամբ համաձայնում է ուղեկցել Լուիսային խնջույքին։', false, 'Federico se enoja y llama "taradez" a la fiesta.', 'Ֆեդերիկոն բարկանում է և խնջույքը հիմարություն է անվանում։', '06:42'],
  ['Angélica pasó 18 años encerrada esperando encontrar a su nieto.', 'Անխելիկան 18 տարի փակված է անցկացրել՝ սպասելով իր թոռանը գտնելուն։', true, 'Bernardo le recuerda a Federico esos 18 años de encierro.', 'Բեռնարդոն հիշեցնում է Ֆեդերիկոյին այդ 18 տարիների մասին։', '07:57'],
  ['Bernardo coincide con Federico en que Angélica está enloqueciendo.', 'Բեռնարդոն համաձայնում է Ֆեդերիկոյի հետ, որ Անխելիկան խելագարվում է։', false, 'Bernardo afirma claramente que la señora está perfectamente cuerda.', 'Բեռնարդոն հստակ ասում է, որ տիկինը միանգամայն առողջ բանականությամբ է։', '08:10'],
  ['Ivo se siente culpable por la muerte del obrero en la obra.', 'Իվոն իրեն մեղավոր է զգում շինհրապարակում բանվորի մահվան համար։', true, 'Ivo confiesa que no puede vivir con esa muerte en su conciencia.', 'Իվոն խոստովանում է, որ չի կարող ապրել այդ մահը խղճին պահելով։', '11:06'],
  ['El Padre Manuel estaba leyendo un libro sobre San Lorenzo.', 'Հայր Մանուելը Սան Լորենսոյի մասին գիրք էր կարդում։', true, 'Así comienza su diálogo humorístico con la Madre Superiora.', 'Այդպես է սկսվում նրա հումորային զրույցը Մայրապետի հետ։', '12:11'],
  ['A la Madre Superiora le gusta que llamen a Milagros "la Cholito".', 'Մայրապետին դուր է գալիս, երբ Միլագրոսին «Չոլիտո» են կոչում։', false, 'Le pide al Padre Manuel que no la llame más así.', 'Նա խնդրում է Հայր Մանուելին այլևս այդպես չկոչել նրան։', '12:29'],
  ['Bernardo cree que Angélica tiene derecho a saber la verdad.', 'Բեռնարդոն կարծում է, որ Անխելիկան իրավունք ունի իմանալու ճշմարտությունը։', true, 'Se lo dice directamente a Federico a pesar de sus amenazas.', 'Նա դա ուղիղ ասում է Ֆեդերիկոյին՝ չնայած սպառնալիքներին։', '14:08'],
  ['Federico le dice a Angélica que Rosario y el bebé viven en otro país.', 'Ֆեդերիկոն Անխելիկային ասում է, որ Ռոսարիոն և երեխան ուրիշ երկրում են ապրում։', false, 'Federico miente diciendo que ambos murieron antes del parto.', 'Ֆեդերիկոն ստում է՝ ասելով, թե երկուսն էլ մահացել են ծննդաբերությունից առաջ։', '14:55'],
  ['Sor Catalina afirma que Milagros ya está comprometida con Ivo.', 'Քույր Կատալինան պնդում է, որ Միլագրոսն արդեն նշանված է Իվոյի հետ։', false, 'Dice que no están de novios "por ahora".', 'Նա ասում է, որ նրանք «առայժմ» զույգ չեն։', '15:56'],
  ['Milagros le asegura al Padre Manuel que nunca se quiere casar ni enamorar.', 'Միլագրոսը Հայր Մանուելին վստահեցնում է, որ երբեք չի ուզում ամուսնանալ կամ սիրահարվել։', true, 'Teme sufrir el mismo abandono que sufrió su madre.', 'Նա վախենում է ապրել նույն լքվածությունը, ինչ իր մայրը։', '18:36'],
  ['El doctor dice que Angélica sufrió picos de presión nerviosos.', 'Բժիշկն ասում է, որ Անխելիկան նյարդային ճնշման տատանումներ է ունեցել։', true, 'Advierte que no puede recibir ningún tipo de disgusto.', 'Զգուշացնում է, որ նա ոչ մի տեսակի վրդովմունք չի կարող ունենալ։', '19:40'],
  ['Federico reconoce ante Ivo que usó material de segunda calidad.', 'Ֆեդերիկոն Իվոյի առաջ ընդունում է, որ երկրորդ կարգի նյութ է օգտագործել։', false, 'Federico insiste en que la muerte del obrero fue solo una "fatalidad".', 'Ֆեդերիկոն պնդում է, որ բանվորի մահը միայն «դժբախտ պատահար» էր։', '21:40'],
  ['Luisa confiesa a Damián que se casó con Federico porque su padre la obligó.', 'Լուիսան Դամիանին խոստովանում է, որ Ֆեդերիկոյի հետ ամուսնացել է հոր պարտադրանքով։', true, 'Su padre no soportaba la idea de tener un nieto sin padre.', 'Նրա հայրը չէր կարողանում տանել առանց հոր թոռ ունենալու միտքը։', '35:50'],
  ['Luisa sueña con viajar a Italia para reencontrarse con el hombre que amó.', 'Լուիսան երազում է Իտալիա մեկնել՝ իր սիրած տղամարդուն հանդիպելու համար։', true, 'Se lo confiesa a Damián al final del capítulo.', 'Նա դա խոստովանում է Դամիանին սերիայի վերջում։', '36:46'],
];

const TF_27: RawTF[] = [
  ['El Padre Manuel vio a Ivo besando a Milagros en la biblioteca.', 'Հայր Մանուելը տեսել է Իվոյին Միլագրոսին համբուրելիս գրադարանում։', true, 'Ese beso motiva la seria conversación entre ambos.', 'Այդ համբույրն է նրանց լուրջ խոսակցության պատճառը։', '03:13'],
  ['Ivo le dice al Padre Manuel que planea casarse pronto con Milagros.', 'Իվոն Հայր Մանուելին ասում է, որ պատրաստվում է շուտով ամուսնանալ Միլագրոսի հետ։', false, 'Al contrario, Ivo dice que no se va a casar con ella por un beso.', 'Հակառակը՝ Իվոն ասում է, որ մեկ համբույրի համար չի ամուսնանա նրա հետ։', '03:31'],
  ['El Padre Manuel hace que Ivo prometa no acercarse nunca más a Milagros.', 'Հայր Մանուելը Իվոյին խոստանալ է տալիս այլևս երբեք չմոտենալ Միլագրոսին։', true, 'Le pide hacerlo sobre una imagen sagrada.', 'Նա խնդրում է դա անել սրբապատկերի վրա։', '05:59'],
  ['Ivo lleva a Andrea a todas sus reuniones con clientes.', 'Իվոն Անդրեային տանում է հաճախորդների հետ իր բոլոր հանդիպումներին։', false, 'Ivo se niega diciendo que debe ir solo por imagen de la empresa.', 'Իվոն հրաժարվում է՝ ասելով, որ ընկերության հեղինակության համար մենակ պիտի գնա։', '08:44'],
  ['Angélica invita a Andrea a mudarse a la mansión cuanto antes.', 'Անխելիկան հրավիրում է Անդրեային հնարավորինս շուտ տեղափոխվել առանձնատուն։', true, 'Angélica dice que quiere estar rodeada de gente y sentirse viva.', 'Անխելիկան ասում է, որ ուզում է մարդկանցով շրջապատված լինել և կենդանի զգալ։', '09:28'],
  ['Milagros le llama "estirada" a Andrea delante de Angélica.', 'Միլագրոսը Անխելիկայի առաջ Անդրեային «մեծամիտ» է անվանում։', true, 'Angélica la corrige y le pide que la llame Andrea.', 'Անխելիկան ուղղում է նրան և խնդրում Անդրեա անվանել։', '10:08'],
  ['El Padre Manuel le reveló a Ivo que Milagros es su hermana.', 'Հայր Մանուելը Իվոյին բացահայտեց, որ Միլագրոսը նրա քույրն է։', false, 'El padre admite ante la Madre Superiora que no se animó a decírselo.', 'Հայրը Մայրապետի առաջ խոստովանում է, որ չհամարձակվեց ասել։', '14:00'],
  ['Milagros le propone a Angélica ser su "nieta postiza".', 'Միլագրոսը Անխելիկային առաջարկում է դառնալ նրա «որդեգրած թոռնուհին»։', true, 'Lo hace con ternura para levantarle el ánimo.', 'Նա դա անում է ջերմությամբ՝ նրա տրամադրությունը բարձրացնելու համար։', '18:30'],
  ['Bernardo acepta ir al cine durante la tarde libre que le sugiere Lina.', 'Բեռնարդոն համաձայնում է կինո գնալ Լինայի առաջարկած ազատ կեսօրին։', false, 'Bernardo responde con firmeza que jamás abandona su trabajo.', 'Բեռնարդոն վճռական պատասխանում է, որ երբեք չի լքում իր աշխատանքը։', '19:38'],
  ['Ramón le regala a Socorro una zanahoria de su huerta con un moñito.', 'Ռամոնը Սոկոռոյին նվիրում է իր բանջարանոցի գազարը՝ փոքրիկ ժապավենով։', true, 'A Socorro le encanta el regalo y decide guardarlo en la heladera.', 'Սոկոռոն շատ է հավանում նվերը և պահում սառնարանում։', '19:59'],
  ['Luisa nombra a Federico como apoderado de sus acciones en la empresa.', 'Լուիսան Ֆեդերիկոյին է նշանակում իր բաժնետոմսերի լիազոր ներկայացուցիչ։', false, 'Luisa nombra a Ivo como su apoderado, enfureciendo a Federico.', 'Լուիսան Իվոյին է նշանակում, ինչից Ֆեդերիկոն կատաղում է։', '22:07'],
  ['Damián tiene el 20% de las acciones que decide la mayoría en la empresa.', 'Դամիանն ունի 20% բաժնետոմս, որը որոշում է ընկերության մեծամասնությունը։', true, 'Damián le recuerda a Federico que ahora el poder decisivo lo tiene él.', 'Դամիանը հիշեցնում է Ֆեդերիկոյին, որ հիմա վճռորոշ ուժն իրենն է։', '25:15'],
  ['Socorro recupera sus ahorros gracias a la venta organizada por Milagros.', 'Սոկոռոն վերադարձնում է իր խնայողությունները Միլագրոսի կազմակերպած վաճառքի շնորհիվ։', true, 'Las amigas de Luisa compraron los recipientes con entusiasmo.', 'Լուիսայի ընկերուհիները ոգևորությամբ գնեցին ամանները։', '27:12'],
  ['Ramón le dice a Victoria que Mr. Misterio es en realidad Rocky Morgan.', 'Ռամոնը Վիկտորիային ասում է, որ Միստր Միստերիոն իրականում Ռոկի Մորգանն է։', true, 'Asegura que Morgan canta esa canción cada vez que se baña.', 'Վստահեցնում է, որ Մորգանն այդ երգն է երգում ամեն անգամ լողանալիս։', '30:40'],
  ['Ivo pasa la medianoche de Año Nuevo en la bailanta junto a Andrea.', 'Իվոն Ամանորի կեսգիշերն անցկացնում է պարահրապարակում՝ Անդրեայի հետ։', false, 'Mandó a Andrea a su casa diciendo que le dolía la cabeza y fue con Bobby.', 'Նա Անդրեային տուն ուղարկեց՝ ասելով, թե գլուխը ցավում է, և գնաց Բոբիի հետ։', '36:32'],
];

const TF_28: RawTF[] = [
  ['Bobby intenta convencer a Lina de que Ivo está muy interesado en Milagros.', 'Բոբին փորձում է համոզել Լինային, որ Իվոն շատ հետաքրքրված է Միլագրոսով։', true, 'Bobby le asegura que a Ivo le encanta Milagros.', 'Բոբին վստահեցնում է, որ Իվոն պարզապես խելագարվում է Միլագրոսի համար։', '03:20'],
  ['A Luisa le encantan los ruidos de los cohetes de Año Nuevo.', 'Լուիսային շատ են դուր գալիս Ամանորի հրավառության ձայները։', false, 'Dice que parecen bombas y que nunca le gustaron.', 'Ասում է, որ ռումբերի են նման և երբեք չի սիրել դրանք։', '09:16'],
  ['Luisa decide despedir a Milagros al verla llegar vestida de la bailanta.', 'Լուիսան որոշում է ազատել Միլագրոսին՝ տեսնելով նրան պարահրապարակի հագուստով վերադառնալիս։', true, 'Exige ante Angélica que se vaya inmediatamente de la casa.', 'Անխելիկայի առաջ պահանջում է, որ նա անմիջապես հեռանա տնից։', '12:56'],
  ['Milagros se marcha sin decirle nada a Angélica.', 'Միլագրոսը հեռանում է՝ Անխելիկային ոչինչ չասելով։', false, 'Milagros entra a despedirse y le dice con sinceridad que la decepcionó.', 'Միլագրոսը մտնում է հրաժեշտ տալու և անկեղծ ասում է, որ նա իրեն հիասթափեցրեց։', '14:41'],
  ['Milagros recuerda la enseñanza del Padre Manuel: las personas valen por lo que son.', 'Միլագրոսը հիշեցնում է Հայր Մանուելի դասը՝ մարդիկ արժևորվում են նրանով, թե ով են։', true, 'Agrega: "Y no por lo que llevan puesto".', 'Ավելացնում է՝ «Եվ ոչ թե ըստ այն բանի, թե ինչ են հագել»։', '15:06'],
  ['Pablo quiere alquilarle un departamento a Milagros para que pose para su cuadro.', 'Պաբլոն ուզում է Միլագրոսի համար բնակարան վարձել, որ նա բնորդի իր նկարի համար։', true, 'Se lo pide a Bernardo, quien duda que ella acepte.', 'Խնդրում է Բեռնարդոյին, ով կասկածում է, որ նա կընդունի։', '15:52'],
  ['Ripetti le propone a Federico ser candidato a diputado de la Nación.', 'Ռիպետին Ֆեդերիկոյին առաջարկում է դառնալ ազգային պատգամավորության թեկնածու։', true, 'Incluso inventa el eslogan de campaña en el momento.', 'Նույնիսկ տեղում հորինում է քարոզարշավի կարգախոսը։', '19:23'],
  ['Ivo defiende a Milagros asumiendo la culpa delante de Luisa.', 'Իվոն պաշտպանում է Միլագրոսին՝ Լուիսայի առաջ մեղքն իր վրա վերցնելով։', true, 'Asegura que Milagros estuvo con él y evita que la echen.', 'Վստահեցնում է, որ Միլագրոսն իր հետ էր և կանխում է նրա ազատումը։', '21:14'],
  ['Rocky acepta rápidamente que no es Mr. Misterio cuando Victoria lo enfrenta.', 'Ռոկին արագ ընդունում է, որ Միստր Միստերիոն չէ, երբ Վիկտորիան նրան հարցնում է։', false, 'Rocky inventa que la transmisión de la radio "va grabada".', 'Ռոկին հորինում է, թե ռադիոհաղորդումը ձայնագրված է։', '26:58'],
  ['Angélica le presenta a Milagros la obra del poeta español Federico García Lorca.', 'Անխելիկան Միլագրոսին ծանոթացնում է իսպանացի բանաստեղծ Ֆեդերիկո Գարսիա Լորկայի գործին։', true, 'Recita un fragmento de "Doña Rosita la soltera".', 'Ասմունքում է մի հատված «Դոնյա Ռոսիտա միայնակը» պիեսից։', '26:07'],
  ['Después de escuchar a Angélica recitar, Milagros decide que quiere ser actriz.', 'Անխելիկայի ասմունքը լսելուց հետո Միլագրոսը որոշում է, որ ուզում է դերասանուհի դառնալ։', true, 'Bernardo comenta que es muy común en la adolescencia.', 'Բեռնարդոն նշում է, որ պատանեկության տարիքում դա շատ սովորական է։', '30:04'],
  ['Milagros acepta con alegría el departamento que le ofrece Pablo.', 'Միլագրոսը ուրախությամբ ընդունում է Պաբլոյի առաջարկած բնակարանը։', false, 'Lo rechaza con indignación y dice que si se iba volvía al convento.', 'Վրդովված մերժում է և ասում, որ եթե գնար, կվերադառնար վանք։', '31:38'],
  ['Angélica confiesa que le está tomando cariño a Milagros.', 'Անխելիկան խոստովանում է, որ սկսել է կապվել Միլագրոսի հետ։', true, 'Incluso Bernardo admite que Milagros lo hizo reír.', 'Նույնիսկ Բեռնարդոն ընդունում է, որ Միլագրոսն իրեն ծիծաղեցրել է։', '32:40'],
  ['Federico confiesa ante Damián que su hijo con la mucamita realmente nació.', 'Ֆեդերիկոն Դամիանի առաջ խոստովանում է, որ սպասուհուց իր երեխան իրականում ծնվել է։', true, 'Milagros escucha esa frase por la puerta abierta.', 'Միլագրոսը բաց դռնից լսում է այդ խոսքը։', '35:39'],
  ['Milagros ofrece ayudar a Federico a buscar a su hijo perdido.', 'Միլագրոսն առաջարկում է օգնել Ֆեդերիկոյին գտնել իր կորած երեխային։', true, 'Federico acepta emocionado, justo antes de que entre el Padre Manuel.', 'Ֆեդերիկոն հուզված համաձայնում է՝ հենց Հայր Մանուելի մուտքից առաջ։', '39:08'],
];

export const TRUE_FALSE_BY_EPISODE: Record<EpisodeId, TrueFalseQuestion[]> = {
  26: mapTF(26, TF_26),
  27: mapTF(27, TF_27),
  28: mapTF(28, TF_28),
};

// ---------- ¿QUIÉN LO DIJO? (15 per episode = 45 total) ----------
type RawWho = [string, string, CharacterName, CharacterName[], string, string, string];

function mapWho(episodeId: EpisodeId, raw: RawWho[]): WhoSaidItQuestion[] {
  return raw.map((r, i) => ({
    id: `w${episodeId}_${i + 1}`,
    episodeId,
    quoteEs: r[0],
    quoteHy: r[1],
    speaker: r[2],
    options: r[3],
    contextEs: r[4],
    contextHy: r[5],
    time: r[6],
    seconds: toSec(r[6]),
  }));
}

const WHO_26: RawWho[] = [
  ['Necesito hablar con vos.', 'Ես պետք է քեզ հետ խոսեմ։', 'Luisa', ['Luisa', 'Andrea', 'Milagros', 'Angélica'], 'Luisa intenta hablar con Federico sobre la fiesta de los Martínez Guaira.', 'Լուիսան փորձում է խոսել Ֆեդերիկոյի հետ խնջույքի մասին։', '06:27'],
  ['¡Dejá de joder! Con todos los problemas que tengo, ¡vos con esa taradez!', 'Դադարի՛ր նյարդայնացնել։ Այսքան խնդիրների մեջ դու՝ այդ հիմարությա՞մբ։', 'Federico', ['Federico', 'Ivo', 'Bernardo', 'Padre Manuel'], 'Federico rechaza bruscamente la invitación de Luisa.', 'Ֆեդերիկոն կտրուկ մերժում է Լուիսայի խնդրանքը։', '06:42'],
  ['Incorrecto, señor. Su madre está perfectamente cuerda.', 'Սխալ է, պարոն։ Ձեր մայրը միանգամայն առողջ բանականությամբ է։', 'Bernardo', ['Bernardo', 'Federico', 'Ivo', 'Padre Manuel'], 'Bernardo defiende la lucidez de Angélica frente a Federico.', 'Բեռնարդոն Ֆեդերիկոյի առաջ պաշտպանում է Անխելիկայի սթափությունը։', '08:10'],
  ['Yo no puedo vivir con la muerte de este hombre en la conciencia.', 'Ես չեմ կարող ապրել այս մարդու մահը խղճիս վրա պահելով։', 'Ivo', ['Ivo', 'Federico', 'Bernardo', 'Padre Manuel'], 'Ivo se desahoga con su abuela Angélica sobre el accidente en la obra.', 'Իվոն սիրտը բացում է տատիկի առաջ՝ շինհրապարակի վթարի մասին։', '11:06'],
  ['Ya es la hora de su medicamento, señora.', 'Արդեն Ձեր դեղի ժամն է, տիկին։', 'Bernardo', ['Bernardo', 'Lina', 'Milagros', 'Luisa'], 'Bernardo atiende con cuidado a la señora Angélica.', 'Բեռնարդոն հոգատարությամբ հետևում է տիկին Անխելիկային։', '11:32'],
  ['Lo que pasa es que Milagros siempre fue la Cholito para mí.', 'Բանն այն է, որ Միլագրոսը ինձ համար միշտ Չոլիտոն է եղել։', 'Padre Manuel', ['Padre Manuel', 'Ivo', 'Bernardo', 'Federico'], 'El Padre Manuel explica a la Madre Superiora por qué la llama así.', 'Հայր Մանուելը Մայրապետին բացատրում է՝ ինչու է նրան այդպես կոչում։', '12:32'],
  ['Su madre tiene derecho a saber la verdad.', 'Ձեր մայրն իրավունք ունի իմանալու ճշմարտությունը։', 'Bernardo', ['Bernardo', 'Angélica', 'Ivo', 'Luisa'], 'Bernardo enfrenta a Federico pidiéndole honestidad con Angélica.', 'Բեռնարդոն Ֆեդերիկոյից պահանջում է անկեղծ լինել Անխելիկայի հետ։', '14:08'],
  ['Si abrís la boca, te echo a patadas como a un perro de acá.', 'Եթե բերանդ բացես, շան պես ոտքով խփելով կվռնդեմ այստեղից։', 'Federico', ['Federico', 'Luisa', 'Ivo', 'Victoria'], 'Federico amenaza a Bernardo para que guarde silencio.', 'Ֆեդերիկոն սպառնում է Բեռնարդոյին, որ լռի։', '14:12'],
  ['Federico, yo necesito saber la verdad, porque si no me lo decís, voy a seguir más torturada que nunca.', 'Ֆեդերիկո, ես պետք է իմանամ ճշմարտությունը, որովհետև եթե չասես, ավելի տանջված եմ մնալու, քան երբևէ։', 'Angélica', ['Angélica', 'Luisa', 'Victoria', 'Andrea'], 'Angélica entra y exige que le digan qué le ocultan.', 'Անխելիկան ներս է մտնում և պահանջում ասել՝ ինչ են թաքցնում։', '14:39'],
  ['Rosario no llegó a dar a luz. Ella y el bebé murieron antes del parto.', 'Ռոսարիոն չհասցրեց ծննդաբերել։ Նա և երեխան մահացան ծննդաբերությունից առաջ։', 'Federico', ['Federico', 'Bernardo', 'Padre Manuel', 'Ivo'], 'Federico dice esta dura mentira a su madre Angélica.', 'Ֆեդերիկոն այս ծանր սուտն է ասում իր մորը՝ Անխելիկային։', '14:55'],
  ['¡Esto es un suplicio, hermana!', 'Սա իսկական տանջանք է, քույր։', 'Padre Manuel', ['Padre Manuel', 'Bernardo', 'Federico', 'Ivo'], 'El Padre Manuel pierde la paciencia mientras Sor Catalina mastica.', 'Հայր Մանուելը համբերությունը կորցնում է, մինչ Քույր Կատալինան ծամում է։', '16:13'],
  ['El matrimonio no es para mí, no se preocupe, yo no me voy a casar nunca.', 'Ամուսնությունը ինձ համար չէ, մի՛ անհանգստացեք, ես երբեք չեմ ամուսնանա։', 'Milagros', ['Milagros', 'Lina', 'Victoria', 'Andrea'], 'Milagros abre su corazón al Padre Manuel hablando de su madre.', 'Միլագրոսը սիրտը բացում է Հայր Մանուելի առաջ՝ խոսելով իր մոր մասին։', '18:27'],
  ['No tiene nada que ver con la responsabilidad, esto fue una fatalidad.', 'Դա ոչ մի կապ չունի պատասխանատվության հետ, սա դժբախտ պատահար էր։', 'Federico', ['Federico', 'Ivo', 'Bernardo', 'Padre Manuel'], 'Federico intenta justificar la muerte del obrero.', 'Ֆեդերիկոն փորձում է արդարացնել բանվորի մահը։', '21:40'],
  ['Me estuviste engañando durante años.', 'Դու ինձ տարիներ շարունակ խաբել ես։', 'Angélica', ['Angélica', 'Luisa', 'Milagros', 'Andrea'], 'Angélica reprocha a Federico haberle ocultado la supuesta muerte de su nieto.', 'Անխելիկան հանդիմանում է Ֆեդերիկոյին տարիների ստի համար։', '32:19'],
  ['Porque no quiero sentir, me quiero anestesiar para no darme cuenta de la vida terrible que llevo hecha.', 'Որովհետև չեմ ուզում զգալ, ուզում եմ թմրեցնել ինձ, որ չգիտակցեմ, թե ինչ սարսափելի կյանք եմ վարում։', 'Luisa', ['Luisa', 'Angélica', 'Victoria', 'Andrea'], 'Luisa explica a su hermano por qué se refugia en el alcohol.', 'Լուիսան բացատրում է եղբորը՝ ինչու է ապաստան գտնում ալկոհոլի մեջ։', '36:25'],
];

const WHO_27: RawWho[] = [
  ['Padre, usted no va a pretender que yo por un beso me case con ella.', 'Հայր, Դուք չեք պահանջելու, որ ես մեկ համբույրի համար ամուսնանամ նրա հետ։', 'Ivo', ['Ivo', 'Federico', 'Bernardo', 'Milagros'], 'Ivo discute con el Padre Manuel tras el beso en la biblioteca.', 'Իվոն վիճում է Հայր Մանուելի հետ գրադարանի համբույրից հետո։', '03:31'],
  ['Prometeme que no te vas a acercar nunca más a la Cholito.', 'Խոստացիր ինձ, որ այլևս երբեք չես մոտենա Չոլիտոյին։', 'Padre Manuel', ['Padre Manuel', 'Federico', 'Angélica', 'Luisa'], 'El Padre Manuel le pide un juramento solemne a Ivo.', 'Հայր Մանուելը Իվոյից հանդիսավոր երդում է պահանջում։', '05:59'],
  ['¡Flor de beso me dio! ¡Muy, muy lindo beso!', 'Ի՜նչ հրաշալի համբույր տվեց ինձ։ Շատ, շատ գեղեցիկ համբույր։', 'Milagros', ['Milagros', 'Lina', 'Victoria', 'Andrea'], 'Milagros cuenta con entusiasmo el beso de Ivo.', 'Միլագրոսը ոգևորությամբ պատմում է Իվոյի համբույրի մասին։', '04:48'],
  ['Acepto la invitación.', 'Ես ընդունում եմ հրավերը։', 'Andrea', ['Andrea', 'Victoria', 'Luisa', 'Lina'], 'Andrea acepta mudarse a la mansión de los Di Carlo.', 'Անդրեան համաձայնում է տեղափոխվել Դի Կառլոների առանձնատուն։', '09:23'],
  ['Quiero sentirme viva.', 'Ես ուզում եմ ինձ կենդանի զգալ։', 'Angélica', ['Angélica', 'Luisa', 'Milagros', 'Andrea'], 'Angélica explica por qué desea tener más gente cerca en la casa.', 'Անխելիկան բացատրում է՝ ինչու է ուզում ավելի շատ մարդկանցով շրջապատված լինել։', '09:38'],
  ['¿Qué le pasa a la estirada esta?', 'Ի՞նչ է պատահել այս մեծամիտին։', 'Milagros', ['Milagros', 'Lina', 'Victoria', 'Luisa'], 'Milagros comenta sobre Andrea al entrar a la habitación de Angélica.', 'Միլագրոսը մեկնաբանում է Անդրեային՝ Անխելիկայի սենյակ մտնելիս։', '10:08'],
  ['Solo cuando tengo que hacer una promesa.', 'Միայն երբ խոստում պետք է տամ։', 'Ivo', ['Ivo', 'Federico', 'Padre Manuel', 'Bernardo'], 'Ivo le responde a Luisa sobre su visita inesperada a la iglesia.', 'Իվոն պատասխանում է Լուիսային՝ եկեղեցի գնալու մասին։', '12:01'],
  ['Es que no podemos quedarnos con los brazos cruzados, ¿me entiende?', 'Չենք կարող ձեռքներս ծալած նստել, հասկանո՞ւմ եք։', 'Padre Manuel', ['Padre Manuel', 'Bernardo', 'Ivo', 'Federico'], 'El Padre Manuel expresa su angustia a la Madre Superiora.', 'Հայր Մանուելը Մայրապետին է հայտնում իր անհանգստությունը։', '17:11'],
  ['Jamás abandono mi trabajo, Lina.', 'Ես երբեք չեմ լքում իմ աշխատանքը, Լինա։', 'Bernardo', ['Bernardo', 'Federico', 'Padre Manuel', 'Luisa'], 'Bernardo rechaza ir al cine durante su horario laboral.', 'Բեռնարդոն հրաժարվում է աշխատանքային ժամին կինո գնալուց։', '19:38'],
  ['¡No disparaste el arma pero le pusiste la bala!', 'Զենքից չկրակեցիր, բայց փամփուշտը դու դրեցիր։', 'Ivo', ['Ivo', 'Federico', 'Bernardo', 'Milagros'], 'Ivo enfrenta a Federico en la empresa por la muerte del obrero.', 'Իվոն ընկերությունում դիմակայում է Ֆեդերիկոյին բանվորի մահվան համար։', '20:34'],
  ['Voy a nombrar a un apoderado para que me represente con mis acciones en la empresa.', 'Լիազորված ներկայացուցիչ եմ նշանակելու, որ ընկերությունում ներկայացնի իմ բաժնետոմսերը։', 'Luisa', ['Luisa', 'Angélica', 'Andrea', 'Victoria'], 'Luisa sorprende al directorio anunciando que Ivo la representará.', 'Լուիսան զարմացնում է խորհրդին՝ հայտարարելով, որ Իվոն կներկայացնի իրեն։', '21:58'],
  ['Estás mal de la cabeza, el whisky te nubló el cerebro.', 'Խելքդ թռցրել ես, վիսկին մթագնել է ուղեղդ։', 'Federico', ['Federico', 'Ivo', 'Bernardo', 'Luisa'], 'Federico explota cuando Luisa nombra a Ivo su apoderado.', 'Ֆեդերիկոն կատաղում է, երբ Լուիսան Իվոյին է նշանակում լիազոր ներկայացուցիչ։', '22:13'],
  ['Yo siempre meto la pata, perdóneme, doñita.', 'Ես միշտ սխալ եմ անում, ներեցեք ինձ, տիկին ջան։', 'Milagros', ['Milagros', 'Lina', 'Victoria', 'Andrea'], 'Milagros se disculpa con Angélica tras el revuelo con las amigas de Luisa.', 'Միլագրոսը ներողություն է խնդրում Անխելիկայից՝ Լուիսայի ընկերուհիների հետ եղած պատմությունից հետո։', '29:13'],
  ['Canta muy bien este Mr. Misterio... y está enamorado de mí.', 'Շատ լավ է երգում այս Միստր Միստերիոն... և սիրահարված է ինձ։', 'Victoria', ['Victoria', 'Andrea', 'Lina', 'Luisa'], 'Victoria escucha el casete ilusionada creyendo que es su chofer.', 'Վիկտորիան ոգևորված լսում է կասետը՝ կարծելով, որ վարորդն է։', '31:30'],
  ['Feliz año, rubio.', 'Շնորհավոր Նոր տարի, շիկահե՛ր։', 'Milagros', ['Milagros', 'Andrea', 'Lina', 'Victoria'], 'Milagros saluda a Ivo al encontrarse en la bailanta en Año Nuevo.', 'Միլագրոսը ողջունում է Իվոյին Ամանորի գիշերը պարահրապարակում հանդիպելիս։', '37:49'],
];

const WHO_28: RawWho[] = [
  ['Sos mi amiga, no me traiciones más.', 'Դու իմ ընկերուհին ես, ինձ այլևս մի՛ դավաճանիր։', 'Milagros', ['Milagros', 'Lina', 'Victoria', 'Andrea'], 'Milagros le reprocha a Lina sus enredos en la bailanta.', 'Միլագրոսը հանդիմանում է Լինային պարահրապարակում եղած խառնաշփոթի համար։', '10:06'],
  ['Esta mujer se tiene que ir inmediatamente de aquí. Esta es una casa de familia.', 'Այս կինը անհապաղ պետք է հեռանա այստեղից։ Սա ընտանեկան տուն է։', 'Luisa', ['Luisa', 'Angélica', 'Victoria', 'Andrea'], 'Luisa despide furiosa a Milagros al verla llegar de la bailanta.', 'Լուիսան կատաղած ազատում է Միլագրոսին պարահրապարակից վերադառնալիս։', '12:56'],
  ['Sí, me siento reculpable.', 'Այո, ինձ շատ մեղավոր եմ զգում։', 'Lina', ['Lina', 'Milagros', 'Victoria', 'Andrea'], 'Lina sufre porque a Milagros la echaron y a ella no la vieron volver.', 'Լինան վշտանում է, որովհետև Միլագրոսին վռնդեցին, իսկ իրեն չտեսան։', '13:43'],
  ['Pero yo creía que usted era diferente.', 'Բայց ես կարծում էի, որ դուք ուրիշ եք։', 'Milagros', ['Milagros', 'Lina', 'Luisa', 'Andrea'], 'Milagros le habla con franqueza a Angélica al despedirse.', 'Միլագրոսը հրաժեշտ տալիս անկեղծորեն խոսում է Անխելիկայի հետ։', '14:52'],
  ['Y no por lo que llevan puesto.', 'Եվ ոչ թե ըստ այն բանի, թե ինչ են հագել։', 'Milagros', ['Milagros', 'Angélica', 'Padre Manuel', 'Bernardo'], 'Milagros defiende su dignidad citando las palabras del Padre Manuel.', 'Միլագրոսը պաշտպանում է իր արժանապատվությունը՝ մեջբերելով Հայր Մանուելին։', '15:06'],
  ['No, no, eso no es posible, señor, esa chica es muy orgullosa, no va a aceptar.', 'Ոչ, ոչ, դա անհնար է, պարոն, այդ աղջիկը շատ հպարտ է, չի ընդունի։', 'Bernardo', ['Bernardo', 'Federico', 'Ivo', 'Padre Manuel'], 'Bernardo advierte a Pablo que Milagros rechazará el departamento.', 'Բեռնարդոն զգուշացնում է Պաբլոյին, որ Միլագրոսը կմերժի բնակարանը։', '15:59'],
  ['Si la echás, sos injusta. Fue mi culpa, punto y aparte.', 'Եթե վռնդես նրան, անարդար ես։ Իմ մեղքն էր, և վերջ։', 'Ivo', ['Ivo', 'Federico', 'Bernardo', 'Angélica'], 'Ivo frena a Luisa y evita el despido de Milagros.', 'Իվոն կանգնեցնում է Լուիսային և կանխում Միլագրոսի ազատումը։', '21:12'],
  ['Tenés que estar re contenta vos, porque Ivo te defendió.', 'Դու պետք է շատ ուրախ լինես, որովհետև Իվոն քեզ պաշտպանեց։', 'Lina', ['Lina', 'Milagros', 'Victoria', 'Angélica'], 'Lina intenta animar a Milagros después de la escena con Luisa.', 'Լինան փորձում է ուրախացնել Միլագրոսին Լուիսայի հետ տեսարանից հետո։', '22:24'],
  ['Te voy a presentar a un gran poeta español, Federico García Lorca.', 'Քեզ ներկայացնելու եմ մեծ իսպանացի բանաստեղծ Ֆեդերիկո Գարսիա Լորկային։', 'Angélica', ['Angélica', 'Luisa', 'Bernardo', 'Padre Manuel'], 'Angélica acerca la poesía española a Milagros.', 'Անխելիկան Միլագրոսին ծանոթացնում է իսպանական պոեզիային։', '26:07'],
  ['¡Deje de decir idioteces y lléveme a la radio ahora mismo que quiero conocer a ese hombre!', 'Դադարեցրեք հիմարություններ ասելը և հենց հիմա տարեք ինձ ռադիոկայան, ուզում եմ ծանոթանալ այդ տղամարդու հետ։', 'Victoria', ['Victoria', 'Andrea', 'Luisa', 'Lina'], 'Victoria descubre el engaño de Rocky en el auto.', 'Վիկտորիան մեքենայում բացահայտում է Ռոկիի խաբեությունը։', '27:00'],
  ['Mire, me puso la piel de gallina. Lorca no ha tenido mejor intérprete para su Doña Rosita.', 'Նայեք, փշաքաղվեցի։ Լորկան իր Դոնյա Ռոսիտայի համար ավելի լավ դերակատար չի ունեցել։', 'Bernardo', ['Bernardo', 'Federico', 'Ivo', 'Padre Manuel'], 'Bernardo aplaude emocionado la declamación de Angélica.', 'Բեռնարդոն հուզված ծափահարում է Անխելիկայի ասմունքին։', '28:04'],
  ['Yo quiero ser actriz.', 'Ես ուզում եմ դերասանուհի դառնալ։', 'Milagros', ['Milagros', 'Victoria', 'Lina', 'Andrea'], 'Milagros queda fascinada con la actuación de Angélica.', 'Միլագրոսը հմայված է Անխելիկայի խաղով։', '30:04'],
  ['Lo más curioso es que le estoy tomando cariño a esa mocosita.', 'Ամենազարմանալին այն է, որ կապվում եմ այդ փոքրիկի հետ։', 'Angélica', ['Angélica', 'Luisa', 'Bernardo', 'Victoria'], 'Angélica le confiesa a Bernardo su afecto creciente por Milagros.', 'Անխելիկան Բեռնարդոյին խոստովանում է իր աճող սերը Միլագրոսի հանդեպ։', '32:40'],
  ['Si hay algún peligro yo la traigo para acá, aunque sea de los pelos.', 'Եթե որևէ վտանգ լինի, ես նրան այստեղ կբերեմ, թեկուզ մազերից բռնած։', 'Padre Manuel', ['Padre Manuel', 'Federico', 'Bernardo', 'Ivo'], 'El Padre Manuel bromea con preocupación ante la Madre Superiora.', 'Հայր Մանուելը անհանգիստ կատակում է Մայրապետի առաջ։', '34:01'],
  ['¿Y qué pasa cuando alguien le quita la razón de su vida, señor?', 'Իսկ ի՞նչ է լինում, երբ ինչ-որ մեկը խլում է նրա կյանքի իմաստը, պարոն։', 'Milagros', ['Milagros', 'Angélica', 'Luisa', 'Lina'], 'Milagros conmueve a Federico tras enterarse de que su hijo nació.', 'Միլագրոսը հուզում է Ֆեդերիկոյին՝ իմանալով, որ նրա երեխան ծնվել է։', '37:05'],
];

export const WHO_SAID_IT_BY_EPISODE: Record<EpisodeId, WhoSaidItQuestion[]> = {
  26: mapWho(26, WHO_26),
  27: mapWho(27, WHO_27),
  28: mapWho(28, WHO_28),
};

// ---------- COMPLETA LA FRASE (15 per episode = 45 total) ----------
type RawFill = [string, string, string, string[], string, string, string];

function mapFill(episodeId: EpisodeId, raw: RawFill[]): FillBlankQuestion[] {
  return raw.map((r, i) => ({
    id: `f${episodeId}_${i + 1}`,
    episodeId,
    sentenceWithBlank: r[0],
    fullSentenceEs: r[1],
    sentenceHy: r[2],
    options: r[3],
    correctAnswer: r[4],
    hintHy: r[5],
    time: r[6],
    seconds: toSec(r[6]),
  }));
}

const FILL_26: RawFill[] = [
  ['Necesito ______ con vos.', 'Necesito hablar con vos.', 'Ես պետք է քեզ հետ խոսեմ։', ['hablar', 'comer', 'dormir', 'viajar'], 'hablar', 'խոսել', '06:27'],
  ['Su madre tiene ______ a saber la verdad.', 'Su madre tiene derecho a saber la verdad.', 'Ձեր մայրն իրավունք ունի իմանալու ճշմարտությունը։', ['derecho', 'miedo', 'tiempo', 'sueño'], 'derecho', 'իրավունք', '14:08'],
  ['Pero tampoco voy a permitir que me ______.', 'Pero tampoco voy a permitir que me humilles.', 'Բայց նաև թույլ չեմ տա, որ ինձ նվաստացնես։', ['humilles', 'llames', 'ayudes', 'esperes'], 'humilles', 'նվաստացնես', '06:01'],
  ['Yo nunca le dije que usted era el ______.', 'Yo nunca le dije que usted era el culpable.', 'Ես Ձեզ երբեք չեմ ասել, որ Դուք եք մեղավորը։', ['culpable', 'médico', 'hermano', 'vecino'], 'culpable', 'մեղավորը', '07:20'],
  ['Su madre está perfectamente ______.', 'Su madre está perfectamente cuerda.', 'Ձեր մայրը միանգամայն առողջ բանականությամբ է։', ['cuerda', 'cansada', 'triste', 'sola'], 'cuerda', 'առողջ բանականությամբ', '08:10'],
  ['Yo no puedo vivir con la muerte de este hombre en la ______.', 'Yo no puedo vivir con la muerte de este hombre en la conciencia.', 'Ես չեմ կարող ապրել այս մարդու մահը խղճիս վրա պահելով։', ['conciencia', 'ventana', 'cocina', 'ciudad'], 'conciencia', 'խիղճ', '11:06'],
  ['Bueno, que el hábito no hace al ______.', 'Bueno, que el hábito no hace al monje.', 'Դե, սքեմը վանականին չի դարձնում վանական։', ['monje', 'padre', 'rey', 'amigo'], 'monje', 'վանական', '12:39'],
  ['¿Qué es lo que me están ______?', '¿Qué es lo que me están ocultando?', 'Ի՞նչ եք ինձանից թաքցնում։', ['ocultando', 'cocinando', 'regalando', 'cantando'], 'ocultando', 'թաքցնում', '14:20'],
  ['No te ______ a decírsela.', 'No te atrevas a decírsela.', 'Չհամարձակվես նրան ասել։', ['atrevas', 'olvides', 'quedes', 'sientes'], 'atrevas', 'համարձակվես', '14:10'],
  ['Pero yo no digo para siempre, digo por ______.', 'Pero yo no digo para siempre, digo por ahora.', 'Բայց ես չեմ ասում ընդմիշտ, ասում եմ՝ առայժմ։', ['ahora', 'ayer', 'mañana', 'noche'], 'ahora', 'առայժմ', '17:41'],
  ['No me quiero casar, no me quiero ______.', 'No me quiero casar, no me quiero enamorar.', 'Չեմ ուզում ամուսնանալ, չեմ ուզում սիրահարվել։', ['enamorar', 'levantar', 'despertar', 'trabajar'], 'enamorar', 'սիրահարվել', '18:38'],
  ['No tiene nada que ______ con la responsabilidad.', 'No tiene nada que ver con la responsabilidad.', 'Դա ոչ մի կապ չունի պատասխանատվության հետ։', ['ver', 'ser', 'dar', 'ir'], 'ver', 'կապ ունենալ (tener que ver)', '21:40'],
  ['Me estuviste ______ durante años.', 'Me estuviste engañando durante años.', 'Դու ինձ տարիներ շարունակ խաբել ես։', ['engañando', 'esperando', 'llamando', 'ayudando'], 'engañando', 'խաբելով', '32:19'],
  ['Te juro que me ______ de haberte dicho la verdad.', 'Te juro que me arrepiento de haberte dicho la verdad.', 'Երդվում եմ՝ զղջում եմ, որ քեզ ճշմարտությունն ասացի։', ['arrepiento', 'alegro', 'olvido', 'acuerdo'], 'arrepiento', 'զղջում եմ', '32:37'],
  ['No tenés la ______, ¿entendés?', 'No tenés la culpa, ¿entendés?', 'Դու մեղավոր չես, հասկանո՞ւմ ես։', ['culpa', 'llave', 'carta', 'mesa'], 'culpa', 'մեղք', '34:13'],
];

const FILL_27: RawFill[] = [
  ['Acepto la ______.', 'Acepto la invitación.', 'Ես ընդունում եմ հրավերը։', ['invitación', 'canción', 'reunión', 'cancela'], 'invitación', 'հրավերը', '09:23'],
  ['Quiero sentirme ______.', 'Quiero sentirme viva.', 'Ես ուզում եմ ինձ կենդանի զգալ։', ['viva', 'lejos', 'tarde', 'pobre'], 'viva', 'կենդանի', '09:38'],
  ['No le quiero ______ el respeto.', 'No le quiero faltar el respeto.', 'Չեմ ուզում անհարգալից լինել Ձեր նկատմամբ։', ['faltar', 'pedir', 'dar', 'llevar'], 'faltar', 'անհարգալից լինել (faltar el respeto)', '03:19'],
  ['Prometeme que no te vas a ______ nunca más a la Cholito.', 'Prometeme que no te vas a acercar nunca más a la Cholito.', 'Խոստացիր ինձ, որ այլևս երբեք չես մոտենա Չոլիտոյին։', ['acercar', 'escribir', 'olvidar', 'quedar'], 'acercar', 'մոտենալ', '05:59'],
  ['Te quiero viviendo en esta mansión ______ antes.', 'Te quiero viviendo en esta mansión cuanto antes.', 'Քեզ ուզում եմ որքան հնարավոր է շուտ ապրելով այս առանձնատանը։', ['cuanto', 'tanto', 'mucho', 'poco'], 'cuanto', 'որքան հնարավոր է շուտ (cuanto antes)', '09:28'],
  ['Podría ______ este fin de semana largo.', 'Podría aprovechar este fin de semana largo.', 'Կարող էի օգտվել այս երկար հանգստյան օրերից։', ['aprovechar', 'olvidar', 'vender', 'cerrar'], 'aprovechar', 'օգտվել հնարավորությունից', '09:41'],
  ['¿Te das ______ de que vamos a estar tan cerquita?', '¿Te das cuenta de que vamos a estar tan cerquita?', 'Գիտակցո՞ւմ ես, որ այսքան մոտիկ ենք լինելու։', ['cuenta', 'vuelta', 'prisa', 'mano'], 'cuenta', 'գիտակցել (darse cuenta)', '11:03'],
  ['Solo cuando tengo que hacer una ______.', 'Solo cuando tengo que hacer una promesa.', 'Միայն երբ խոստում պետք է տամ։', ['promesa', 'comida', 'pregunta', 'fiesta'], 'promesa', 'խոստում', '12:01'],
  ['Es que no podemos quedarnos con los brazos ______.', 'Es que no podemos quedarnos con los brazos cruzados.', 'Չենք կարող ձեռքներս ծալած նստել։', ['cruzados', 'abiertos', 'largos', 'cansados'], 'cruzados', 'ձեռքները ծալած', '17:11'],
  ['Jamás abandono mi ______, Lina.', 'Jamás abandono mi trabajo, Lina.', 'Ես երբեք չեմ լքում իմ աշխատանքը, Լինա։', ['trabajo', 'cuarto', 'libro', 'jardín'], 'trabajo', 'աշխատանք', '19:38'],
  ['Voy a nombrar a un ______ para que me represente.', 'Voy a nombrar a un apoderado para que me represente.', 'Լիազորված ներկայացուցիչ եմ նշանակելու, որ ինձ ներկայացնի։', ['apoderado', 'cocinero', 'chofer', 'vecino'], 'apoderado', 'լիազոր ներկայացուցիչ', '21:58'],
  ['Yo siempre meto la ______, perdóneme, doñita.', 'Yo siempre meto la pata, perdóneme, doñita.', 'Ես միշտ սխալ եմ անում, ներեցեք ինձ, տիկին ջան։', ['pata', 'mano', 'cara', 'mesa'], 'pata', 'սխալվել (meter la pata)', '29:13'],
  ['Hay que ______ por una vida nueva y un año nuevo.', 'Hay que brindar por una vida nueva y un año nuevo.', 'Պետք է բաժակ բարձրացնել նոր կյանքի և նոր տարվա համար։', ['brindar', 'llorar', 'esperar', 'correr'], 'brindar', 'բաժակ բարձրացնել', '33:36'],
  ['¿Por qué no te ______ conmigo a la bailanta?', '¿Por qué no te venís conmigo a la bailanta?', 'Ինչո՞ւ ինձ հետ չես գալիս պարահրապարակ։', ['venís', 'comés', 'sabés', 'vivís'], 'venís', 'գալիս ես (voseo)', '34:43'],
  ['No sabía que te iba a ______ acá.', 'No sabía que te iba a encontrar acá.', 'Չգիտեի, որ քեզ այստեղ կհանդիպեմ։', ['encontrar', 'olvidar', 'pagar', 'dejar'], 'encontrar', 'հանդիպել / գտնել', '37:33'],
];

const FILL_28: RawFill[] = [
  ['Pero yo creía que usted era ______.', 'Pero yo creía que usted era diferente.', 'Բայց ես կարծում էի, որ դուք ուրիշ եք։', ['diferente', 'temprano', 'fácil', 'rápido'], 'diferente', 'ուրիշ / տարբեր', '14:52'],
  ['Y no por lo que llevan ______.', 'Y no por lo que llevan puesto.', 'Եվ ոչ թե ըստ այն բանի, թե ինչ են հագել։', ['puesto', 'hecho', 'dicho', 'visto'], 'puesto', 'հագած (llevar puesto)', '15:06'],
  ['Sos mi amiga, no me ______ más.', 'Sos mi amiga, no me traiciones más.', 'Դու իմ ընկերուհին ես, ինձ այլևս մի՛ դավաճանիր։', ['traiciones', 'llames', 'busques', 'esperes'], 'traiciones', 'դավաճանես', '10:06'],
  ['Siete, nueve, ocho, veintitrés, me da lo ______.', 'Siete, nueve, ocho, veintitrés, me da lo mismo.', 'Յոթ, ինը, ութ, քսաներեք՝ ինձ համար միևնույն է։', ['mismo', 'mejor', 'peor', 'igual'], 'mismo', 'միևնույն է (me da lo mismo)', '13:22'],
  ['Me vine a ______.', 'Me vine a despedir.', 'Եկա հրաժեշտ տալու։', ['despedir', 'dormir', 'cantar', 'leer'], 'despedir', 'հրաժեշտ տալ', '14:27'],
  ['Usted me ______ a mí.', 'Usted me decepcionó a mí.', 'Դուք ինձ հիասթափեցրիք։', ['decepcionó', 'regaló', 'ayudó', 'saludó'], 'decepcionó', 'հիասթափեցրիք', '14:41'],
  ['Esa chica es muy ______, no va a aceptar.', 'Esa chica es muy orgullosa, no va a aceptar.', 'Այդ աղջիկը շատ հպարտ է, չի ընդունի։', ['orgullosa', 'tranquila', 'silenciosa', 'alta'], 'orgullosa', 'հպարտ', '15:59'],
  ['Nunca es ______, feliz año.', 'Nunca es tarde, feliz año.', 'Երբեք ուշ չէ, շնորհավոր Նոր տարի։', ['tarde', 'pronto', 'lejos', 'cerca'], 'tarde', 'ուշ', '16:52'],
  ['Si la echás, sos ______.', 'Si la echás, sos injusta.', 'Եթե վռնդես նրան, անարդար ես։', ['injusta', 'feliz', 'nueva', 'amiga'], 'injusta', 'անարդար', '21:12'],
  ['Porque este Ramón no sabe ______ un secreto.', 'Porque este Ramón no sabe guardar un secreto.', 'Որովհետև այս Ռամոնը գաղտնիք պահել չգիտի։', ['guardar', 'romper', 'pagar', 'leer'], 'guardar', 'պահել', '24:58'],
  ['Mire, me puso la piel de ______.', 'Mire, me puso la piel de gallina.', 'Նայեք, փշաքաղվեցի։', ['gallina', 'rosa', 'oro', 'plata'], 'gallina', 'փշաքաղվել (piel de gallina)', '28:04'],
  ['Ah, es tan triste vivir sin ______.', 'Ah, es tan triste vivir sin esperanza.', 'Ախ, այնքան տխուր է ապրել առանց հույսի։', ['esperanza', 'música', 'lluvia', 'ropa'], 'esperanza', 'հույս', '28:21'],
  ['Lo más curioso es que le estoy tomando ______ a esa mocosita.', 'Lo más curioso es que le estoy tomando cariño a esa mocosita.', 'Ամենազարմանալին այն է, որ կապվում եմ այդ փոքրիկի հետ։', ['cariño', 'miedo', 'frío', 'tiempo'], 'cariño', 'կապվածություն / սեր', '32:40'],
  ['¿Y qué pasa cuando alguien le quita la ______ de su vida, señor?', '¿Y qué pasa cuando alguien le quita la razón de su vida, señor?', 'Իսկ ի՞նչ է լինում, երբ ինչ-որ մեկը խլում է նրա կյանքի իմաստը, պարոն։', ['razón', 'casa', 'voz', 'flor'], 'razón', 'իմաստ / պատճառ', '37:05'],
  ['Déjeme ______ por usted y por él.', 'Déjeme ayudarlo por usted y por él.', 'Թույլ տվեք օգնեմ Ձեզ՝ և՛ Ձեր, և՛ նրա համար։', ['ayudarlo', 'olvidarlo', 'dejarlo', 'cerrarlo'], 'ayudarlo', 'օգնել նրան', '39:08'],
];

export const FILL_BLANK_BY_EPISODE: Record<EpisodeId, FillBlankQuestion[]> = {
  26: mapFill(26, FILL_26),
  27: mapFill(27, FILL_27),
  28: mapFill(28, FILL_28),
};
