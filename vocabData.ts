import type { EpisodeId, VocabItem } from './types';

type RawVocab = [
  string, // es
  string, // hy
  string, // explanationEs
  string, // explanationHy
  string, // exampleEs
  string, // exampleHy
  string, // time
  string  // category
];

function mapVocab(episodeId: EpisodeId, raw: RawVocab[]): VocabItem[] {
  return raw.map((r, i) => {
    const [m, s] = r[6].split(':').map(Number);
    return {
      id: `v${episodeId}_${i + 1}`,
      episodeId,
      es: r[0],
      hy: r[1],
      explanationEs: r[2],
      explanationHy: r[3],
      exampleEs: r[4],
      exampleHy: r[5],
      time: r[6],
      seconds: (m || 0) * 60 + (s || 0),
      category: r[7],
    };
  });
}

const VOCAB_26_RAW: RawVocab[] = [
  ['Tener la culpa', 'մեղավոր լինել', 'Ser responsable de algo negativo o de un error.', 'Պատասխանատու կամ մեղավոր լինել որևէ սխալի համար։', 'No tenés la culpa, ¿entendés?', 'Դու մեղավոր չես, հասկանո՞ւմ ես։', '34:13', 'Expresión'],
  ['Tener derecho a', 'իրավունք ունենալ', 'Poseer la legitimidad moral o legal para algo.', 'Բարոյական կամ օրինական իրավունք ունենալ մի բանի։', 'Su madre tiene derecho a saber la verdad.', 'Ձեր մայրն իրավունք ունի իմանալու ճշմարտությունը։', '14:08', 'Expresión'],
  ['Engañar', 'խաբել', 'Hacer creer a alguien algo que no es verdad.', 'Մեկին ստի մեջ պահել կամ մոլորեցնել։', 'Me estuviste engañando durante años.', 'Դու ինձ տարիներ շարունակ խաբել ես։', '32:19', 'Verbo'],
  ['Arrepentirse', 'զղջալ', 'Sentir pesar por algo que se hizo o se dijo.', 'Ափսոսալ կամ զղջալ արածի ու ասածի համար։', 'Te juro que me arrepiento de haberte dicho la verdad.', 'Երդվում եմ՝ զղջում եմ, որ քեզ ճշմարտությունն ասացի։', '32:37', 'Verbo'],
  ['Enamorarse', 'սիրահարվել', 'Empezar a sentir amor romántico por alguien.', 'Սկսել սիրել ինչ-որ մեկին։', '¿Para qué me voy a enamorar yo?', 'Ինչի՞ համար եմ ես սիրահարվելու։', '18:46', 'Verbo'],
  ['Darse cuenta', 'գիտակցել', 'Percibir o comprender claramente una realidad.', 'Հստակ հասկանալ կամ գիտակցել իրականությունը։', 'Para no darme cuenta de la vida terrible que llevo hecha.', 'Որ չգիտակցեմ, թե ինչ սարսափելի կյանք եմ վարում։', '36:29', 'Expresión'],
  ['Por ahora', 'առայժմ', 'Hasta este momento; temporalmente.', 'Այս պահի դրությամբ, ժամանակավորապես։', 'Pero yo no digo para siempre, digo por ahora.', 'Բայց ես չեմ ասում ընդմիշտ, ասում եմ՝ առայժմ։', '17:41', 'Expresión'],
  ['No tiene nada que ver', 'դա ոչ մի կապ չունի', 'No guarda relación con otro asunto.', 'Որևէ առնչություն չունի այլ հարցի հետ։', 'No tiene nada que ver con la responsabilidad, esto fue una fatalidad.', 'Դա ոչ մի կապ չունի պատասխանատվության հետ, սա դժբախտ պատահար էր։', '21:40', 'Expresión'],
  ['Humillar', 'նվաստացնել', 'Herir el amor propio o la dignidad de alguien.', 'Վիրավորել մեկի արժանապատվությունը։', 'Pero tampoco voy a permitir que me humilles.', 'Բայց նաև թույլ չեմ տա, որ ինձ նվաստացնես։', '06:01', 'Verbo'],
  ['Resolver', 'լուծել', 'Encontrar solución a un problema o duda.', 'Գտնել որևէ խնդրի լուծումը։', 'Es que yo necesito resolver algo, ¿sabés?', 'Պարզապես ես պետք է մի բան լուծեմ, գիտե՞ս։', '06:31', 'Verbo'],
  ['Quilombo', 'խառնաշփոթ (արգ.)', 'Argentinismo coloquial para lío, desorden o problema grande.', 'Արգենտինյան խոսակցական բառ՝ մեծ խառնաշփոթ կամ խնդիր։', 'Porque se armó un quilombo...', 'Որովհետև մեծ խառնաշփոթ ստեղծվեց...', '04:51', 'Argentinismo'],
  ['Taradez', 'հիմարություն (արգ.)', 'Tontería o asunto sin importancia en el habla rioplatense.', 'Անհեթեթություն կամ անկարևոր բան (արգենտիներեն)։', 'Con todos los problemas que tengo, ¡vos con esa taradez!', 'Այսքան խնդիրների մեջ դու՝ այդ հիմարությա՞մբ։', '06:42', 'Argentinismo'],
  ['Alterarse', 'հուզվել / բարկանալ', 'Perder la calma o ponerse muy nervioso.', 'Կորցնել հանգստությունը կամ նյարդայնանալ։', 'Bueno, no se altere, señor.', 'Լավ, մի՛ հուզվեք, պարոն։', '07:16', 'Verbo'],
  ['Cuerdo / cuerda', 'առողջ բանականությամբ', 'Que está en su sano juicio.', 'Առողջ մտքով, բանական։', 'Su madre está perfectamente cuerda.', 'Ձեր մայրը միանգամայն առողջ բանականությամբ է։', '08:10', 'Adjetivo'],
  ['Conciencia', 'խիղճ', 'Sentido moral interno sobre lo bueno y lo malo.', 'Ներքին բարոյական զգացում՝ բարու և չարի մասին։', 'Yo no puedo vivir con la muerte de este hombre en la conciencia.', 'Ես չեմ կարող ապրել այս մարդու մահը խղճիս վրա պահելով։', '11:06', 'Sustantivo'],
  ['Denuncia', 'բողոք / հայց', 'Acusación formal ante la justicia o la policía.', 'Պաշտոնական բողոք ոստիկանություն կամ դատարան։', 'Hago la denuncia y lo meto preso a papá.', 'Բողոք կգրեմ ու հայրիկին բանտ կգցեմ։', '10:49', 'Sustantivo'],
  ['El hábito no hace al monje', 'հագուստը մարդուն չի բնորոշում', 'Refrán: la apariencia externa no define el valor real de una persona.', 'Առած՝ արտաքին տեսքը չի որոշում մարդու էությունը։', 'Bueno, que el hábito no hace al monje.', 'Դե, սքեմը վանականին չի դարձնում վանական։', '12:39', 'Refrán'],
  ['Aquejar', 'տանջել / անհանգստացնել', 'Causar sufrimiento físico o moral a alguien.', 'Հոգեկան կամ ֆիզիկական ցավ պատճառել։', 'Yo creo que lo que más aqueja a su madre es esta cruel esperanza.', 'Կարծում եմ՝ Ձեր մորն ամենաշատը տանջում է այս դաժան հույսը։', '13:55', 'Verbo'],
  ['Ilusión', 'հույս / պատրանք', 'Esperanza viva o sueño que anima a alguien.', 'Վառ հույս կամ երազանք, որ ուժ է տալիս մարդուն։', 'Prefiero que siga con esta ilusión, la pobre.', 'Նախընտրում եմ, որ խեղճը մնա այս պատրանքով։', '14:05', 'Sustantivo'],
  ['Atreverse', 'համարձակվել', 'Tener valor o audacia para hacer algo.', 'Համարձակություն ունենալ որևէ բան անելու։', 'No te atrevas a decírsela.', 'Չհամարձակվես նրան ասել։', '14:10', 'Verbo'],
  ['Ocultar', 'թաքցնել', 'Esconder algo para que otros no lo sepan.', 'Գաղտնի պահել, չբացահայտել։', '¿Qué es lo que me están ocultando?', 'Ի՞նչ եք ինձանից թաքցնում։', '14:20', 'Verbo'],
  ['Exigir', 'պահանջել', 'Pedir algo con firmeza y autoridad.', 'Խիստ և վճռական կերպով պահանջել։', 'Si ustedes saben algo que yo ignoro, yo exijo saberlo.', 'Եթե դուք մի բան գիտեք, որ ես չգիտեմ, պահանջում եմ իմանալ։', '14:35', 'Verbo'],
  ['Dar a luz', 'ծննդաբերել', 'Parir, tener un hijo.', 'Երեխա ունենալ, ծննդաբերել։', 'Rosario no llegó a dar a luz.', 'Ռոսարիոն չհասցրեց ծննդաբերել։', '14:55', 'Expresión'],
  ['Suplicio', 'տանջանք', 'Gran sufrimiento o prueba de paciencia extrema.', 'Ծանր տանջանք կամ մեծ փորձություն։', '¡Esto es un suplicio, hermana!', 'Սա իսկական տանջանք է, քույր։', '16:13', 'Sustantivo'],
  ['Descomponerse', 'վատանալ (առողջությամբ)', 'Sentirse mal repentinamente, marearse o sufrir un bajón físico.', 'Հանկարծակի ինքնազգացողությունը վատանալ։', 'Se descompuso, pero ya está por llegar el doctor Arellano.', 'Ինքնազգացողությունը վատացավ, բայց բժիշկ Արեյանոն արդեն գալիս է։', '17:15', 'Verbo'],
  ['Coincidir', 'համաձայնել / համընկնել', 'Estar de acuerdo dos o más personas en una opinión.', 'Նույն կարծիքին գալ։', 'Y coincidimos los dos en que lo mejor sería que vuelvas al convento.', 'Եվ երկուսս էլ համաձայնեցինք, որ ամենալավը կլինի՝ վերադառնաս վանք։', '17:52', 'Verbo'],
  ['Confianza', 'վստահություն', 'Seguridad y fe en la honestidad de otra persona.', 'Հավատ ու վստահություն մեկի ազնվության հանդեպ։', '¿Usted no me tiene confianza a mí?', 'Դուք ինձ չե՞ք վստահում։', '18:09', 'Sustantivo'],
  ['Chabón / chabones', 'տղա / տղամարդիկ (արգ.)', 'Palabra muy usada en Argentina para referirse a chicos o tipos.', 'Արգենտինայում շատ տարածված խոսակցական բառ՝ տղա, տղամարդ։', 'Pero los chabones lejos, bien lejos.', 'Բայց տղամարդիկ՝ հեռու, շատ հեռու։', '18:34', 'Argentinismo'],
  ['Abandonar', 'լքել', 'Dejar sola o desamparada a una persona.', 'Մենակ թողնել կամ հեռանալ մեկից։', 'Para que me abandonen, que me dejen sola con mi hijo.', 'Որ ինձ լքեն, թողնեն մենակ երեխայիս հետ։', '18:52', 'Verbo'],
  ['Disgusto', 'վրդովմունք / վիշտ', 'Contrariedad, enojo o pena fuerte.', 'Ուժեղ անհանգստություն, նեղություն։', 'No puede tener disgustos, ningún tipo de disgustos.', 'Նա չի կարող վրդովմունքներ ունենալ, ոչ մի տեսակի անհանգստություն։', '19:44', 'Sustantivo'],
  ['Fatalidad', 'դժբախտ պատահար', 'Desgracia inevitable atribuida al destino.', 'Անխուսափելի դժբախտություն։', 'Gracias a Dios que existe la fatalidad.', 'Փառք Աստծո, որ գոյություն ունի դժբախտ պատահարը։', '21:48', 'Sustantivo'],
  ['Velorio', 'հոգեհանգիստ', 'Ceremonia en la que se vela a una persona fallecida.', 'Հանգուցյալին հրաժեշտ տալու արարողություն։', 'Fue al velorio del obrero.', 'Գնաց բանվորի հոգեհանգստին։', '22:17', 'Sustantivo'],
  ['Obrero', 'բանվոր', 'Trabajador manual, especialmente de la construcción.', 'Ֆիզիկական աշխատանք կատարող, հատկապես շինարար։', 'Pero yo también fui al velorio del obrero.', 'Բայց ես էլ գնացի բանվորի հոգեհանգստին։', '22:20', 'Sustantivo'],
  ['Elogio', 'գովեստ', 'Alabanza o reconocimiento positivo hacia alguien.', 'Դրական գնահատական կամ գովասանք։', 'Un elogio de tu parte me puede llegar a matar.', 'Քո կողմից գովեստը կարող է ինձ սպանել։', '30:21', 'Sustantivo'],
  ['Pálida', 'գունատ', 'Con poco color en el rostro, a menudo por cansancio o tristeza.', 'Առանց դեմքի գույնի, գունատ։', 'Me alegro de que esté tomando sol porque últimamente está muy pálida.', 'Ուրախ եմ, որ արևի տակ է, որովհետև վերջերս շատ գունատ է։', '31:15', 'Adjetivo'],
  ['Reprochar', 'հանդիմանել / մեղադրել', 'Echar en cara a alguien una falta o error.', 'Մեկին հիշեցնել ու մեղադրել իր սխալի համար։', 'Yo no sé si reprocharte tu mentira o tu verdad.', 'Ես չգիտեմ՝ քեզ հանդիմանեմ ստիդ համար, թե՞ ճշմարտությանդ։', '32:33', 'Verbo'],
  ['Superar', 'հաղթահարել', 'Vencer una dificultad o un dolor emocional con el tiempo.', 'Ժամանակի ընթացքում հաղթել ցավին կամ դժվարությանը։', 'Con el tiempo lo hubiera superado.', 'Ժամանակի ընթացքում կհաղթահարեի։', '32:56', 'Verbo'],
  ['Agachar la cabeza', 'գլուխը կախել / հնազանդվել', 'Someterse sin protestar ante una imposición.', 'Առանց առարկելու ենթարկվել։', 'Agaché la cabeza y desde ese momento no volví a levantarla nunca más.', 'Գլուխս կախեցի և այդ պահից ի վեր այլևս երբեք այն չբարձրացրի։', '36:00', 'Expresión'],
  ['Exagerar', 'չափազանցնել', 'Presentar algo como más grande o grave de lo que es.', 'Ինչ-որ բան իրականից ավելի մեծ ներկայացնել։', 'Me parece que estás exagerando un poquito, hermana.', 'Ինձ թվում է՝ մի փոքր չափազանցնում ես, քույր։', '36:06', 'Verbo'],
  ['Reflexionar', 'մտածել / խորհել', 'Pensar con calma y profundidad antes de decidir.', 'Հանգիստ ու խորը մտածել որոշում կայացնելուց առաջ։', 'Me parece que te falta reflexionar un poco.', 'Ինձ թվում է՝ քեզ պետք է մի փոքր մտածել։', '36:37', 'Verbo'],
];

const VOCAB_27_RAW: RawVocab[] = [
  ['Cumplir una promesa', 'կատարել խոստումը', 'Hacer realidad aquello que se prometió.', 'Իրականացնել այն, ինչ խոստացել ես։', '¿Usted cree que puede cumplir con su promesa cuando la sangre hierve?', 'Դուք կարծո՞ւմ եք՝ կարող է կատարել խոստումը, երբ արյունը եռում է։', '13:41', 'Expresión'],
  ['Cuanto antes', 'որքան հնարավոր է շուտ', 'Lo más rápido posible, sin demora.', 'Հնարավորինս արագ, առանց ուշացման։', 'Te quiero viviendo en esta mansión cuanto antes.', 'Քեզ ուզում եմ որքան հնարավոր է շուտ տեսնել այս առանձնատանը ապրելիս։', '09:28', 'Expresión'],
  ['Aprovechar', 'օգտվել հնարավորությունից', 'Sacar partido de una ocasión favorable.', 'Օգուտ քաղել հարմար առիթից։', 'Podría aprovechar este fin de semana largo, ¿creés?', 'Կարող էի օգտվել այս երկար հանգստյան օրերից, ի՞նչ ես կարծում։', '09:41', 'Verbo'],
  ['Quedarse con los brazos cruzados', 'անգործ մնալ', 'No hacer nada frente a un problema que requiere acción.', 'Ոչինչ չանել այն պահին, երբ գործելու կարիք կա։', 'Es que no podemos quedarnos con los brazos cruzados, ¿me entiende?', 'Չենք կարող ձեռքներս ծալած նստել, հասկանո՞ւմ եք։', '17:11', 'Expresión'],
  ['Faltar el respeto', 'անհարգալից լինել', 'Tratar a alguien sin la consideración debida.', 'Առանց պատշաճ հարգանքի վերաբերվել մեկին։', 'No le quiero faltar el respeto.', 'Չեմ ուզում անհարգալից լինել Ձեր նկատմամբ։', '03:19', 'Expresión'],
  ['Dar a entender', 'հասկացնել / ակնարկել', 'Insinuar una idea sin decirla de manera directa.', 'Անուղղակի կերպով հասկացնել միտքը։', 'Vos diste a entender que jamás te casarías con ella, ¿no?', 'Դու հասկացրիր, որ երբեք չէիր ամուսնանա նրա հետ, չէ՞։', '03:41', 'Expresión'],
  ['Jurar', 'երդվել', 'Prometer solemnemente poniendo a Dios o algo sagrado como testigo.', 'Հանդիսավոր խոստում տալ՝ երդվելով։', 'Entonces vení y jurame.', 'Ուրեմն արի և երդվիր ինձ։', '04:14', 'Verbo'],
  ['Flor de...', 'հրաշալի / մեծ (արգ.)', 'Expresión argentina que significa "tremendo", "enorme" o "excelente".', 'Արգենտինական արտահայտություն՝ հիանալի, շատ մեծ։', '¡Flor de beso me dio!', 'Ի՜նչ հրաշալի համբույր տվեց ինձ։', '04:48', 'Argentinismo'],
  ['Casorio', 'հարսանիք (խոսակց.)', 'Forma coloquial y afectuosa de decir "casamiento" o boda.', 'Խոսակցական բառ՝ հարսանիք, ամուսնություն։', 'Hasta el casorio vos no parás.', 'Մինչև հարսանիք դու կանգ չես առնում։', '05:36', 'Argentinismo'],
  ['Tutear', '«դու»-ով դիմել', 'Tratar a alguien de tú o vos en lugar de usted.', 'Դիմել մտերմիկ ձևով՝ «դու»-ով, ոչ թե «Դուք»-ով։', 'Me estaba tuteando, ¿no me tutea más?', 'Ինձ «դու»-ով էիք դիմում, այլևս «դու»-ով չե՞ք դիմում։', '05:50', 'Verbo'],
  ['Hacerse la modesta', 'համեստ ձևանալ', 'Fingir modestia cuando se recibe un cumplido.', 'Համեստություն ձևացնել գովեստ լսելիս։', 'No te hagas la modesta, sabés que estoy hablando de vos.', 'Մի՛ ձևացրու համեստ, գիտես՝ քո մասին եմ խոսում։', '06:35', 'Expresión'],
  ['Consolar', 'մխիթարել', 'Aliviar la pena o tristeza de una persona.', 'Թեթևացնել մեկի վիշտը կամ տխրությունը։', 'La consolé un rato, ¿viste?', 'Մի քիչ մխիթարեցի նրան, հասկանո՞ւմ ես։', '07:56', 'Verbo'],
  ['Equivocarse', 'սխալվել', 'Cometer un error de juicio o acción.', 'Սխալ գործել կամ սխալ եզրակացություն անել։', 'Me volví a equivocar.', 'Նորից սխալվեցի։', '08:24', 'Verbo'],
  ['Mudarse', 'տեղափոխվել (բնակվելու)', 'Cambiarse de casa o lugar de residencia.', 'Փոխել բնակության վայրը։', '¿Cuándo te mudás?', 'Ե՞րբ ես տեղափոխվում։', '09:39', 'Verbo'],
  ['Estirada', 'մեծամիտ / սառը (արգ.)', 'Persona que se muestra orgullosa, fría y distante.', 'Գոռոզ, սառը և վերևից նայող մարդ։', '¿Qué le pasa a la estirada esta?', 'Ի՞նչ է պատահել այս մեծամիտին։', '10:08', 'Argentinismo'],
  ['Complacer', 'գոհացնել', 'Hacer algo para dar gusto o satisfacción a alguien.', 'Անել այն, ինչ հաճելի է մյուսին։', 'Y yo la voy a complacer.', 'Եվ ես նրան գոհացնելու եմ։', '10:54', 'Verbo'],
  ['Retar', 'հանդիմանել (արգ.)', 'En Argentina, regañar o llamar la atención a alguien.', 'Արգենտիներենում՝ նախատել կամ հանդիմանել։', '¿Estás mal porque te retó la vieja, no?', 'Վատ ես, որովհետև ծեր կինը քեզ հանդիմանեց, չէ՞։', '12:38', 'Argentinismo'],
  ['Cortala', 'դադարեցրու / վերջ տուր (արգ.)', 'Imperativo voseo coloquial para pedir que alguien pare de insistir.', 'Խոսակցական արգենտիներեն՝ բավական է, դադարեցրու։', 'Cortala, Lina, ¿qué me va a pasar?', 'Դադարեցրու, Լինա, ինձ ի՞նչ պիտի պատահի։', '13:08', 'Argentinismo'],
  ['Ingenuo', 'միամիտ', 'Que confía demasiado y no ve la malicia o el peligro.', 'Չափազանց վստահող, միամիտ։', 'Me parece que usted es demasiado ingenuo.', 'Ինձ թվում է՝ Դուք չափազանց միամիտ եք։', '14:09', 'Adjetivo'],
  ['Sacarse de la cabeza', 'մտքից հանել', 'Dejar de pensar obsesivamente en alguien o algo.', 'Դադարել անընդհատ մտածել մեկի մասին։', 'Es que no me la pude sacar de la cabeza.', 'Պարզապես չկարողացա նրան մտքիցս հանել։', '16:42', 'Expresión'],
  ['Romper una promesa', 'խախտել խոստումը', 'No cumplir con lo que se había prometido.', 'Չկատարել տված խոստումը։', 'Para que él no rompa la promesa, ¿no?', 'Որպեսզի նա չխախտի խոստումը, չէ՞։', '16:54', 'Expresión'],
  ['Guachada', 'ստոր արարք (արգ.)', 'Mala acción, traición o bajeza en lunfardo argentino.', 'Անազնիվ կամ ստոր քայլ (արգենտինյան սլենգ)։', 'Esa es una guachada.', 'Դա ստոր արարք է։', '17:41', 'Argentinismo'],
  ['Levantar el ánimo', 'տրամադրությունը բարձրացնել', 'Animar o alegrar a alguien que está triste.', 'Ուրախացնել կամ քաջալերել տխուր մարդուն։', 'Por levantarme el ánimo...', 'Իմ տրամադրությունը բարձրացնելու համար...', '18:15', 'Expresión'],
  ['Sonamos', 'կորանք / ձախողվեցինք (արգ.)', 'Expresión rioplatense cuando un plan sale mal.', 'Արգենտինական արտահայտություն, երբ ծրագիրը խափանվում է։', '¡Ay! Sonamos.', 'Ա՜յ, կորանք։', '19:41', 'Argentinismo'],
  ['No bancar', 'չհանդուրժել (արգ.)', 'En Argentina, no soportar a una persona o situación.', 'Արգենտիներենում՝ չկարողանալ տանել մեկին կամ մի բան։', 'Ni así no te banco.', 'Նույնիսկ այսպես քեզ չեմ հանդուրժում։', '20:25', 'Argentinismo'],
  ['Lavarse las culpas', 'մեղքից խուսափել', 'Evitar asumir la responsabilidad de un acto grave.', 'Ամեն կերպ խուսափել մեղքի պատասխանատվությունից։', 'La capacidad que tiene mi padre de lavarse las culpas.', 'Հորս՝ մեղքից ձեռքերը լվանալու կարողությունը։', '20:29', 'Expresión'],
  ['Hacerla corta', 'կարճ կապել (արգ.)', 'Ir directo al grano sin rodeos.', 'Առանց երկարացնելու անցնել բուն հարցին։', 'Mire, hagámosla corta, Bernardo.', 'Նայեք, կարճ կապենք, Բեռնարդո։', '21:41', 'Argentinismo'],
  ['Apoderado', 'լիազոր ներկայացուցիչ', 'Persona autorizada legalmente para representar a otra.', 'Օրենքով լիազորված անձ՝ մեկ ուրիշին ներկայացնելու համար։', 'Voy a nombrar a un apoderado para que me represente con mis acciones.', 'Լիազորված ներկայացուցիչ եմ նշանակելու՝ իմ բաժնետոմսերը ներկայացնելու համար։', '21:58', 'Sustantivo'],
  ['Nublar el cerebro', 'ուղեղը մթագնել', 'Impedir pensar con claridad.', 'Խանգարել պարզ մտածելուն։', 'Estás mal de la cabeza, el whisky te nubló el cerebro.', 'Խելքդ թռցրել ես, վիսկին մթագնել է ուղեղդ։', '22:13', 'Expresión'],
  ['Lamentar', 'ափսոսալ', 'Sentir tristeza o pesar por algo ocurrido.', 'Ցավել կամ ափսոսալ կատարվածի համար։', 'Yo lo único que lamento es haberte hecho pasar un mal momento.', 'Միակ բանը, որի համար ափսոսում եմ, քեզ վատ պահ պատճառելն է։', '22:53', 'Verbo'],
  ['Hacer pelota', 'կործանել / փչացնել (արգ.)', 'Arruinar o destruir por completo algo.', 'Լիովին փչացնել կամ կործանել (արգենտիներեն)։', 'Un trato que me hizo pelota la vida.', 'Գործարք, որը կործանեց կյանքս։', '25:33', 'Argentinismo'],
  ['Ingrato', 'անշնորհակալ', 'Que no agradece el bien recibido.', 'Ով չի գնահատում իրեն արված լավությունը։', 'No seas ingrato, cuñado.', 'Անշնորհակալ մի՛ եղիր, աներորդի։', '25:37', 'Adjetivo'],
  ['Guita', 'փող (արգ.)', 'Término muy común del lunfardo argentino para dinero.', 'Արգենտինյան շատ հայտնի խոսակցական բառ՝ փող։', 'El toco de guita que juntó Socorro gracias a vos.', 'Այդքան փողը, որ Սոկոռոն հավաքեց քո շնորհիվ։', '27:10', 'Argentinismo'],
  ['Macana', 'սխալ / չարաճճիություն (արգ.)', 'Error, travesura o problema en el español de Argentina.', 'Սխալ քայլ, չարաճճիություն կամ փորձանք։', 'Si te mandás otra macana, no te salva ni el Ejército de Salvación.', 'Եթե էլի մի արկած սարքես, քեզ նույնիսկ Փրկության բանակը չի փրկի։', '29:19', 'Argentinismo'],
  ['Meter la pata', 'սխալվել / անհարմար դրության մեջ ընկնել', 'Cometer una indiscreción o un error inoportuno.', 'Անտեղի սխալ գործել։', 'Yo siempre meto la pata, perdóneme, doñita.', 'Ես միշտ սխալ եմ անում, ներեցեք ինձ, տիկին ջան։', '29:13', 'Expresión'],
  ['Fastidiar', 'անհանգստացնել / ձանձրացնել', 'Molestar o irritar a alguien; versión más elegante que "jorobar".', 'Անհանգստացնել կամ նյարդայնացնել։', 'Se dice ¡fastidiar!', 'Ասվում է՝ «ֆաստիդիար»։', '28:42', 'Verbo'],
  ['Brindar', 'բաժակ բարձրացնել', 'Levantar la copa para celebrar y desear algo bueno.', 'Բաժակ բարձրացնել՝ շնորհավորելու կամ մաղթանք ասելու։', 'Sí, hay que brindar por una vida nueva y un año nuevo.', 'Այո, պետք է բաժակ բարձրացնել նոր կյանքի և նոր տարվա համար։', '33:36', 'Verbo'],
  ['Bailanta', 'պարահրապարակ / ակումբ (արգ.)', 'Salón popular donde se baila cumbia y música tropical en Argentina.', 'Արգենտինական ժողովրդական պարահրապարակ, որտեղ կումբիա են պարում։', '¿Por qué no te venís conmigo a la bailanta?', 'Ինչո՞ւ ինձ հետ չես գալիս պարահրապարակ։', '34:43', 'Argentinismo'],
  ['Cabeza dura', 'համառ', 'Persona muy terca que no cambia de opinión fácilmente.', 'Շատ համառ մարդ, ով դժվարությամբ է փոխում կարծիքը։', 'Sos un cabeza dura.', 'Համառ գլուխ ես։', '34:52', 'Expresión'],
  ['Avivarse', 'գլխի ընկնել / հասկանալ (արգ.)', 'Darse cuenta a tiempo de un engaño o intención oculta.', 'Ժամանակին կռահել կամ հասկանալ թաքնված մտադրությունը։', '¿Andrea no se avivó de que venías para acá?', 'Անդրեան չհասկացա՞վ, որ այստեղ էիր գալիս։', '36:29', 'Argentinismo'],
];

const VOCAB_28_RAW: RawVocab[] = [
  ['Despedirse', 'հրաժեշտ տալ', 'Decir adiós a alguien antes de marcharse.', 'Ցտեսություն ասել՝ հեռանալուց առաջ։', 'Me vine a despedir.', 'Եկա հրաժեշտ տալու։', '14:27', 'Verbo'],
  ['Decepcionar', 'հիասթափեցնել', 'Causar desilusión al no cumplir las expectativas de alguien.', 'Հիասթափություն պատճառել՝ սպասելիքները չարդարացնելով։', 'Usted me decepcionó a mí.', 'Դուք ինձ հիասթափեցրիք։', '14:41', 'Verbo'],
  ['Me da lo mismo', 'ինձ համար միևնույն է', 'Expresión de indiferencia: no me importa cuál opción sea.', 'Ինձ համար տարբերություն չկա, միևնույն է։', 'Siete, nueve, ocho, veintitrés, me da lo mismo.', 'Յոթ, ինը, ութ, քսաներեք՝ ինձ համար միևնույն է։', '13:22', 'Expresión'],
  ['Traicionar', 'դավաճանել', 'Faltar a la lealtad o confianza de un amigo o ser querido.', 'Դավաճանել ընկերոջ կամ մտերիմի վստահությանը։', 'Sos mi amiga, no me traiciones más.', 'Դու իմ ընկերուհին ես, ինձ այլևս մի՛ դավաճանիր։', '10:06', 'Verbo'],
  ['A escondidas', 'թաքուն', 'En secreto, sin que los demás lo vean o se enteren.', 'Գաղտնի, որպեսզի մյուսները չտեսնեն։', 'No, pero yo los tiraba a escondidas igual.', 'Ոչ, բայց ես միևնույն է թաքուն պայթեցնում էի։', '09:25', 'Expresión'],
  ['Pegajosa', 'կպչուն', 'Que se adhiere al tacto, como el azúcar o el champán seco.', 'Կպչուն՝ դիպչելիս (օրինակ՝ շամպայնից հետո)։', '¿Tenés la cara pegajosa?', 'Դեմքդ կպչո՞ւն է։', '09:50', 'Adjetivo'],
  ['Insomnio', 'անքնություն', 'Dificultad para conciliar o mantener el sueño.', 'Քնել չկարողանալու վիճակ։', '...con insomnio.', '...անքնությամբ։', '11:59', 'Sustantivo'],
  ['Disimular', 'թաքցնել / ձևացնել', 'Ocultar una intención o sentimiento fingiendo normalidad.', 'Թաքցնել զգացմունքը կամ մտադրությունը։', 'La disimulás muy bien, mijita.', 'Շատ լավ ես թաքցնում, աղջիկս։', '12:48', 'Verbo'],
  ['Echar', 'վռնդել / աշխատանքից ազատել', 'Despedir a alguien de un empleo o sacarlo de una casa.', 'Ազատել աշխատանքից կամ դուրս հանել տնից։', 'La echaron por ir a la bailanta.', 'Նրան վռնդեցին պարահրապարակ գնալու համար։', '13:34', 'Verbo'],
  ['Reculpable', 'չափազանց մեղավոր (արգ.)', 'El prefijo "re-" en Argentina intensifica adjetivos: "muy culpable".', 'Արգենտիներենում «re-» նախածանցը ուժեղացնում է՝ «շատ մեղավոր»։', 'Sí, me siento reculpable.', 'Այո, ինձ շատ մեղավոր եմ զգում։', '13:43', 'Argentinismo'],
  ['Tener el tupé', 'հանդգնություն ունենալ', 'Tener demasiado atrevimiento o descaro.', 'Չափազանց համարձակ կամ հանդուգն լինել։', '¡Pero vos tenés el tupé!', 'Բայց դու ի՜նչ հանդգնություն ունես։', '14:49', 'Expresión'],
  ['Machacar', 'անընդհատ կրկնել / սովորեցնել', 'Insistir repetidamente en una idea para que no se olvide.', 'Բազմիցս կրկնել մի միտք, որ լավ հիշվի։', 'El Padre Manuel me machacó hasta el cansancio que las personas valen por lo que son.', 'Հայր Մանուելը մինչև հոգնեցնելը սովորեցրել է ինձ, որ մարդիկ արժևորվում են նրանով, թե ով են։', '15:02', 'Verbo'],
  ['Llevar puesto', 'հագած լինել', 'Tener una prenda de vestir sobre el cuerpo.', 'Որևէ հագուստ կրել։', 'Y no por lo que llevan puesto.', 'Եվ ոչ թե ըստ այն բանի, թե ինչ են հագել։', '15:06', 'Expresión'],
  ['Pegar un cartelito', 'պիտակ կպցնել', 'Juzgar o etiquetar injustamente a una persona.', 'Անարդարացի պիտակավորել մեկին։', '¿Y con qué derecho usted me pega el cartelito en la frente a mí, eh?', 'Եվ ի՞նչ իրավունքով եք իմ ճակատին պիտակ փակցնում, հա՞։', '15:18', 'Expresión'],
  ['Alquilar', 'վարձակալել', 'Pagar dinero por usar una vivienda temporalmente.', 'Վճարել բնակարան օգտագործելու համար։', 'Andá y alquilale un departamento.', 'Գնա և նրա համար բնակարան վարձիր։', '15:52', 'Verbo'],
  ['Orgullosa', 'հպարտ', 'Con mucha dignidad personal; que no acepta limosnas.', 'Մեծ արժանապատվություն ունեցող, հպարտ։', 'Esa chica es muy orgullosa, no va a aceptar.', 'Այդ աղջիկը շատ հպարտ է, չի ընդունի։', '15:59', 'Adjetivo'],
  ['Dedicar una canción', 'երգ նվիրել', 'Ofrecer una canción públicamente a alguien especial.', 'Հրապարակավ երգ նվիրել սիրելի մարդուն։', 'Este muchacho que está enamorado de vos te va a dedicar una canción.', 'Այդ տղան, որ սիրահարված է քեզ, քեզ երգ է նվիրելու։', '16:41', 'Expresión'],
  ['Nunca es tarde', 'երբեք ուշ չէ', 'Siempre queda tiempo para hacer algo bueno o saludar.', 'Լավ բան անելու համար երբեք ուշ չէ։', 'Nunca es tarde, feliz año.', 'Երբեք ուշ չէ, շնորհավոր Նոր տարի։', '16:52', 'Expresión'],
  ['Tener bronca', 'բարկացած / չարացած լինել (արգ.)', 'Sentir enojo o rencor hacia alguien en Argentina.', 'Զայրույթ կամ վրդովմունք ունենալ մեկի հանդեպ։', 'Por lo menos usted no me tiene bronca.', 'Գոնե Դուք իմ դեմ չարացած չեք։', '17:58', 'Argentinismo'],
  ['Coincidencia', 'համընկնում', 'Encuentro o suceso casual que ocurre al mismo tiempo.', 'Պատահական համընկնում։', 'Aprovecho esta feliz coincidencia.', 'Օգտվում եմ այս երջանիկ համընկնումից։', '19:18', 'Sustantivo'],
  ['Diputado', 'պատգամավոր', 'Representante elegido para legislar en el Parlamento.', 'Խորհրդարանի ընտրված պատգամավոր։', '¿Usted nunca pensó en ser diputado de la Nación?', 'Դուք երբևէ չե՞ք մտածել ազգային պատգամավոր դառնալու մասին։', '19:23', 'Sustantivo'],
  ['Ahorrar un momento', 'ազատել տհաճ պահից', 'Evitarle a alguien una situación incómoda.', 'Խուսափեցնել մեկին անհարմար իրավիճակից։', 'Por favor, Bernardo, que me ahorre ese momento.', 'Խնդրում եմ, Բեռնարդո, թող ինձ ազատի այդ պահից։', '19:40', 'Expresión'],
  ['Injusta', 'անարդար', 'Que no respeta la justicia ni la equidad.', 'Ով արդար չի վարվում։', 'Si la echás, sos injusta.', 'Եթե վռնդես նրան, անարդար ես։', '21:12', 'Adjetivo'],
  ['Punto y aparte', 'և վերջ / թեման փակված է', 'Expresión para cerrar definitivamente una discusión.', 'Վերջակետ դնել վեճին, թեման փակել։', 'Fue mi culpa, punto y aparte.', 'Իմ մեղքն էր, և վերջ։', '21:14', 'Expresión'],
  ['Ejemplar', 'օրինակելի', 'Digno de ser imitado por su buena conducta.', 'Իր պահվածքով օրինակ ծառայող։', 'Marido ejemplar. Padre ejemplar.', 'Օրինակելի ամուսին։ Օրինակելի հայր։', '23:02', 'Adjetivo'],
  ['Guardar un secreto', 'գաղտնիք պահել', 'No revelar información confidencial que nos confiaron.', 'Չբացահայտել վստահված գաղտնիքը։', 'Porque este Ramón no sabe guardar un secreto.', 'Որովհետև այս Ռամոնը գաղտնիք պահել չգիտի։', '24:58', 'Expresión'],
  ['Pinta', 'արտաքին տեսք (արգ.)', 'Aspecto exterior o forma de vestir de una persona.', 'Մարդու արտաքին տեսքը կամ հագուկապը։', 'Vos viste cómo venías, la pinta que traías.', 'Դու տեսար՝ ինչպես էիր եկել, ինչ տեսքով էիր։', '25:35', 'Argentinismo'],
  ['Lorca', 'շոգ (vesre de "calor")', 'Juego de palabras argentino (vesre): "calor" al revés suena "lorca".', 'Արգենտինական բառախաղ՝ «calor» (շոգ) բառը հակառակ կարդալով ստացվում է «lorca»։', 'Ah, si tiene "lorca", le abro la ventana.', 'Ահ, եթե շոգ է, պատուհանը բացեմ Ձեզ համար։', '26:03', 'Argentinismo'],
  ['Poner la piel de gallina', 'փշաքաղվել', 'Sentir emoción intensa o escalofrío por algo conmovedor.', 'Ուժեղ հուզմունքից փշաքաղվել։', 'Mire, me puso la piel de gallina.', 'Նայեք, փշաքաղվեցի։', '28:04', 'Expresión'],
  ['Tomar cariño', 'կապվել / սիրել սկսել', 'Empezar a sentir afecto sincero por alguien.', 'Սկսել ջերմ սեր ու կապվածություն զգալ մեկի հանդեպ։', 'Lo más curioso es que le estoy tomando cariño a esa mocosita.', 'Ամենազարմանալին այն է, որ կապվում եմ այդ փոքրիկի հետ։', '32:40', 'Expresión'],
  ['Dar la cara', 'երեսը ցույց տալ / համարձակորեն կանգնել', 'Afrontar una situación con valentía sin esconderse.', 'Չթաքնվել, պատասխանատվությամբ դիմակայել։', 'Terminala con el personaje de paralítico, ¡dá la cara!', 'Վերջ տուր այդ անդամալույծի դերին, երեսդ ցույց տուր։', '30:20', 'Expresión'],
  ['Cargar a alguien', 'ծաղրել / կատակ անել (արգ.)', 'En Argentina, bromear o burlarse de alguien.', 'Արգենտիներենում՝ մեկին ծաղրել կամ ձեռք առնել։', '¿Vos me estás cargando a mí?', 'Դու ի՞նձ ես ծաղրում։', '31:58', 'Argentinismo'],
  ['Insinuar', 'ակնարկել', 'Dar a entender algo de manera indirecta.', 'Անուղղակիորեն հասկացնել։', '¿Qué me está insinuando, señora?', 'Ի՞նչ եք ակնարկում, տիկին։', '32:11', 'Verbo'],
  ['Aterrar', 'սարսափեցնել', 'Causar mucho miedo o angustia.', 'Ուժեղ վախ կամ սարսափ պատճառել։', 'No hay ninguna novedad, madre, y eso es lo que me está aterrando.', 'Ոչ մի նորություն չկա, մայրապետ, և հենց դա է ինձ սարսափեցնում։', '33:20', 'Verbo'],
  ['Caer pesado', 'անտանելի / հոգնեցնող դառնալ', 'Resultar molesto o inoportuno por insistir demasiado.', 'Չափազանց հաճախակի լինելով՝ հոգնեցնել մարդկանց։', 'No quiero que les caigamos pesados.', 'Չեմ ուզում, որ նրանց համար ծանր լինենք։', '33:43', 'Expresión'],
  ['Chusma', 'բամբասկոտ (արգ.)', 'Persona curiosa que escucha conversaciones ajenas.', 'Հետաքրքրասեր ու բամբասկոտ մարդ։', 'No quiero que usted piense que soy una chusma.', 'Չեմ ուզում մտածեք, թե բամբասկոտ եմ։', '36:29', 'Argentinismo'],
  ['Razón de su vida', 'կյանքի իմաստ', 'El motivo principal por el que alguien sigue luchando.', 'Գլխավոր պատճառը, որի համար մարդն ապրում է։', '¿Y qué pasa cuando alguien le quita la razón de su vida, señor?', 'Իսկ ի՞նչ է լինում, երբ ինչ-որ մեկը խլում է նրա կյանքի իմաստը, պարոն։', '37:05', 'Expresión'],
  ['Preguntando se llega a Roma', 'հարցնելով Հռոմ են հասնում', 'Refrán: pidiendo información y perseverando se encuentra cualquier camino.', 'Առած՝ հարցնելով ու փնտրելով կարելի է ամեն ինչ գտնել։', 'Si quiere puedo preguntar, porque preguntando se llega a Roma.', 'Եթե ուզում եք՝ կարող եմ հարցնել, որովհետև հարցնելով Հռոմ են հասնում։', '38:34', 'Refrán'],
  ['Pibe', 'տղա / երեխա (արգ.)', 'Palabra afectuosa muy típica de Argentina para niño o joven.', 'Արգենտինյան շատ ջերմ ու տարածված բառ՝ տղա, երեխա։', 'No deje que ese pibe lo odie.', 'Մի՛ թողեք, որ այդ երեխան Ձեզ ատի։', '38:45', 'Argentinismo'],
  ['Padre borrado', 'անհետացած հայր (արգ.)', 'Padre ausente que abandonó a su hijo y no estuvo presente.', 'Անհետացած կամ իր երեխային լքած հայր։', 'Porque yo sé lo que es tener un padre borrado, ¿sabe?', 'Որովհետև ես գիտեմ՝ ինչ է անհետացած հայր ունենալը, գիտե՞ք։', '38:53', 'Argentinismo'],
];

export const VOCABULARY_BY_EPISODE: Record<EpisodeId, VocabItem[]> = {
  26: mapVocab(26, VOCAB_26_RAW),
  27: mapVocab(27, VOCAB_27_RAW),
  28: mapVocab(28, VOCAB_28_RAW),
};

export const ALL_VOCABULARY: VocabItem[] = [
  ...VOCABULARY_BY_EPISODE[26],
  ...VOCABULARY_BY_EPISODE[27],
  ...VOCABULARY_BY_EPISODE[28],
];
