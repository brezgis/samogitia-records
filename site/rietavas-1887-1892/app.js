(() => {
const SPREADS = window.SPREADS, $ = (s, r = document) => r.querySelector(s);
const body = document.body, book = $('#book'), block = $('#block');
const LOCALE = { en: 'en-GB', lt: 'lt-LT', pl: 'pl-PL', ru: 'ru-RU' };
/* which book this is (book.js) and the list of all books (../library.js); both written by site/make_library.py */
const BK = window.BOOK || { parish: 'plunge', dir: 'book', years: [1886, 1890], archive: '1827/1/23', scan: 93, row: '0093_R3' };
const LIB = window.LIBRARY || { parishes: [] };
const PARISH = LIB.parishes.find(p => p.id === BK.parish) || { id: 'plunge', books: [], names: {
  en: { name: 'Plungė', county: 'Telšiai' }, lt: { name: 'Plungė', gen: 'Plungės', countyGen: 'Telšių' },
  pl: { name: 'Płungiany', loc: 'Płungianach', lay: 'leżały', countyLoc: 'telszewskim' },
  ru: { name: 'Плунге', adjNom: 'Плунгянский', adjGen: 'Плунгянского', was: 'входило', county: 'Тельшевский' } } };
const Y0 = BK.years[0], Y1 = BK.years[1], YMID = Math.floor((Y0 + Y1) / 2), LATE = Y1 > 1900;
const T = {
  en: { title: 'Žemaičių metrikai', sub: 'Parish registers of Samogitia. Plungė, baptisms, January 1888',
    namesH: "Names", names1: "A name can appear here in three forms: the Russian letters the machine read from the page, a rendering of them into the language you are reading, and, in the margin, the family name as the clerk wrote it a second time. These are readings and renderings, not identifications. Two entries with the same name are not thereby the same person, and the search finds spellings that look alike without claiming they are one family.", dataLine: "The readings, the translations and the recognition model are open: <a href=\"https://github.com/brezgis/samogitia-records\">data and code</a>, <a href=\"https://huggingface.co/brezgis/samogitia-plunge-htr\">model</a>, <a href=\"https://huggingface.co/datasets/brezgis/samogita-records\">page images</a>.",
    aboutH: 'About these registers',
    about1: 'From baptism to burial, a Catholic life in Samogitia was written into the parish books. Every parish kept registers, metrikai in Lithuanian, of baptisms, marriages and deaths. This is one of them: the baptisms of Plungė parish, in the diocese of Samogitia, for 1886 to 1890.',
    about2: 'In 1888 Plungė lay in the Russian Empire, in Telšiai county of Kovno governorate, and the registers had to be kept in Russian. So the priest wrote Lithuanian and Polish names in Russian letters, into a printed Russian form, and dated them by the old Julian calendar, twelve days behind the one we use.',
    readH: 'Reading an entry',
    read1: 'Every entry repeats one formula across three columns: when, where and by whom the child was baptised; who the parents were, their estate and district, and when and where the child was born; and who the godparents were. Family names stand as the formula puts them, “of the Takiovs”, so here they often end in -ov where the family itself would have said -is, -as or -us.',
    read2: "The handwriting was read by a recognition model trained on about 2,300 lines of these registers, each read independently by two AI readers and checked against each other, then translated by machine. No person has checked the result. Ordinary words come out well; names and villages often do not.",
    colsH: "The printed columns", cols: [["Прозваніе крещаемыхъ", "Surname of the baptised, written sideways in the margin"], ["№", "Entry number"], ["Число рожденія / крещенія", "Day of birth / day of baptism"], ["Когда, гдѣ, кто и кѣмъ … окрещенъ?", "When, where, who and by whom was baptised, with water only or with all the rites?"], ["Какихъ родителей …?", "Of which parents, of which estate or community; when and where the child was born"], ["Кто были … воспріемниками …?", "Who, by name and surname, were the godparents, and who was present"], ["Рукоприкладство свидѣтелей …", "Signatures of witnesses, if desired"]],
    sideMargin: "In the margin", sideDiffer: x => `The machine read the surname inside the entry as “${x}”; the margin is the better reading.`, sideNo: "No.", sideBorn: "born", sideBapt: "baptised", sideNote: "Later note", sexM: "boy", sexF: "girl", sideBy: "Side columns read once by machine.",
    heads: {"margin": "Surname of the baptised", "no": "No.", "dates": "Day of birth / baptism", "baptism": "When, where, by whom baptised", "parents": "Parents, estate; when and where born", "godparents": "Godparents and those present", "sign": "Witnesses’ signatures"},
    clothH: 'The cloth and the ribbon',
    cloth1: 'The cover and the ribbon are real Samogitian textiles in the National Museum of Lithuania. The museum’s photographs are used under CC BY 4.0.',
    
    ph: 'Name, village or date, 1886 to 1890', chooseH: 'Choose an entry', chooseP: 'Point at a row of the register to read it. Click to keep it open.',
    everyH: 'The whole page, translated', everyP: 'Rest the pointer on a sheet to see the handwriting under it, or choose an entry for its notes.',
    bapt: 'Baptised', born: 'born', marks: 'The ribbon marks this entry.', move: 'Move the ribbon here', from: 'Read from: ',
    key: '<span class="u">Dotted</span> marks a reading the machine was unsure of; <span class="ed">[italic brackets]</span> are its remarks. Rest the pointer on a name to see the Russian it was read from.',
    warn: 'Read and translated by machine; nobody has checked it. Trust the handwriting over the translation.',
    sources: 'Sources', register: 'Register: Roman Catholic parish of Plungė, births and baptisms 1886–1890, Lithuanian State Historical Archives, 1827/1/23, from <a href="https://www.epaveldas.lt/">epaveldas.lt</a> (non-commercial use).',
    museum: 'National Museum of Lithuania', showR: 'Show the right-hand page', showL: 'Show the left-hand page',
    none: 'Nothing close to that. Try fewer letters; spellings in the register vary a lot.', noName: 'name not read', noDate: 'date not read',
    found: n => n === 1 ? '1 entry' : `${n} entries`, more: n => `Showing the first ${n}.`, away: 'Greyed entries are on pages not bound into this sample yet.',
    tips: 'Try a name in any spelling, a village, or a date such as “10 January 1888”, “03.1887” or “#8”.',
    no: 'no.', scan: 'scan', onDate: 'baptised or born', anyText: 'matching', entryNo: 'entry number', and: 'and',
    cloth: { plunge: 'Cover cloth: wool and linen bedspread (divonas), late 19th century, Palūščiai village, Plungė district' },
    ribbon: { mazeikiai: 'Ribbon: braided wool sash, 1930, Meinoriai village, Mažeikiai district' } },
  lt: { title: 'Žemaičių metrikai', sub: 'Žemaitijos parapijų knygos. Plungė, krikštai, 1888 m. sausis',
    namesH: "Vardai ir pavardės", names1: "Vardas čia gali būti užrašytas trimis pavidalais: rusiškomis raidėmis, kurias mašina perskaitė puslapyje, jų perrašu ta kalba, kuria skaitote, ir paraštėje – pavarde, kurią raštininkas užrašė antrą kartą. Tai skaitymai ir perrašai, o ne tapatybės nustatymas. Du įrašai su ta pačia pavarde dar nereiškia to paties žmogaus, o paieška randa panašias rašybas, netvirtindama, kad tai viena šeima.", dataLine: "Skaitymai, vertimai ir atpažinimo modelis yra atviri: <a href=\"https://github.com/brezgis/samogitia-records\">duomenys ir kodas</a>, <a href=\"https://huggingface.co/brezgis/samogitia-plunge-htr\">modelis</a>, <a href=\"https://huggingface.co/datasets/brezgis/samogita-records\">puslapių vaizdai</a>.",
    aboutH: 'Apie šias knygas',
    about1: 'Nuo krikšto iki laidotuvių Žemaitijos kataliko gyvenimas buvo užrašomas parapijos knygose. Kiekviena parapija vedė krikšto, santuokos ir mirties metrikus. Čia viena tokių knygų: Žemaičių vyskupijos Plungės parapijos krikšto metrikai, 1886–1890 m.',
    about2: '1888 m. Plungė priklausė Rusijos imperijai, Kauno gubernijos Telšių apskričiai, ir metrikus reikėjo rašyti rusiškai. Todėl kunigas lietuviškus ir lenkiškus vardus rašė rusiškomis raidėmis į spausdintą rusišką formą, o datas žymėjo pagal senąjį Julijaus kalendorių, dvylika dienų atsiliekantį nuo dabartinio.',
    readH: 'Kaip skaityti įrašą',
    read1: 'Kiekvienas įrašas kartoja tą pačią formulę trijose skiltyse: kada, kur ir kas pakrikštijo vaiką; kas tėvai, koks jų luomas ir valsčius, kada ir kur vaikas gimė; kas buvo krikštatėviai. Pavardės užrašytos taip, kaip reikalauja formulė, daugiskaitos kilmininku, todėl čia jos dažnai baigiasi -ov, nors pati šeima būtų sakiusi -is, -as ar -us.',
    read2: "Rankraštį perskaitė atpažinimo modelis, apmokytas maždaug 2 300 šių knygų eilučių, kurias nepriklausomai perskaitė ir sulygino du dirbtinio intelekto skaitytojai; vertimas – mašininis. Žmogus rezultato netikrino. Įprasti žodžiai perskaitomi gerai, vardai ir kaimai – dažnai klaidingai.",
    colsH: "Spausdinti stulpeliai", cols: [["Прозваніе крещаемыхъ", "Krikštijamųjų pavardė, įrašyta paraštėje skersai"], ["№", "Įrašo numeris"], ["Число рожденія / крещенія", "Gimimo diena / krikšto diena"], ["Когда, гдѣ, кто и кѣмъ … окрещенъ?", "Kada, kur, kas ir kieno pakrikštytas – tik vandeniu ar su visomis apeigomis?"], ["Какихъ родителей …?", "Kokių tėvų, kokio luomo ar bendruomenės; kada ir kur gimė vaikas"], ["Кто были … воспріемниками …?", "Kas, nurodant vardą ir pavardę, buvo krikštatėviai ir kas dalyvavo"], ["Рукоприкладство свидѣтелей …", "Liudytojų parašai (pagal pageidavimą)"]],
    sideMargin: "Paraštėje", sideDiffer: x => `Įrašo tekste mašina pavardę perskaitė „${x}“; paraštės skaitymas patikimesnis.`, sideNo: "Nr.", sideBorn: "gimė", sideBapt: "pakrikštyta(s)", sideNote: "Vėlesnė pastaba", sexM: "berniukas", sexF: "mergaitė", sideBy: "Šoniniai stulpeliai perskaityti mašinos vieną kartą.",
    heads: {"margin": "Krikštijamųjų pavardė", "no": "Nr.", "dates": "Gimimo / krikšto diena", "baptism": "Kada, kur, kas pakrikštijo", "parents": "Tėvai, luomas; kada ir kur gimė", "godparents": "Krikštatėviai ir dalyvavusieji", "sign": "Liudytojų parašai"},
    clothH: 'Audinys ir juostelė',
    cloth1: 'Viršelis ir juostelė – tikri žemaitiški audiniai iš Lietuvos nacionalinio muziejaus rinkinių. Muziejaus nuotraukos naudojamos pagal CC BY 4.0 licenciją.',
    
    ph: 'Vardas, kaimas arba data, 1886–1890 m.', chooseH: 'Pasirinkite įrašą', chooseP: 'Užveskite pelę ant knygos eilutės, kad ją perskaitytumėte. Spustelėkite, kad liktų atversta.',
    everyH: 'Visas puslapis, išverstas', everyP: 'Užveskite pelę ant lapelio, kad pamatytumėte rankraštį po juo, arba pasirinkite įrašą.',
    bapt: 'Krikštas', born: 'gimimas', marks: 'Juostelė žymi šį įrašą.', move: 'Perkelti juostelę čia', from: 'Perskaityta iš: ',
    key: '<span class="u">Taškuota linija</span> žymi vietas, dėl kurių mašina nebuvo tikra; <span class="ed">[kursyvas skliaustuose]</span> – jos pastabos. Užvedę pelę ant vardo, matysite rusišką užrašą, iš kurio jis perskaitytas.',
    warn: 'Perskaityta ir išversta mašinos; niekas netikrino. Pasikliaukite rankraščiu, ne vertimu.',
    sources: 'Šaltiniai', register: 'Metrikų knyga: Plungės Romos katalikų parapijos gimimo ir krikšto metrikai, 1886–1890 m., Lietuvos valstybės istorijos archyvas, 1827/1/23, iš <a href="https://www.epaveldas.lt/">epaveldas.lt</a> (nekomerciniam naudojimui).',
    museum: 'Lietuvos nacionalinis muziejus', showR: 'Rodyti dešinįjį puslapį', showL: 'Rodyti kairįjį puslapį',
    none: 'Nieko panašaus nerasta. Pabandykite mažiau raidžių: rašyba knygoje labai įvairuoja.', noName: 'vardas neperskaitytas', noDate: 'data neperskaityta',
    found: n => `Įrašų: ${n}`, more: n => `Rodoma pirmi ${n}.`, away: 'Pilki įrašai yra puslapiuose, kurie dar neįrišti į šį pavyzdį.',
    tips: 'Rašykite vardą bet kokia rašyba, kaimą arba datą, pvz., „1888 sausio 10“, „03.1887“ ar „#8“.',
    no: 'nr.', scan: 'skenas', onDate: 'krikštyta arba gimė', anyText: 'atitinka', entryNo: 'įrašo numeris', and: 'ir',
    cloth: { plunge: 'Viršelio audinys: vilnos ir lino lovatiesė (divonas), XIX a. pab., Palūščių k., Plungės r.' },
    ribbon: { mazeikiai: 'Juostelė: pintinė vilnonė juosta, 1930 m., Meinorių k., Mažeikių r.' } },
  pl: { title: 'Žemaičių metrikai', sub: 'Księgi parafialne Żmudzi. Płungiany, chrzty, styczeń 1888',
    namesH: "Imiona i nazwiska", names1: "Nazwisko może tu występować w trzech postaciach: rosyjskimi literami, które maszyna odczytała ze strony, w transkrypcji na język, w którym czytasz, oraz na marginesie – jako nazwisko rodziny zapisane przez pisarza po raz drugi. To odczyty i transkrypcje, a nie identyfikacje. Dwa wpisy z tym samym nazwiskiem nie oznaczają jeszcze tej samej osoby, a wyszukiwarka znajduje podobne pisownie, nie twierdząc, że to jedna rodzina.", dataLine: "Odczyty, tłumaczenia i model rozpoznawania są otwarte: <a href=\"https://github.com/brezgis/samogitia-records\">dane i kod</a>, <a href=\"https://huggingface.co/brezgis/samogitia-plunge-htr\">model</a>, <a href=\"https://huggingface.co/datasets/brezgis/samogita-records\">obrazy stron</a>.",
    aboutH: 'O tych księgach',
    about1: 'Od chrztu po pogrzeb życie katolika na Żmudzi zapisywano w księgach parafialnych. Każda parafia prowadziła metryki chrztów, ślubów i zgonów. To jedna z nich: metryki chrztów parafii Płungiany w diecezji żmudzkiej za lata 1886–1890.',
    about2: 'W 1888 roku Płungiany leżały w Cesarstwie Rosyjskim, w powiecie telszewskim guberni kowieńskiej, a metryki należało prowadzić po rosyjsku. Ksiądz zapisywał więc litewskie i polskie imiona i nazwiska rosyjskimi literami w drukowanym rosyjskim formularzu i datował je według dawnego kalendarza juliańskiego, o dwanaście dni wcześniejszego od dzisiejszego.',
    readH: 'Jak czytać wpis',
    read1: 'Każdy wpis powtarza jedną formułę w trzech kolumnach: kiedy, gdzie i kto ochrzcił dziecko; kim byli rodzice, jakiego stanu i z jakiej gminy, kiedy i gdzie dziecko się urodziło; kto był rodzicami chrzestnymi. Nazwiska stoją tak, jak wymaga formuła, w dopełniaczu liczby mnogiej, dlatego często kończą się tu na -ow, choć sama rodzina powiedziałaby -is, -as albo -us.',
    read2: 'Pismo odczytał model rozpoznawania wytrenowany na około 2300 wierszach tych ksiąg, z których każdy przeczytało niezależnie dwóch czytelników AI i porównano ich odczyty; tłumaczenie jest maszynowe. Nikt nie sprawdzał wyniku. Zwykłe słowa wychodzą dobrze, nazwiska i nazwy wsi często nie.',
    colsH: 'Drukowane rubryki', cols: [["Прозваніе крещаемыхъ", "Nazwisko ochrzczonego, pisane bokiem na marginesie"], ["№", "Numer wpisu"], ["Число рожденія / крещенія", "Dzień urodzenia / dzień chrztu"], ["Когда, гдѣ, кто и кѣмъ … окрещенъ?", "Kiedy, gdzie, kto i przez kogo został ochrzczony, tylko z wody czy ze wszystkimi obrzędami?"], ["Какихъ родителей …?", "Z jakich rodziców, jakiego stanu lub gminy; kiedy i gdzie urodziło się dziecko"], ["Кто были … воспріемниками …?", "Kto z imienia i nazwiska był rodzicami chrzestnymi i kto był obecny"], ["Рукоприкладство свидѣтелей …", "Podpisy świadków, według życzenia"]],
    sideMargin: "Na marginesie", sideDiffer: x => `W treści wpisu maszyna odczytała nazwisko jako „${x}”; odczyt z marginesu jest pewniejszy.`, sideNo: "Nr", sideBorn: "ur.", sideBapt: "ochrzcz.", sideNote: "Późniejsza adnotacja", sexM: "chłopiec", sexF: "dziewczynka", sideBy: "Boczne rubryki odczytane raz przez maszynę.",
    heads: {"margin": "Nazwisko ochrzczonego", "no": "Nr", "dates": "Dzień urodzenia / chrztu", "baptism": "Kiedy, gdzie, przez kogo ochrzczony", "parents": "Rodzice, stan; kiedy i gdzie urodzony", "godparents": "Rodzice chrzestni i obecni", "sign": "Podpisy świadków"},
    clothH: 'Tkanina i wstążka',
    cloth1: 'Okładka i wstążka to prawdziwe żmudzkie tkaniny ze zbiorów Litewskiego Muzeum Narodowego. Fotografie muzeum wykorzystano na licencji CC BY 4.0.',
    ph: 'Nazwisko, wieś lub data, lata 1886–1890', chooseH: 'Wybierz wpis', chooseP: 'Wskaż wiersz księgi, aby go przeczytać. Kliknij, aby pozostał otwarty.',
    everyH: 'Cała strona w tłumaczeniu', everyP: 'Zatrzymaj wskaźnik na karcie, aby zobaczyć pismo pod nią, albo wybierz wpis, aby zobaczyć uwagi.',
    bapt: 'Chrzest', born: 'ur.', marks: 'Wstążka zaznacza ten wpis.', move: 'Przenieś wstążkę tutaj', from: 'Odczytano z: ',
    key: '<span class="u">Kropkowana linia</span> oznacza odczyt, którego maszyna nie była pewna; <span class="ed">[kursywa w nawiasach]</span> to jej uwagi. Zatrzymaj wskaźnik na nazwisku, aby zobaczyć rosyjski zapis, z którego je odczytano.',
    warn: 'Odczytane i przetłumaczone maszynowo; nikt tego nie sprawdzał. Ufaj rękopisowi bardziej niż tłumaczeniu.',
    sources: 'Źródła', register: 'Księga: parafia rzymskokatolicka w Płungianach, metryki urodzeń i chrztów 1886–1890, Litewskie Państwowe Archiwum Historyczne, 1827/1/23, z <a href="https://www.epaveldas.lt/">epaveldas.lt</a> (do użytku niekomercyjnego).',
    museum: 'Litewskie Muzeum Narodowe', showR: 'Pokaż prawą stronę', showL: 'Pokaż lewą stronę',
    none: 'Nic podobnego nie znaleziono. Spróbuj mniej liter; pisownia w księdze bardzo się waha.', noName: 'imienia nie odczytano', noDate: 'daty nie odczytano',
    found: n => n === 1 ? '1 wpis' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? `${n} wpisy` : `${n} wpisów`, more: n => `Pokazano pierwsze ${n}.`, away: 'Wyszarzone wpisy są na stronach, których jeszcze nie ma w tej próbce.',
    tips: 'Wpisz nazwisko w dowolnej pisowni, wieś albo datę, np. „10 stycznia 1888”, „03.1887” lub „#8”.',
    no: 'nr', scan: 'skan', onDate: 'chrzest lub urodzenie', anyText: 'pasujące do', entryNo: 'numer wpisu', and: 'i',
    cloth: { plunge: 'Tkanina okładki: wełniano-lniana narzuta (divonas), koniec XIX w., wieś Palūščiai, rejon płungiański' },
    ribbon: { mazeikiai: 'Wstążka: pleciona krajka wełniana, 1930, wieś Meinoriai, rejon możejski' } },
  ru: { title: 'Žemaičių metrikai', sub: 'Приходские книги Жемайтии. Плунге, крещения, январь 1888 года',
    namesH: "Имена и фамилии", names1: "Имя здесь может встречаться в трёх видах: русскими буквами, которые машина прочла на странице, в передаче на язык, на котором вы читаете, и на полях – как фамилия семьи, записанная писарем второй раз. Это прочтения и передачи, а не отождествления. Две записи с одной фамилией ещё не означают одного человека, а поиск находит похожие написания, не утверждая, что это одна семья.", dataLine: "Прочтения, переводы и модель распознавания открыты: <a href=\"https://github.com/brezgis/samogitia-records\">данные и код</a>, <a href=\"https://huggingface.co/brezgis/samogitia-plunge-htr\">модель</a>, <a href=\"https://huggingface.co/datasets/brezgis/samogita-records\">изображения страниц</a>.",
    aboutH: 'Об этих книгах',
    about1: 'От крещения до погребения жизнь католика в Жемайтии записывалась в приходские книги. Каждый приход вёл метрические книги о крещениях, браках и смертях. Перед вами одна из них: книга о крещениях Плунгянского прихода Жемайтской епархии за 1886–1890 годы.',
    about2: 'В 1888 году Плунге входило в Российскую империю, в Тельшевский уезд Ковенской губернии, и метрики полагалось вести по-русски. Поэтому священник вписывал литовские и польские имена русскими буквами в печатный русский бланк, а даты ставил по старому юлианскому календарю, который отстаёт от нынешнего на двенадцать дней.',
    readH: 'Как читать запись',
    read1: 'Каждая запись повторяет одну формулу в трёх графах: когда, где и кем крещён младенец; кто его родители, какого они сословия и волости, когда и где он родился; кто были восприемники. Фамилии стоят так, как требует формула, в родительном падеже множественного числа, поэтому здесь они часто оканчиваются на «-овъ», хотя сама семья сказала бы «-ис», «-ас» или «-ус».',
    read2: "Рукопись прочитана моделью распознавания, обученной примерно на 2 300 строках этих книг, каждую из которых независимо прочли и сверили два ИИ-читателя; перевод сделан машиной. Человек результат не проверял. Обычные слова читаются хорошо, имена и деревни часто с ошибками.",
    colsH: "Печатные графы", cols: [["Прозваніе крещаемыхъ", "Фамилия крещаемого, вписана поперёк на полях"], ["№", "Номер записи"], ["Число рожденія / крещенія", "День рождения / день крещения"], ["Когда, гдѣ, кто и кѣмъ … окрещенъ?", "Когда, где, кто и кем крещён, одною ли водою или со всеми обрядами"], ["Какихъ родителей …?", "Каких родителей, какого сословия или общества; когда и где родился"], ["Кто были … воспріемниками …?", "Кто по имени и фамилии были восприемниками и кто присутствовал"], ["Рукоприкладство свидѣтелей …", "Подписи свидетелей записи, по желанию"]],
    sideMargin: "На полях", sideDiffer: x => `В тексте записи машина прочла фамилию как «${x}»; чтение на полях надёжнее.`, sideNo: "№", sideBorn: "родился", sideBapt: "крещён", sideNote: "Позднейшая запись", sexM: "мальчик", sexF: "девочка", sideBy: "Боковые графы прочитаны машиной один раз.",
    heads: {"margin": "Прозваніе крещаемыхъ", "no": "№", "dates": "Число рожденія / крещенія", "baptism": "Когда, гдѣ, кто и кѣмъ окрещенъ", "parents": "Какихъ родителей …", "godparents": "Кто были воспріемниками …", "sign": "Рукоприкладство свидѣтелей"},
    clothH: 'Ткань и закладка',
    cloth1: 'Переплёт и закладка — настоящие жемайтские ткани из собрания Национального музея Литвы. Фотографии музея используются по лицензии CC BY 4.0.',
    
    ph: 'Имя, деревня или дата, 1886–1890', chooseH: 'Выберите запись', chooseP: 'Наведите указатель на строку книги, чтобы прочитать её. Щёлкните, чтобы оставить открытой.',
    everyH: 'Вся страница в расшифровке', everyP: 'Наведите указатель на листок, чтобы увидеть рукопись под ним, или выберите запись.',
    bapt: 'Крещение', born: 'рождение', marks: 'Закладка отмечает эту запись.', move: 'Перенести закладку сюда', from: 'Прочитано из: ',
    key: 'Здесь показана машинная расшифровка рукописи в старой орфографии, со всеми её ошибками. Справа от неё — английский перевод.',
    warn: 'Прочитано и переведено машиной; никто не проверял. Доверяйте рукописи, а не расшифровке.',
    sources: 'Источники', register: 'Метрическая книга: Плунгянский римско-католический приход, записи о рождении и крещении за 1886–1890 гг., Литовский государственный исторический архив, 1827/1/23, с сайта <a href="https://www.epaveldas.lt/">epaveldas.lt</a> (некоммерческое использование).',
    museum: 'Национальный музей Литвы', showR: 'Показать правую страницу', showL: 'Показать левую страницу',
    none: 'Ничего похожего не найдено. Попробуйте меньше букв: написание в книге сильно разнится.', noName: 'имя не прочитано', noDate: 'дата не прочитана',
    found: n => `Записей: ${n}`, more: n => `Показаны первые ${n}.`, away: 'Серые записи находятся на страницах, которых пока нет в этом образце.',
    tips: 'Введите имя в любом написании, деревню или дату, например «10 января 1888», «03.1887» или «#8».',
    no: '№', scan: 'скан', onDate: 'крещение или рождение', anyText: 'совпадает с', entryNo: 'номер записи', and: 'и',
    cloth: { plunge: 'Ткань переплёта: покрывало из шерсти и льна (дивонас), конец XIX в., дер. Палушчяй, Плунгеский район' },
    ribbon: { mazeikiai: 'Закладка: плетёный шерстяной пояс, 1930 г., дер. Мейноряй, Мажейкский район' } },
};
const X = {
  en: { nBooks: n => n === 1 ? '1 book' : `${n} books`, nWait: n => `${n} not read yet`, kinds: { baptisms: 'baptisms', marriages: 'marriages', deaths: 'deaths' },
    allRegs: 'All registers', inAll: 'all registers', yearsT: 'Years', phIn: w => `Name, village or date: ${w}`, foundIn: (n, w) => `${n === 1 ? '1 entry' : n + ' entries'} in ${w}`,
    progress: (a, b) => `${a} of ${b} indexes read so far; more results may follow.`, noneIn: w => `Nothing close to that in ${w}. Try fewer letters; spellings in the registers vary a lot.`,
    shelfH: 'Choose a book or a year', shelfHere: 'open now', shelfX: 'Close', searching: 'Getting the index of names ready…', noIndex: 'The index of names did not load. Check the connection and type again.',
    shelfN: n => `${n.toLocaleString('en-GB')} entries`, shelfWait: 'not read yet',
    sub: w => `Parish registers of Samogitia. Plungė, baptisms, ${w}`, front: 'pages without entries', to: ' to ',
    untranslated: 'Not translated yet, so this is the machine’s Russian reading.', ltMissing: '', where: (a, b) => `Scan ${a} of ${b}`,
    prev: 'Turn back a page', next: 'Turn to the next page', nothing: 'No entries were found on these two pages.' },
  lt: { nBooks: n => `knygų: ${n}`, nWait: n => `dar neperskaityta: ${n}`, kinds: { baptisms: 'krikštai', marriages: 'santuokos', deaths: 'mirtys' },
    allRegs: 'Visos knygos', inAll: 'visos knygos', yearsT: 'Metai', phIn: w => `Vardas, kaimas arba data: ${w}`, foundIn: (n, w) => `Įrašų: ${n} (${w})`,
    progress: (a, b) => `Įkelta rodyklių: ${a} iš ${b}; rezultatų gali padaugėti.`, noneIn: w => `Nieko panašaus nerasta (${w}). Bandykite mažiau raidžių: rašyba knygose labai įvairuoja.`,
    shelfH: 'Pasirinkite knygą arba metus', shelfHere: 'atversta dabar', shelfX: 'Uždaryti', searching: 'Ruošiama vardų rodyklė…', noIndex: 'Vardų rodyklės įkelti nepavyko. Patikrinkite ryšį ir rašykite dar kartą.',
    shelfN: n => `${n.toLocaleString('lt-LT')} įrašai`, shelfWait: 'dar neperskaityta',
    sub: w => `Žemaitijos parapijų knygos. Plungė, krikštai, ${w}`, front: 'puslapiai be įrašų', to: ' – ',
    untranslated: 'Dar neišversta, todėl rodomas mašinos perskaitytas rusiškas tekstas.', ltMissing: 'Lietuviško vertimo dar nėra, rodomas angliškas.', where: (a, b) => `${a} skenas iš ${b}`,
    prev: 'Atversti ankstesnį puslapį', next: 'Versti kitą puslapį', nothing: 'Šiuose dviejuose puslapiuose įrašų nerasta.' },
  pl: { nBooks: n => `ksiąg: ${n}`, nWait: n => `jeszcze nieodczytane: ${n}`, kinds: { baptisms: 'chrzty', marriages: 'śluby', deaths: 'zgony' },
    allRegs: 'Wszystkie księgi', inAll: 'wszystkie księgi', yearsT: 'Lata', phIn: w => `Nazwisko, wieś lub data: ${w}`, foundIn: (n, w) => `Wpisów: ${n} (${w})`,
    progress: (a, b) => `Wczytano indeksów: ${a} z ${b}; wyników może przybyć.`, noneIn: w => `Nie znaleziono nic podobnego (${w}). Spróbuj mniej liter: pisownia w księgach bardzo się różni.`,
    shelfH: 'Wybierz księgę lub rok', shelfHere: 'otwarta teraz', shelfX: 'Zamknij', searching: 'Przygotowuję indeks nazwisk…', noIndex: 'Nie udało się wczytać indeksu nazwisk. Sprawdź połączenie i wpisz ponownie.',
    shelfN: n => `${n.toLocaleString('pl-PL')} wpisów`, shelfWait: 'jeszcze nieodczytana',
    sub: w => `Księgi parafialne Żmudzi. Płungiany, chrzty, ${w}`, front: 'strony bez wpisów', to: ' – ',
    untranslated: 'Jeszcze nie przetłumaczono, więc to rosyjski odczyt maszyny.', ltMissing: 'Polskiego tłumaczenia jeszcze nie ma, pokazano angielskie.', where: (a, b) => `Skan ${a} z ${b}`,
    prev: 'Przewróć stronę wstecz', next: 'Przewróć na następną stronę', nothing: 'Na tych dwóch stronach nie znaleziono wpisów.' },
  ru: { nBooks: n => `книг: ${n}`, nWait: n => `ещё не прочитано: ${n}`, kinds: { baptisms: 'крещения', marriages: 'браки', deaths: 'смерти' },
    allRegs: 'Все книги', inAll: 'все книги', yearsT: 'Годы', phIn: w => `Имя, деревня или дата: ${w}`, foundIn: (n, w) => `Записей: ${n} (${w})`,
    progress: (a, b) => `Загружено указателей: ${a} из ${b}; результатов может прибавиться.`, noneIn: w => `Ничего похожего не найдено (${w}). Попробуйте меньше букв: написание в книгах сильно разнится.`,
    shelfH: 'Выберите книгу или год', shelfHere: 'открыта сейчас', shelfX: 'Закрыть', searching: 'Готовится указатель имён…', noIndex: 'Указатель имён не загрузился. Проверьте соединение и введите запрос ещё раз.',
    shelfN: n => `записей: ${n.toLocaleString('ru-RU')}`, shelfWait: 'ещё не прочитана',
    sub: w => `Приходские книги Жемайтии. Плунге, крещения, ${w}`, front: 'страницы без записей', to: ' – ',
    untranslated: '', ltMissing: '', where: (a, b) => `Скан ${a} из ${b}`,
    prev: 'Перелистнуть назад', next: 'Перелистнуть вперёд', nothing: 'На этих двух страницах записей не найдено.' },
};
for (const k in X) Object.assign(T[k], X[k]);
/* strings that name the parish, the years or the archive file */
const EPAV = '<a href="https://www.epaveldas.lt/">epaveldas.lt</a>';
const BOOKTEXT = (N => ({
  en: { sub: w => `baptisms, ${w}`,
    about1: `From baptism to burial, a Catholic life in Samogitia was written into the parish books. Every parish kept registers, metrikai in Lithuanian, of baptisms, marriages and deaths. This is one of them: the baptisms of ${N.en.name} parish, in the diocese of Samogitia, for ${Y0} to ${Y1}.`,
    about2: `In these years ${N.en.name} lay in the Russian Empire, in ${N.en.county} county of Kovno governorate, and the registers had to be kept in Russian. So the priest wrote Lithuanian and Polish names in Russian letters, into a printed Russian form, and dated them by the old Julian calendar, ${LATE ? 'twelve days behind the one we use, thirteen from March 1900' : 'twelve days behind the one we use'}.`,
    ph: `Name, village or date, ${Y0} to ${Y1}`,
    register: `Roman Catholic parish of ${N.en.name}, births and baptisms ${Y0}–${Y1}. Lithuanian State Historical Archives, ${BK.archive}, from ${EPAV}; the scans are for non-commercial use.`,
    tips: `Try a name in any spelling, a village, or a date such as “10 January ${YMID}”, “03.${YMID}” or “#8”.` },
  lt: { sub: w => `krikštai, ${w}`,
    about1: `Nuo krikšto iki laidotuvių Žemaitijos kataliko gyvenimas buvo užrašomas parapijos knygose. Kiekviena parapija vedė krikšto, santuokos ir mirties metrikus. Čia viena tokių knygų: Žemaičių vyskupijos ${N.lt.gen} parapijos krikšto metrikai, ${Y0}–${Y1} m.`,
    about2: `Šiais metais ${N.lt.name} priklausė Rusijos imperijai, Kauno gubernijos ${N.lt.countyGen} apskričiai, ir metrikus reikėjo rašyti rusiškai. Todėl kunigas lietuviškus ir lenkiškus vardus rašė rusiškomis raidėmis į spausdintą rusišką formą, o datas žymėjo pagal senąjį Julijaus kalendorių, ${LATE ? 'dvylika, o nuo 1900 m. kovo trylika dienų' : 'dvylika dienų'} atsiliekantį nuo dabartinio.`,
    ph: `Vardas, kaimas arba data, ${Y0}–${Y1} m.`,
    register: `${N.lt.gen} Romos katalikų parapijos gimimo ir krikšto metrikai, ${Y0}–${Y1} m. Lietuvos valstybės istorijos archyvas, ${BK.archive}, iš ${EPAV}; skenai skirti nekomerciniam naudojimui.`,
    tips: `Rašykite vardą bet kokia rašyba, kaimą arba datą, pvz., „${YMID} sausio 10“, „03.${YMID}“ ar „#8“.` },
  pl: { sub: w => `chrzty, ${w}`,
    about1: `Od chrztu po pogrzeb życie katolika na Żmudzi zapisywano w księgach parafialnych. Każda parafia prowadziła metryki chrztów, ślubów i zgonów. To jedna z nich: metryki chrztów parafii ${N.pl.name} w diecezji żmudzkiej za lata ${Y0}–${Y1}.`,
    about2: `W tych latach ${N.pl.name} ${N.pl.lay} w Cesarstwie Rosyjskim, w powiecie ${N.pl.countyLoc} guberni kowieńskiej, a metryki należało prowadzić po rosyjsku. Ksiądz zapisywał więc litewskie i polskie imiona i nazwiska rosyjskimi literami w drukowanym rosyjskim formularzu i datował je według dawnego kalendarza juliańskiego, o ${LATE ? 'dwanaście, a od marca 1900 roku o trzynaście dni' : 'dwanaście dni'} wcześniejszego od dzisiejszego.`,
    ph: `Nazwisko, wieś lub data, lata ${Y0}–${Y1}`,
    register: `Parafia rzymskokatolicka w ${N.pl.loc}, metryki urodzeń i chrztów ${Y0}–${Y1}. Litewskie Państwowe Archiwum Historyczne, ${BK.archive}, z ${EPAV}; skany do użytku niekomercyjnego.`,
    tips: `Wpisz nazwisko w dowolnej pisowni, wieś albo datę, np. „10 stycznia ${YMID}”, „03.${YMID}” lub „#8”.` },
  ru: { sub: w => `крещения, ${w}`,
    about1: `От крещения до погребения жизнь католика в Жемайтии записывалась в приходские книги. Каждый приход вёл метрические книги о крещениях, браках и смертях. Перед вами одна из них: книга о крещениях ${N.ru.adjGen} прихода Жемайтской епархии за ${Y0}–${Y1} годы.`,
    about2: `В эти годы ${N.ru.name} ${N.ru.was} в Российскую империю, в ${N.ru.county} уезд Ковенской губернии, и метрики полагалось вести по-русски. Поэтому священник вписывал литовские и польские имена русскими буквами в печатный русский бланк, а даты ставил по старому юлианскому календарю, который отстаёт от нынешнего на ${LATE ? 'двенадцать, а с марта 1900 года на тринадцать дней' : 'двенадцать дней'}.`,
    ph: `Имя, деревня или дата, ${Y0}–${Y1}`,
    register: `${N.ru.adjNom} римско-католический приход, записи о рождении и крещении за ${Y0}–${Y1} гг. Литовский государственный исторический архив, ${BK.archive}, с сайта ${EPAV}; сканы только для некоммерческого использования.`,
    tips: `Введите имя в любом написании, деревню или дату, например «10 января ${YMID}», «03.${YMID}» или «#8».` },
}))(PARISH.names);
for (const k in BOOKTEXT) Object.assign(T[k], BOOKTEXT[k]);
/* one look for every book: the Plungė bedspread on the cover, the Mažeikiai sash for a ribbon (museum numbers, for the credits) */
const CLOTH = 'plunge', RIBBON = 'mazeikiai', LIMIS = { plunge: '1056757085', mazeikiai: '914006288' };
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let lang = 'en';
const t = () => T[lang];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = n => String(n).padStart(4, '0');
const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function showDate(d, noYear) {
  if (!d) return '';
  const [y, m, dd] = d.split('-').map(Number);
  const opt = { month: 'long' }; if (dd) opt.day = 'numeric'; if (!noYear) opt.year = 'numeric';
  return new Intl.DateTimeFormat(LOCALE[lang], { ...opt, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, dd || 1))).replace(/\.$/, '');
}

/* the open spread */
let S = null, pages = {}, byRow = {}, slip = null;
let pinned = null, hovered = null;
/* What render() last did, so that moving the pointer only touches what changes: each row's leaves
   and bands (an entry of a two-page form has them on both pages), the row whose leaves are showing
   (or all of them, reading the whole page), the band marked as held open, the rows whose leaves
   have their text in the current language, and what the paper slip was last written for. */
let rowLeaves = {}, rowBands = {}, lit = null, litAll = false, pressed = null, slipKey = '';
const filled = new Set();
const MARK = BK.dir === 'book' ? 'ribbon' : 'ribbon:' + BK.dir;      // each book keeps its own ribbon place
let marked = (() => { try { return JSON.parse(store.get(MARK)) || null; } catch { return null; } })() || { row: BK.row || '', scan: BK.scan };
const params = new URLSearchParams(location.hash.slice(1));
const cache = {};
// Page images live in a Hugging Face dataset (brezgis/samogita-records: pages/<parish>-<archive file>/NNNN_L.webp),
// not in this repository. A copy of the site that has the images beside it (made with
// site/make_pages_webp.py) uses those on any other host, or with ?pages=local. On localhost the published images
// are the default, so that a fresh clone works.
const PAGES_HF = `https://huggingface.co/datasets/brezgis/samogita-records/resolve/main/pages/${BK.parish}-${BK.archive.replace(/\//g, '-')}/`;
const PAGES_LOCAL = new URLSearchParams(location.search).get('pages') === 'local' ||
  (new URLSearchParams(location.search).get('pages') !== 'hf' && !/(^|\.)brezgis\.com$|\.github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname));
const pageSrc = img => { const f = img.split('/').pop().replace(/\.jpg$/, '.webp'); return PAGES_LOCAL ? `img/pages/${f}` : PAGES_HF + f; };
const loadSpread = scan => cache[scan] || (cache[scan] = fetch(`spreads/${pad(scan)}.json`).then(r => r.json()).then(S => {
  for (const s of ['L', 'R']) if (S.pages && S.pages[s]) S.pages[s].img = pageSrc(S.pages[s].img);
  return S; }));

/* Where each page of a spread lies. Usually a page fills its half of the book. But some scans are
   loose sheets photographed in the book (a letter, a typed note, a half page) or covers, much
   shorter or taller than the page facing them. Such a sheet, if it holds no entries, is shown as
   a slip lying on a plain paper page: the page area takes the facing page's size and the sheet
   keeps its own proportions and its true size beside it (both are cut from one photograph), shrunk
   only if it would not fit. Which of the two is the odd one is told by the book's usual page
   proportion (book.js: ratio). Each side: w, h of the page area; src; and for a slip x, y, fw, fh,
   the sheet's place as fractions of that area. */
const USUAL = BK.ratio || 1.62;
const slipBox = (fw, fh) => ({ fw, fh, x: (1 - fw) / 2, y: fh > .8 ? (1 - fh) / 2 : Math.min(.035, 1 - fh), slip: true });
function layout(sp) {
  const P = sp.pages, g = {};
  for (const s of ['L', 'R']) g[s] = { src: P[s].img, w: P[s].w, h: P[s].h };
  if (Math.abs(P.L.h - P.R.h) / Math.max(P.L.h, P.R.h) > .06) {
    const off = s => Math.abs(P[s].h / P[s].w - USUAL), odd = off('L') > off('R') ? 'L' : 'R', N = P[odd === 'L' ? 'R' : 'L'];
    if (!sp.entries.some(e => e.side === odd || (e.band2 && e.band2.side === odd) || Object.values(e.cellSide || {}).includes(odd))) {
      const k = Math.min(1, .94 * N.w / P[odd].w, .95 * N.h / P[odd].h);
      g[odd] = { src: P[odd].img, w: N.w, h: N.h, ...slipBox(P[odd].w * k / N.w, P[odd].h * k / N.h) };
    }
  }
  return g;
}
/* the same for a thumbnail on a riffling leaf, where only the picture's own proportions are known */
function thumbFace(src, im) {
  const r = im.naturalHeight / im.naturalWidth;
  if (Math.abs(r - USUAL) <= .12) return { src };
  return { src, ...(r < USUAL ? slipBox(.94, .94 * r / USUAL) : slipBox(.95 * USUAL / r, .95)) };
}
/* Paint a page (or one of n vertical strips of it, the j-th from the page's left edge) on el. */
function paint(el, d, j = 0, n = 1) {
  el.classList.remove('blank'); el.classList.toggle('loose', !!d.slip);
  el.style.backgroundImage = `url("${d.src}")`;
  if (!d.slip) { el.style.backgroundSize = ''; el.style.backgroundPosition = ''; if (n > 1) el.style.backgroundPositionX = j / (n - 1) * 100 + '%'; return; }
  const dx = 1 / n - d.fw, dy = 1 - d.fh;
  el.style.backgroundSize = `${d.fw * n * 100}% ${d.fh * 100}%`;
  el.style.backgroundPosition = `${Math.abs(dx) < 1e-4 ? 0 : (d.x - j / n) / dx * 100}% ${dy < 1e-4 ? 0 : d.y / dy * 100}%`;
}
let G = null;                 // layout of the open spread
const shown = (e, l = lang) => e.html[l] ? l : e.html.en && l !== 'ru' ? 'en' : 'ru';

function buildPages(late) {      // late: the scans may not be here yet (the first spread, or a turn that would not wait)
  block.innerHTML = ''; pages = {}; byRow = {};
  rowLeaves = {}; rowBands = {}; lit = null; litAll = false; pressed = null; slipKey = ''; filled.clear();
  G = layout(S);
  block.style.gridTemplateColumns = `${G.L.w}fr ${G.R.w}fr`;
  for (const side of ['L', 'R']) {
    const g = G[side], p = el('div', 'page' + (g.slip ? ' insert' : '')); p.dataset.side = side; p.style.aspectRatio = `${g.w} / ${g.h}`;
    const img = el('img'), src = S.pages[side].img;
    // a page image that fails to arrive is asked for again (three times) instead of leaving its caption
    img.onerror = () => { const n = +(img.dataset.retry || 0); if (n < 3) { img.dataset.retry = n + 1; setTimeout(() => { img.src = `${src}?retry=${n + 1}`; }, 500 * (n + 1)); } };
    img.decoding = 'async'; if (late) img.fetchPriority = 'high';
    img.src = src; img.alt = side === 'L' ? 'Left-hand page of the register' : 'Right-hand page of the register'; img.draggable = false;
    if (g.slip) Object.assign(img.style, { left: g.x * 100 + '%', top: g.y * 100 + '%', width: g.fw * 100 + '%', height: g.fh * 100 + '%' });
    // Until a late scan is here the page shows its small copy (the one the riffling leaves carry), or
    // the empty ruled form the book opened with, never bare paper, and the scan comes up over it
    // (as filmed; on warm paper what is under would show through, so there the scan just appears).
    if (late && !g.slip && !img.complete && body.dataset.paper === 'film') {
      p.classList.add('blank'); img.style.opacity = 0;
      const bare = () => { p.classList.remove('blank'); p.style.background = ''; };
      thumb(S.scan, side).then(d => { if (d && !d.slip && p.isConnected && p.classList.contains('blank')) p.style.background = `#fff url("${d.src}") 0 0/100% 100% no-repeat`; });
      const come = () => {
        img.style.opacity = '';
        const a = reduced() ? null : img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
        a ? a.finished.then(bare, bare) : bare();
      };
      img.addEventListener('load', come, { once: true });
      img.addEventListener('error', () => { img.style.opacity = ''; bare(); }, { once: true });
    }
    p.append(img, el('div', 'tint'), el('div', 'fold'));
    for (const [cls, d] of [['out', side === 'L' ? -1 : 1], ['in', side === 'L' ? 1 : -1]]) {      // the page's edges turn it (see .pe in the page's styles)
      const b = el('button', 'pe ' + cls); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); b.onclick = () => edgeStep(d);
      p.append(b);
    }
    pages[side] = p; block.append(p);
  }
  for (const e of S.entries) {
    byRow[e.row] = e;
    const p = pages[e.side], b = el('button', 'band');
    b.type = 'button'; b.dataset.row = e.row; b.setAttribute('aria-pressed', 'false');
    b.style.top = e.band[0] + '%'; b.style.height = (e.band[1] - e.band[0]) + '%';
    p.append(b); rowBands[e.row] = [b]; rowLeaves[e.row] = [];
    if (e.band2 && pages[e.band2.side]) {          // two-page form: the entry continues on the facing page
      const b2 = b.cloneNode(false);
      b2.style.top = e.band2.band[0] + '%'; b2.style.height = (e.band2.band[1] - e.band2.band[0]) + '%';
      pages[e.band2.side].append(b2); rowBands[e.row].push(b2);
    }
    const boxesFor = Object.assign({}, e.cells, e.sideBox ? { side: e.sideBox } : {});
    for (const c of Object.keys(boxesFor)) {
      const l = el('div', 'leaf' + (c === 'side' ? ' side' : '')); l.dataset.row = e.row; l.dataset.cell = c;
      const [x0, y0, x1, y1] = boxesFor[c];
      l.style.left = x0 + '%'; l.style.top = y0 + '%'; l.style.width = (x1 - x0) + '%'; l.style.minHeight = (y1 - y0) + '%';
      (pages[e.cellSide && e.cellSide[c]] || p).append(l); rowLeaves[e.row].push(l);
    }
  }
  headZones();
  slip = el('div', 'slip'); block.append(slip);
  fillLeaves();
}
/* A row's leaves get their text the first time they are shown (and again after a change of language),
   so a spread is laid out without the text of forty hidden leaves. */
const drafts = root => root.querySelectorAll('[data-draft]').forEach(s => s.title = t().from + s.dataset.draft);
function fillRow(row) {
  if (filled.has(row)) return;
  filled.add(row);
  const e = byRow[row], s = shown(e), h = e.html[s];
  for (const l of rowLeaves[row]) { l.lang = s; l.innerHTML = (h && h[l.dataset.cell]) || (e.html.ru[l.dataset.cell] || ''); drafts(l); }
}
function fillLeaves() {          // after a spread is built or the language changes
  filled.clear();
  if (litAll) for (const r in rowLeaves) fillRow(r); else if (lit) fillRow(lit);
  block.querySelectorAll('.leaf.head').forEach(l => { l.lang = lang; l.textContent = t().heads[l.dataset.head] || ''; });
  for (const r in rowBands) { const name = plain(fullName(byRow[r])); for (const b of rowBands[r]) b.setAttribute('aria-label', name); }
}
const fullName = e => lang === 'ru' || !e.child ? esc([e.childRu, e.surnameRu].filter(Boolean).join(' ') || t().noName)
  : esc(lang === 'pl' && e.childPl || e.child) + (e.surname ? ` <span class="${e.surnameQ ? 'u' : ''}">${esc(lang === 'lt' && e.surnameLt || lang === 'pl' && e.surnamePl || e.surname)}</span>` : '');
const plain = h => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const current = () => pinned || hovered;      // a held entry stays until it is let go

function sideHtml(e) {           // printed columns 1-3: margin surname, No., sex, days, later notes
  const c = e.sideCols, L = t();
  if (!c) return '';
  // the margin and the parents column write the same surname twice; the heading carries the
  // reconciled form, so the margin is quoted as written and a second form only when they differ
  const rend = e.surnameSrc ? '' : lang === 'lt' ? c.margin_lt : lang === 'en' ? c.margin_en : '';
  const differ = e.surnameAlt && lang !== 'ru' ? ` <span class="ed">${L.sideDiffer(esc(e.surnameAlt))}</span>` : '';
  const sex = c.sex === 'M' ? L.sexM : c.sex === 'F' ? L.sexF : '';
  const bits = [c.entry_no && `${L.sideNo} ${esc(c.entry_no)}`, sex, c.birth_day && `${L.sideBorn} ${esc(c.birth_day)}`,
    c.baptism_day && `${L.sideBapt} ${esc(c.baptism_day)}`].filter(Boolean);
  const margin = c.margin_surname ? `${L.sideMargin}: <span lang="ru">${esc(c.margin_surname)}</span>${rend ? ` (${esc(rend)})` : ''}${differ}` : '';
  const noteT = lang === 'lt' ? c.notes_lt : lang === 'en' || lang === 'pl' ? c.notes_en : c.notes_ru;
  const note = c.notes_ru ? `<p class="side-note">${L.sideNote}: ${esc(noteT || c.notes_ru)}</p>` : '';
  return `<p class="side">${[margin, bits.join(', ')].filter(Boolean).join(' · ')}</p>${note}`;
}
/* Show what is open. Called on every move from one row to another, so it only touches what changed:
   the leaves of the row left and of the row entered, the band held open, the slip (in slip mode
   only) and the desk (only when its entry changes). now: whatever closes, closes without lingering. */
const setOn = (row, on) => { if (!rowLeaves[row]) return; if (on) fillRow(row); for (const l of rowLeaves[row]) l.classList.toggle('on', on); };
function render(now) {
  if (!S) return;
  const mode = body.dataset.read, cur = current() || null, e = byRow[cur];
  book.classList.toggle('has-pick', !!cur);
  if ((mode === 'every') !== litAll) { litAll = !litAll; lit = null; for (const r in rowLeaves) setOn(r, litAll); }
  if (!litAll) {
    const want = null;
    if (want !== lit) { setOn(lit, false); setOn(want, true); lit = want; }
  }
  if (pinned !== pressed) {
    for (const r of [pressed, pinned]) for (const b of rowBands[r] || []) b.setAttribute('aria-pressed', String(r === pinned));
    pressed = pinned;
  }
  drawSlip(mode === 'slip' ? e : null); drawReader(mode === 'one' ? e : null);
  $('.ribbon').classList.toggle('tucked', marked.scan !== S.scan);
  syncDesk(now);
}
/* the heading and the line under it, as the slip and the desk both give them */
function heading(e) {
  const L = t(), s = shown(e), issues = e.issues[lang] || (lang !== 'ru' && e.issues.en) || '';
  const when = [e.date && `${L.bapt}: ${showDate(e.date)}`, e.born && `${L.born} ${showDate(e.born)}`].filter(Boolean).join(', ');
  return { s, issues, when, title: `${e.n ? e.n + '. ' : ''}${fullName(e)}` };
}
function drawSlip(e) {
  const key = e ? e.row + '|' + lang : '';
  if (key === slipKey) return;
  slipKey = key;
  slip.classList.toggle('on', !!e);
  if (!e) return;
  const { s, issues, when, title } = heading(e), h = e.html[s];
  slip.innerHTML = `<h2>${title}</h2><p class="when">${when}</p><p>${h.baptism}</p><p>${h.parents}</p><p>${h.godparents}</p>${sideHtml(e)}
    <dl>${e.names.map(([ru, en]) => `<dt lang="ru">${esc(ru.trim())}</dt><dd>${esc(en.trim())}</dd>`).join('')}</dl><p class="note">${esc(issues)}</p>`;
  drafts(slip);
  slip.style.left = ((e.side === 'R' ? 0 : 50) + 3) + '%';
  slip.style.top = Math.max(3, Math.min(e.band[0] - 6, 38)) + '%';
}
function chrome() {            // everything around the pages that depends on which spread is open
  const L = t(), i = SPREADS.findIndex(m => m.scan === S.scan), m = SPREADS[i];
  const ds = S.entries.filter(e => e.date && e.y === m.y && +e.date.slice(0, 4) === m.y).map(e => e.date.slice(0, 7)).sort();
  let when = m.y ? String(m.y) : L.front;
  if (ds.length) {
    const a = ds[0], b = ds[ds.length - 1];
    when = a === b ? showDate(a) : showDate(a, true) + L.to + showDate(b);
  }
  $('#sub').textContent = L.sub(when);
  $('#where').textContent = L.where(S.scan, SPREADS.length); $('#scrub').setAttribute('aria-valuetext', `${when}. ${L.where(S.scan, SPREADS.length)}`);
  $('#scrub').value = i + 1; drawSash();
  $('#prev').disabled = $('#edgeL').disabled = i === 0; $('#next').disabled = $('#edgeR').disabled = i === SPREADS.length - 1;
  book.classList.toggle('at-first', i === 0); book.classList.toggle('at-last', i === SPREADS.length - 1);
  $('#prev').setAttribute('aria-label', L.prev); $('#next').setAttribute('aria-label', L.next);
  $('#edgeL').setAttribute('aria-label', L.prev); $('#edgeR').setAttribute('aria-label', L.next);
  document.querySelectorAll('.years button, .yrs button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.y === m.y)));
  params.set('s', S.scan); pinned ? params.set('pick', pinned) : params.delete('pick'); params.set('lang', lang);
  history.replaceState(null, '', '#' + params);
}

/* turning pages */
let turning = false;
/* Page images got ready ahead of a turn: fetched and decoded, and kept (a few) so the leaf can
   move the moment it is asked to. */
const readied = new Map();
function ready(src) {
  if (!readied.has(src)) {
    const im = new Image(); im.src = src;
    readied.set(src, (im.decode ? im.decode() : new Promise(res => { im.onload = im.onerror = res; })).then(() => im, () => im));
    if (readied.size > 12) readied.delete(readied.keys().next().value);
  }
  return readied.get(src);
}
/* The same, for a turn about to be made: a picture got ready a while ago may have had its decoded
   copy dropped since (the browser keeps those only for a time), so it is asked for again; this is
   immediate when it is still there. */
const fresh = src => ready(src).then(im => im.naturalWidth && im.decode ? im.decode().then(() => im, () => im) : im);
/* get the spreads around the i-th ready: the next in the direction of travel (and the one after it), then the one behind */
function near(i, ds) {
  for (const d of ds) { const m = SPREADS[i + d]; if (m) loadSpread(m.scan).then(n => { ready(n.pages.L.img); ready(n.pages.R.img); }, () => {}); }
}

/* The turning leaf. A sheet of paper bends: it is cut into narrow vertical strips, each hinged on
   the one before it, so the free edge can lift ahead of the rest and settle after it. The first
   strip is hinged at the spine and carries the turn; the others only add the bend. Each strip
   shows its slice of the outgoing page on the front and of the incoming page on the back. */
const STRIPS = 8, TURN_MS = 820;
const FREEZE = params.has('turn') ? Math.max(0, Math.min(1, +params.get('turn'))) : null;   // #turn=0.4 holds a demonstration turn at 40%, to look at it
/* One sheet of n strips over the page at rect (left, width, height in px). front and rear say what
   is on each side (see layout); a side without one is an empty ruled form (.blank). */
function makeFlip(rect, fwd, front, rear, n = STRIPS) {
  const flip = el('div', 'flip ' + (fwd ? 'fwd' : 'back'));
  Object.assign(flip.style, { left: rect.left + 'px', width: rect.width + 'px', height: rect.height + 'px' });
  flip.style.setProperty('--n', n);
  const segs = [], fronts = [], rears = [];
  let parent = flip;
  for (let k = 0; k < n; k++) {
    const seg = el('div', 'seg'), f = el('div', 'f front blank'), r = el('div', 'f rear blank');
    f.style.backgroundPositionX = (fwd ? k : n - 1 - k) / (n - 1) * 100 + '%'; r.style.backgroundPositionX = (fwd ? n - 1 - k : k) / (n - 1) * 100 + '%';
    f.append(el('div', 'shade')); r.append(el('div', 'shade'));
    seg.append(f, r); parent.append(seg); segs.push(seg); fronts.push(f); rears.push(r); parent = seg;
  }
  // strips are counted from the spine; which slice of its page a strip shows depends on the side it is on
  const sheet = { flip, segs, n,
    front: d => fronts.forEach((f, k) => paint(f, d, fwd ? k : n - 1 - k, n)),
    rear: d => rears.forEach((r, k) => paint(r, d, fwd ? n - 1 - k : k, n)) };
  if (front) sheet.front(front);
  if (rear) sheet.rear(rear);
  return sheet;
}
/* Turn one sheet over: the animations, not yet awaited. opt is the timing ({duration, delay, fill});
   sheer lets the page under the sheet show through it while it is in the air. */
function animateFlip(segs, fwd, opt, sheer) {
  const s = fwd ? -1 : 1, n = segs.length, q = (STRIPS - 1) / (n - 1), anims = [];
  const rot = a => `rotateY(${(s * a).toFixed(2)}deg)`;
  // the spine strip carries the whole turn, slow to leave and slow to land
  anims.push(segs[0].animate([{ transform: rot(0) }, { transform: rot(180) }], { ...opt, easing: 'cubic-bezier(.42,0,.26,1)' }));
  // every further strip bends on the one before: ahead of it while the page lifts, behind it while it falls
  // (fewer strips each bend more, so the sheet curls as far)
  segs.slice(1).forEach((seg, k) => {
    const lead = (4.2 + k * q * .9) * q, lag = (3.4 + k * q * .75) * q;
    anims.push(seg.animate([
      { transform: rot(0), easing: 'cubic-bezier(.3,0,.4,1)' },
      { transform: rot(lead), offset: .2, easing: 'cubic-bezier(.4,0,.6,1)' },
      { transform: rot(-lag), offset: .68, easing: 'cubic-bezier(.3,0,.3,1)' },
      { transform: rot(0) }], opt));
  });
  // light: the outgoing side darkens as it turns from the lamp, the incoming side clears as it comes down
  segs.forEach((seg, k) => {
    if (sheer) {      // in the air the sheet lets the page under it show through, more toward its free edge
      const thin = 1 - .3 * (k / (n - 1)) ** 1.6;
      if (thin < .995) for (const f of seg.querySelectorAll(':scope > .f')) anims.push(f.animate([{ opacity: 1 }, { opacity: thin, offset: .22 }, { opacity: thin, offset: .78 }, { opacity: 1 }], opt));
    }
    anims.push(seg.querySelector('.front .shade').animate([{ opacity: 0 }, { opacity: .34, offset: .5 }, { opacity: .34 }], opt));
    anims.push(seg.querySelector('.rear .shade').animate([{ opacity: .3 }, { opacity: .3, offset: .5 }, { opacity: 0 }], opt));
  });
  return anims;
}
const nextFrame = () => new Promise(res => { requestAnimationFrame(res); setTimeout(res, 80); });
const pageRect = side => ({ left: pages[side].offsetLeft, width: pages[side].offsetWidth, height: pages[side].offsetHeight });
const twoPages = () => pages.L && getComputedStyle(pages.R).display !== 'none' && getComputedStyle(pages.L).display !== 'none';

function buildLeaf(old, next, dir) {
  const stay = dir > 0 ? 'L' : 'R', turn = dir > 0 ? 'R' : 'L', fwd = dir > 0;
  const hold = el('div', 'hold'), o = old[stay];
  Object.assign(hold.style, { left: o.left + 'px', width: o.width + 'px', height: o.height + 'px' });
  paint(hold, o);
  const { flip, segs } = makeFlip(old[turn], fwd, old[turn], layout(next)[stay]);
  const cast = el('div', 'cast ' + (fwd ? 'fwd' : 'back'));
  return { nodes: [hold, cast, flip], segs, cast, fwd };
}
async function turnLeaf(leaf) {
  await nextFrame();                                                                    // one frame for the rebuilt spread under the leaf
  const opt = { duration: TURN_MS, fill: 'forwards' }, anims = animateFlip(leaf.segs, leaf.fwd, opt, true);
  anims.push(leaf.cast.animate([{ opacity: 0 }, { opacity: 1, offset: .45 }, { opacity: 0 }], { ...opt, easing: 'ease-in-out' }));
  if (FREEZE != null) { anims.forEach(a => { a.pause(); a.currentTime = TURN_MS * FREEZE; }); await new Promise(() => {}); }
  await Promise.race([anims[0].finished.catch(() => {}), new Promise(res => setTimeout(res, TURN_MS + 500))]);
}

/* The opening. On every load of the page (see the end of this file) the book is found with the wind
   in it: a handful of leaves go over one after another, each slower than the last, and the book
   lies open at the spread chosen. The spread itself is already laid out underneath. The leaves
   show the pages before it, from small copies (img/thumbs, site/make_thumbs.py) asked for the
   moment the script starts; a leaf whose picture has not come by the time it lifts is an empty
   ruled form, so nothing ever waits. The last leaf carries the left-hand page down on its back.
   Any click or key ends it at once, and that click or key then does what it would have done. One
   page at a time (narrow screens), or with reduced motion, the pages fade in. */
const RIFFLE = [[0, 540], [120, 580], [260, 630], [430, 700], [640, 790], [900, 920]];   // each leaf: starts at, takes (ms)
const RIFFLE_MS = Math.max(...RIFFLE.map(([d, t]) => d + t)), RIFFLE_STRIPS = 5;
const RIFFLE_HOLD = params.has('riffle') ? Math.max(0, Math.min(1, +params.get('riffle'))) : null;   // #riffle=0.4 holds the opening at 40%, to look at it
let endRiffle = null;
const thumbs = new Map(), kept = [];        // kept: the decoded pictures, held so they stay decoded
function thumb(scan, side) {            // asks once; resolves to what to paint, or null if the thumbnail cannot be had
  const src = `img/thumbs/${pad(scan)}_${side}.webp`;
  if (!thumbs.has(src)) {
    const im = new Image(); im.src = src;
    thumbs.set(src, (im.decode ? im.decode() : new Promise((res, rej) => { im.onload = res; im.onerror = rej; })).then(() => { kept.push(im); return thumbFace(src, im); }, () => null));
  }
  return thumbs.get(src);
}
/* the spreads the leaves pass: the ones just before the target (and after it, near the front of the book) */
function riffleRoute(scan) {
  const i = SPREADS.findIndex(m => m.scan === scan), N = RIFFLE.length;
  const full = SPREADS.filter((m, j) => m.n > 0 && j !== i).map(m => m.scan);        // register pages only: no covers, blanks or loose sheets
  const before = full.filter(sc => sc < scan).slice(-N), route = [...full.filter(sc => sc > scan).slice(0, N - before.length).reverse(), ...before];
  while (route.length < N) route.unshift(scan);
  for (const sc of [...route, scan]) { thumb(sc, 'L'); thumb(sc, 'R'); }
  return route;
}
async function riffle(route) {
  if (!twoPages() || reduced() || !route.length) {
    // the scans come up over the paper; the book itself is there throughout
    for (const im of block.querySelectorAll('.page > img')) im.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: 'ease-out' });
    await new Promise(res => setTimeout(res, 500));
    return;
  }
  const L = pageRect('L'), R = pageRect('R'), N = RIFFLE.length;
  let t0 = null;                                   // when the leaves start
  // a thumbnail goes on its face only if it is here before that face is seen in motion (by ms after the start)
  const face = (scan, side, by, put) => thumb(scan, side).then(d => { if (d && endRiffle && (RIFFLE_HOLD != null || t0 == null || performance.now() - t0 < by)) put(d); });
  const under = el('div', 'hold blank');           // the left-hand page stays covered until the last leaf lands on it
  Object.assign(under.style, { left: L.left + 'px', width: L.width + 'px', height: L.height + 'px' });
  const cast = el('div', 'cast fwd'), nodes = [under, cast], sheets = [];
  RIFFLE.forEach((_, i) => {
    const sheet = makeFlip(R, true, null, null, RIFFLE_STRIPS);
    sheet.flip.style.zIndex = 20 + N - i;          // the unturned leaves lie on the right, first leaf on top
    sheets.push(sheet); nodes.push(sheet.flip);
  });
  let full = false;
  // the last leaf's back becomes the left-hand page once its scan has arrived; if it never does
  // (a book whose scans are not on the site), the leaf stays an empty form
  ready(G.L.src).then(im => { if (endRiffle && im.naturalWidth) { full = true; sheets[N - 1].rear(G.L); } });
  book.classList.add('riffling');
  block.append(...nodes);
  let over;
  const done = new Promise(res => { over = res; });
  const anims = [];
  endRiffle = () => {                              // idempotent; runs in the same task as the click or key that skips
    if (!endRiffle) return;
    endRiffle = null;
    removeEventListener('pointerdown', endNow, true); removeEventListener('keydown', endNow, true);
    anims.forEach(a => { try { a.cancel(); } catch {} });
    nodes.forEach(n => n.remove());
    book.classList.remove('riffling');
    turning = false;
    over();
  };
  const endNow = ev => { if (ev.type !== 'keydown' || !/^(Shift|Control|Alt|Meta|Tab)$/.test(ev.key)) { if (endRiffle && ev.type === 'pointerdown') skipPress = true; endRiffle && endRiffle(); } };
  addEventListener('pointerdown', endNow, true); addEventListener('keydown', endNow, true);
  // every leaf: the right-hand page of the spread it leaves on its front, the left-hand page of the next on its back
  face(route[0], 'L', 150, d => paint(under, d));
  sheets.forEach((sheet, i) => {
    const [delay, duration] = RIFFLE[i];
    face(route[i], 'R', delay, sheet.front);
    if (i < N - 1) face(route[i + 1], 'L', delay + duration * .3, sheet.rear);
    else face(S.scan, 'L', delay + duration * .3, d => { if (!full) sheet.rear({ ...G.L, src: d.src }); });
  });
  await Promise.race([nextFrame(), done]);
  if (!endRiffle) return;
  t0 = performance.now();
  sheets.forEach(({ flip, segs }, i) => {
    const [delay, duration] = RIFFLE[i], opt = { delay, duration, fill: 'both' };
    anims.push(...animateFlip(segs, true, opt, false));
    // past upright the leaf belongs to the left-hand pile, on top of the leaves that landed before it
    // (eased like the spine strip, so half-way here is the moment the leaf stands upright)
    anims.push(flip.animate([{ zIndex: 20 + N - i }, { zIndex: 20 + N - i, offset: .5 }, { zIndex: 40 + i, offset: .5 }, { zIndex: 40 + i }], { ...opt, easing: 'cubic-bezier(.42,0,.26,1)' }));
  });
  anims.push(cast.animate([{ opacity: 0 }, { opacity: .9, offset: .12 }, { opacity: .9, offset: .7 }, { opacity: 0 }], { duration: RIFFLE_MS, fill: 'both', easing: 'ease-in-out' }));
  if (RIFFLE_HOLD != null) { anims.forEach(a => { a.pause(); a.currentTime = RIFFLE_MS * RIFFLE_HOLD; }); await new Promise(() => {}); }
  setTimeout(() => endRiffle && endRiffle(), RIFFLE_MS + 60);
  await done;
}
async function go(scan, row, quiet, opening) {
  if (turning) return;
  const i = Math.max(0, Math.min(SPREADS.length - 1, SPREADS.findIndex(m => m.scan === scan)));
  scan = SPREADS[i].scan;
  if (S && S.scan === scan) { if (row && byRow[row]) pick(row, true); return; }
  turning = true;
  hintOff();
  const next = await loadSpread(scan).catch(() => null);
  if (!next) { delete cache[scan]; turning = false; queued = 0; return; }      // the spread did not arrive: the book stays as it is and can be asked again
  // instant when the neighbour was got ready; the first spread is laid out at once and its scans fill in
  const here = !!S && await Promise.race([Promise.all([fresh(next.pages.L.img), fresh(next.pages.R.img)]).then(() => true), new Promise(res => setTimeout(res, 900, false))]);
  const dir = S ? Math.sign(scan - S.scan) : 0;
  const old = dir && !quiet && !reduced() && twoPages()
    ? Object.fromEntries(['L', 'R'].map(s => [s, { ...G[s], ...pageRect(s) }])) : null;
  let leaf;
  if (old) leaf = buildLeaf(old, next, dir);        // made from the outgoing spread's measurements, before the rebuild
  S = next; pinned = row && !opening && S.entries.some(e => e.row === row) ? row : null; hovered = null;
  buildPages(!here); stirred = false; lay = null; render(true); chrome();
  if (dir) near(i, [dir]);                          // the spread after this one, asked for while the leaf is in the air
  if (leaf) {
    block.append(...leaf.nodes);                    // same task as the rebuild: the new spread never shows early
    book.classList.add('turning');
    await turnLeaf(leaf);
    leaf.nodes.forEach(n => n.remove());
    book.classList.remove('turning');
  }
  if (opening) {                                    // an entry the address points at is held open once the leaves are down
    await riffle(opening);
    if (row && S === next && !pinned && byRow[row]) pinned = row;
  }
  turning = false;
  if (pinned) pick(pinned, true);
  near(i, dir < 0 ? [-1, -2, 1] : [1, 2, -1]);
  sayHint();
  if (queued) { const d = queued; queued = 0; step(d); }
}
/* One page on. A second press while a leaf is still in the air is kept and turns the next leaf as
   soon as this one is down (one press is kept, not a row of them). */
let queued = 0;
const step = d => {
  if (!S) return;
  if (turning) { if (!endRiffle) queued = d; return; }
  const i = SPREADS.findIndex(m => m.scan === S.scan) + d; if (SPREADS[i]) go(SPREADS[i].scan);
};
function pick(row, focus) {
  pinned = row; hovered = null;
  book.dataset.show = byRow[row].side; syncTurn(); render(); chrome();
  const b = block.querySelector(`.band[data-row="${row}"]`); if (focus) b.focus({ preventScroll: true });
  b.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
}
/* A pointer that merely happens to lie on a row when a spread appears opens nothing: the browser
   reports it as coming onto the row, but the reader has not moved. The first real movement does. */
let stirred = false, lay = null;          // lay: where the pointer was first seen lying after the spread appeared
const still = ev => { if (!lay) lay = [ev.screenX, ev.screenY]; return lay[0] === ev.screenX && lay[1] === ev.screenY; };
document.addEventListener('pointermove', ev => {
  if (stirred || ev.pointerType !== 'mouse' || still(ev)) return;
  stirred = true;
  const b = ev.target.closest && ev.target.closest('.band');
  if (b && block.contains(b) && b.dataset.row !== hovered) { hovered = b.dataset.row; render(); }
});
block.addEventListener('pointerover', ev => {
  if (ev.pointerType !== 'mouse' || (!stirred && still(ev))) return;
  stirred = true;
  const b = ev.target.closest('.band');
  if (b && b.dataset.row !== hovered) { hovered = b.dataset.row; render(); }
});
/* Leaving the book lets the entry go, except onto the desk: the desk may have come up under the
   pointer (a row low in the window), and it is where the entry's button is. */
block.addEventListener('pointerleave', ev => { if (hovered && !desk.contains(ev.relatedTarget)) { hovered = null; render(); } });
block.addEventListener('click', ev => { const b = ev.target.closest('.band'); if (!b) return; pinned = pinned === b.dataset.row ? null : b.dataset.row; hovered = null; render(!pinned); chrome(); });
document.addEventListener('keydown', ev => {
  if (menuOpen() && ev.key !== 'Escape') return;   // the menu of books has the keys while it is open
  const a = document.activeElement, typing = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
  if (ev.key === 'Escape') { pinned = hovered = null; stirred = false; lay = null; closeHits(); showMenu(false); render(true); chrome(); }
  // (the key is taken: a leaf in the air reaches past the window's edge, and the arrow would slide the whole page sideways)
  if (!typing && !ev.altKey && !ev.metaKey && !ev.ctrlKey && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) { ev.preventDefault(); step(ev.key === 'ArrowRight' ? 1 : -1); }
  if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && a.classList.contains('band')) {
    const rows = S.entries.map(e => e.row), i = rows.indexOf(a.dataset.row) + (ev.key === 'ArrowDown' ? 1 : -1);
    if (rows[i]) { ev.preventDefault(); pick(rows[i], true); }
  }
});
/* A click on the side of the book. With both pages showing it turns the leaf. With one page showing
   (narrow screens) it goes to the facing page first, and to the next spread from there. */
function edgeStep(d) {
  if (twoPages() || !S) return step(d);
  const onR = book.dataset.show === 'R';
  if (d > 0 ? !onR : onR) { book.dataset.show = onR ? 'L' : 'R'; syncTurn(); return; }
  const i = SPREADS.findIndex(m => m.scan === S.scan) + d;
  if (!SPREADS[i] || turning) return;
  book.dataset.show = d > 0 ? 'L' : 'R'; syncTurn(); step(d);
}
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);
$('#edgeL').onclick = () => edgeStep(-1); $('#edgeR').onclick = () => edgeStep(1);
/* the press that ends the opening riffle only ends it: if it was on the book's edge, no page turns */
let skipPress = false;
addEventListener('click', ev => { if (!skipPress) return; skipPress = false; if (ev.target.closest && ev.target.closest('.edge, .pe')) { ev.stopPropagation(); ev.preventDefault(); } }, true);
$('#scrub').max = SPREADS.length;
$('#scrub').addEventListener('input', ev => $('#where').textContent = t().where(SPREADS[ev.target.value - 1].scan, SPREADS.length));
$('#scrub').addEventListener('change', ev => go(SPREADS[ev.target.value - 1].scan));
/* the years of this book, in the row over the pages */
const span = b => b.years[0] === b.years[1] ? `${b.years[0]}` : `${b.years[0]}–${b.years[1]}`;
const YEARS = [...new Set(SPREADS.map(m => m.y).filter(Boolean))].sort();
const toYear = y => go(SPREADS.find(m => m.y === +y).scan);
$('#ribbonBtn').onclick = () => go(marked.scan, marked.row).then(() => { if (S.scan === marked.scan && byRow[marked.row]) pick(marked.row, true); });
/* Choosing a book: a plain menu on the subtitle line. Every parish's books by their years; the open
   book also lists its years; books not read yet are named but cannot be opened. */
const pickBtn = $('#pick'), menu = $('#menu');
let openParish = BK.parish;                       // the parish whose books are showing in the menu
function drawMenu() {
  const L = t();
  $('#pickT').textContent = `${PARISH.names[lang].name}, ${span(BK)}`; pickBtn.hidden = false;
  menu.setAttribute('aria-label', L.shelfH);
  const row = (b, tag, attr, note) => `<${tag} class="bk"${attr}><span>${span(b)}</span><i>${esc(note)}</i></${tag}>`;
  menu.innerHTML = LIB.parishes.map(p => {
    const open = p.id === openParish, read = p.books.filter(b => b.state === 'open');
    const head = `<button type="button" class="par" data-p="${esc(p.id)}" aria-expanded="${open}"><span>${esc(p.names[lang].name)}</span><i>${esc(read.length ? L.nBooks(read.length) : L.shelfWait)}</i></button>`;
    if (!open) return `<section>${head}</section>`;
    const kinds = [...new Set(p.books.map(b => b.kind || 'baptisms'))];      // baptisms, and later marriages and deaths, each under its name
    return `<section>${head}${kinds.map(k => {
      const mine = p.books.filter(b => (b.kind || 'baptisms') === k), wait = mine.filter(b => b.state !== 'open');
      return `${kinds.length > 1 ? `<h4>${esc(L.kinds[k] || k)}</h4>` : ''}<ul>${mine.filter(b => b.state === 'open').map(b => b.dir === BK.dir
        ? `<li class="here">${row(b, 'div', ' aria-current="true"', L.shelfHere)}<div class="yrs">${YEARS.map(y => `<button type="button" data-y="${y}">${y}</button>`).join('')}</div></li>`
        : `<li>${row(b, 'a', ` href="../${esc(b.dir)}/"`, L.shelfN(b.entries))}</li>`).join('')}${
        wait.length ? `<li class="wait"><div class="bk"><span>${esc(L.nWait(wait.length))}</span><i>${Math.min(...wait.map(b => b.years[0]))}–${Math.max(...wait.map(b => b.years[1]))}</i></div></li>` : ''}</ul>`;
    }).join('')}</section>`;
  }).join('');
  if (S) chrome();                                 // marks the open year
}
function foldParish(id, on) {
  openParish = on ? id : null; drawMenu();
  const b = [...menu.querySelectorAll('.par')].find(x => x.dataset.p === id); if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); }
}
const menuOpen = () => !menu.hidden;
function showMenu(on, refocus) {
  if (on === menuOpen()) return;
  if (on) closeHits();
  menu.hidden = !on; pickBtn.setAttribute('aria-expanded', String(on));
  if (on) { if (openParish !== BK.parish) { openParish = BK.parish; drawMenu(); } pickBtn.focus(); }   // opens on this book's parish; not every browser focuses a button on a click
  else if (refocus) pickBtn.focus();
}
pickBtn.onclick = () => showMenu(!menuOpen());
menu.addEventListener('click', ev => {
  const y = ev.target.closest('.yrs button'), p = ev.target.closest('.par');
  if (y) { showMenu(false, true); toYear(y.dataset.y); }
  if (p) foldParish(p.dataset.p, p.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('click', ev => { if (menuOpen() && ev.target.isConnected && !ev.target.closest('.pickwrap')) showMenu(false); });   // (a parish line redraws the menu and is gone by now)
$('.pickwrap').addEventListener('keydown', ev => {          // Escape closes; the arrow keys walk the list
  if (ev.key === 'Escape' && menuOpen()) { ev.stopPropagation(); showMenu(false, true); return; }
  const par = ev.target.closest && ev.target.closest('.par');           // right opens a parish, left closes it
  if (par && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) { ev.preventDefault(); foldParish(par.dataset.p, ev.key === 'ArrowRight'); return; }
  if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
  ev.preventDefault(); showMenu(true);
  const items = [...menu.querySelectorAll('a, button')], i = items.indexOf(document.activeElement);
  const to = items[ev.key === 'ArrowDown' ? Math.min(items.length - 1, i + 1) : i - 1];
  to ? to.focus() : pickBtn.focus();
});
addEventListener('pageshow', ev => { if (ev.persisted) showMenu(false); });   // Back from another book: the menu is not still open

/* The desk under the book: what the open entry says. It is not there until an entry is under the
   pointer or held open (a click, a tap, the keyboard); it then stays, at one height, while the
   pointer goes from row to row, and steps down a moment after the pointer has left the book, or at
   once on Escape, on its close button or when the held entry is let go. Closed by its button it
   stays away until an entry is held open (or the page is loaded again). While nothing is open the
   desk keeps the last entry's words, so it leaves as it was. */
const desk = $('#desk'), cap = $('#cap'), hint = $('#hint'), LINGER = 1300;
let deskClosed = false, deskKey = '', deskRow = null, leaving = null;
function fillDesk(e) {
  const here = marked.row === e.row, key = [S.scan, e.row, lang, here].join('|');
  if (key === deskKey) return;
  deskKey = key; deskRow = e.row;
  const L = t(), { s, issues, when, title } = heading(e), other = $('#ru');
  const note = s === lang ? '' : s === 'en' ? L.ltMissing : L.untranslated;
  cap.innerHTML = `<h2>${title}</h2><p>${[when, esc(issues)].filter(Boolean).join('. ')}</p>${note ? `<p>${note}</p>` : ''}
    ${here ? `<p>${L.marks}</p>` : `<button type="button" id="mark">${L.move}</button>`}`;
  const side = s === 'ru' ? (e.html.en ? 'en' : null) : 'ru';   // the desk shows the other side of the translation
  other.lang = side || 'ru';
  other.textContent = side ? ['baptism', 'parents', 'godparents'].map(c => plain(e.html[side][c])).join(' ') : '';
  if (deskScrolled) { desk.scrollTop = 0; deskScrolled = false; }   // (asked only when it was scrolled: setting it lays the page out)
}
let deskScrolled = false;
desk.addEventListener('scroll', () => { deskScrolled = true; }, { passive: true });
cap.addEventListener('click', ev => {              // the ribbon moves to the entry on the desk
  if (ev.target.id !== 'mark' || !S || !byRow[deskRow]) return;
  marked = { row: deskRow, scan: S.scan }; store.set(MARK, JSON.stringify(marked));
  fillDesk(byRow[deskRow]); $('.ribbon').classList.toggle('tucked', marked.scan !== S.scan);
});
const stay = () => { clearTimeout(leaving); leaving = null; };
function shutDesk() {
  stay();
  if (desk.contains(document.activeElement)) document.activeElement.blur();
  desk.classList.remove('open');
}
const linger = () => { stay(); leaving = setTimeout(() => { if (!byRow[current()] && !desk.contains(document.activeElement)) shutDesk(); }, LINGER); };
function syncDesk(now) {
  const e = byRow[current()];
  if (!pinned) deskWanted = false;
  deskClosed = !(pinned && deskWanted);
  stay();
  if (e) hintOff(true);
  if (e && !deskClosed) { fillDesk(e); desk.classList.add('open'); return; }
  if (!desk.classList.contains('open')) return;
  if (now || deskClosed) shutDesk(); else if (!desk.matches(':hover')) linger();
}
$('#deskX').onclick = () => { deskWanted = false; render(true); };
desk.addEventListener('pointerenter', stay);
desk.addEventListener('pointerleave', ev => {      // back to the book: the entry is still open; anywhere else lets it go
  if (hovered && !block.contains(ev.relatedTarget)) { hovered = null; render(); }
  else if (!byRow[current()]) linger();
});
desk.addEventListener('focusout', () => { if (!byRow[current()] && desk.classList.contains('open')) linger(); });
/* A word in passing where the desk will be: how to open an entry, for a reader who has not opened
   one yet (once a visit, and never again after the first entry opened), or that the spread has none. */
let hinted = store.get('hinted') === '1', told = false, hintT = null, hintOf = null;
function hintOn(text, ms) {
  hintOf = text; hint.textContent = text(); hint.classList.add('on');
  clearTimeout(hintT); hintT = setTimeout(() => hint.classList.remove('on'), ms);
}
function hintOff(used) {
  if (used && !hinted) { hinted = true; store.set('hinted', '1'); }
  if (hint.classList.contains('on')) { clearTimeout(hintT); hint.classList.remove('on'); }
}
function sayHint() {             // when a spread has settled
  if (!S || byRow[current()]) return;
  if (!S.entries.length) hintOn(() => t().nothing, 4200);
  else if (!hinted && !told) { told = true; hintOn(() => body.dataset.read === 'every' ? t().everyP : t().chooseP, 9000); }
}
const turn = $('#turn');
const syncTurn = () => turn.textContent = book.dataset.show === 'R' ? t().showL : t().showR;
turn.onclick = () => { book.dataset.show = book.dataset.show === 'R' ? 'L' : 'R'; syncTurn(); };

/* look (the try-on bar's choices can be set from the address, e.g. #paper=warm&room=dusk) and language.
   The cover cloth and the ribbon are the same for every book and are in the page itself. */
const form = $('#tryon'), AXES = ['read', 'paper', 'room'];
function applyLook() {
  params.forEach((v, k) => { if (form.elements[k]) form.elements[k].value = v; });
  for (const a of AXES) body.dataset[a] = form.elements[a].value || body.dataset[a];
  document.documentElement.style.setProperty('--sheer', form.elements.sheer.value / 100);
  document.documentElement.dataset.room = body.dataset.room;
}

const FT = {
  en: { more: 'About this register', open: 'Open data', write: 'Found a misread name, or someone from your own family? Write to', warn: 'These transcriptions and translations were produced automatically and have not been systematically verified. The original manuscript should be considered authoritative.', model: 'Handwriting model', lines: 'Training lines', pages: 'Page images', code: 'Code, readings and translations',
    trust: 'The pages were transcribed by a handwriting recognition model and translated by language models. Ordinary words are generally reliable; personal names and place names are frequently misread and should be compared with the page image. Entries that share a name do not necessarily refer to the same person.' },
  lt: { more: 'Apie šią knygą', open: 'Atvirieji duomenys', write: 'Radote klaidingai perskaitytą vardą ar pavardę arba savo šeimos narį? Rašykite', warn: 'Transkripcijos ir vertimai parengti automatiškai ir nebuvo sistemingai patikrinti. Patikimu šaltiniu laikytinas originalus rankraštis.', model: 'Rašto atpažinimo modelis', lines: 'Mokymo eilutės', pages: 'Puslapių vaizdai', code: 'Kodas, perskaityti tekstai ir vertimai' },
  pl: { more: 'O tej księdze', open: 'Otwarte dane', write: 'Widzisz źle odczytane imię lub nazwisko albo kogoś ze swojej rodziny? Napisz:', warn: 'Transkrypcje i tłumaczenia sporządzono automatycznie i nie zostały one systematycznie zweryfikowane. Za źródło rozstrzygające należy uznać oryginalny rękopis.', model: 'Model rozpoznawania pisma', lines: 'Wiersze treningowe', pages: 'Obrazy stron', code: 'Kod, odczyty i tłumaczenia' },
  ru: { more: 'Об этой книге', open: 'Открытые данные', write: 'Нашли неверно прочитанное имя или кого-то из своей семьи? Пишите:', warn: 'Расшифровки и переводы выполнены автоматически и не прошли систематической проверки. Достоверным источником следует считать оригинальную рукопись.', model: 'Модель распознавания почерка', lines: 'Обучающие строки', pages: 'Изображения страниц', code: 'Код, расшифровки и переводы' } };
function drawFoot() {
  const L = t(), F = FT[lang], HF = 'https://huggingface.co/', bare = s => s.replace(/^[^:]+:\s*/, '').replace(/^./, c => c.toUpperCase());
  const link = (u, n, w) => `<li><a href="${u}">${n}</a> <span>${w}</span></li>`;
  $('#open').innerHTML = link(HF + 'brezgis/samogitia-plunge-htr', F.model, 'Hugging Face') + link(HF + 'datasets/brezgis/samogitia-plunge-lines', F.lines, 'Hugging Face')
    + link(HF + 'datasets/brezgis/samogita-records', F.pages, 'Hugging Face') + link('https://github.com/brezgis/samogitia-records', F.code, 'GitHub');
  $('#openH').textContent = F.open; $('#sourcesH').textContent = L.sources; $('#moreT').textContent = F.more; $('#caveat').textContent = $('#warn').textContent = F.warn;
  $('#contact').innerHTML = `${F.write} <a href="mailto:anna@brezgis.com">anna@brezgis.com</a>`;
  $('#aboutP').innerHTML = [L.about1, L.about2].map(x => `<p>${x}</p>`).join('');
  $('#trustP').innerHTML = (F.trust ? [F.trust] : [L.read2, L.names1]).map(x => `<p>${x}</p>`).join('');
  const made = (x, id) => { const k = x.indexOf(':'); return `<p><b>${x.slice(0, k)}</b><br>${bare(x).replace(/\.$/, '')}. <a href="https://www.limis.lt/valuables/e/805191/${id}">${L.museum}</a>, CC BY 4.0.</p>`; };
  $('#credit').innerHTML = `<p><b>${{ en: 'Register', lt: 'Metrikų knyga', pl: 'Księga metrykalna', ru: 'Метрическая книга' }[lang]}</b><br>${L.register}</p>` + made(L.cloth[CLOTH], LIMIS[CLOTH]) + made(L.ribbon[RIBBON], LIMIS[RIBBON]);
}
function setLang(l) {
  lang = l; store.set('lang', l); document.documentElement.lang = l;
  document.querySelectorAll('input[name=lang]').forEach(r => r.checked = r.value === l);
  const L = t();
  document.title = `${L.title}: ${PARISH.names[l].name}, ${BK.years[0]}–${BK.years[1]}`; $('#title').textContent = L.title;
  drawScope();
  $('#key').innerHTML = L.key; $('#warn').textContent = L.warn;
  $('#deskX').setAttribute('aria-label', L.shelfX); $('#deskX').title = L.shelfX;
  drawMenu(); if (typeof syncLens === 'function') syncLens(); syncTurn(); drawFoot();
  if (S) { fillLeaves(); syncTurn(); render(); chrome(); }
  if (hintOf && hint.classList.contains('on')) hint.textContent = hintOf();
  if ($('#q').value.trim() && !hits.hidden) runSearch();
}
document.querySelectorAll('input[name=lang]').forEach(r => r.addEventListener('change', () => setLang(r.value)));

/* search: every year, one folded spelling across Cyrillic, Polish and Lithuanian forms, plus dates */
const CYR = {а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'z',з:'z',и:'i',і:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'c',ш:'s',щ:'s',ъ:'',ы:'i',ь:'',ѣ:'e',э:'e',ю:'iu',я:'ia',ѳ:'f',ѵ:'i'};
const bare = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l');
const fold = s => bare(s.toLowerCase().replace(/[а-яёіѣѳѵ]/g, c => c in CYR ? CYR[c] : c))
  .replace(/sz|sh|zh|rz/g, 's').replace(/cz|ch|ts/g, 'c').replace(/kh/g, 'h').replace(/w/g, 'v').replace(/[yj]/g, 'i').replace(/ie/g, 'e').replace(/(.)\1+/g, '$1');
const stem = w => w.replace(/(ovnogo|evnogo|ovnoiu|ovna|evna|ovih|skih|skii|skago|ogo|oiu|ov|ev|ih|is|as|us|a|u|i|e)$/, m => w.length - m.length >= 3 ? '' : m);
const term = w => { const f = stem(fold(w)); return f.length > 1 ? f : null; };
/* Search runs over every read book, or only this parish or this book, and a span of years. Each
   book has its own index of entries (index.js, about a megabyte); none is needed to open the
   book. This book's is fetched once the book is open or when the search box is first used; the
   others one after another when a search first reaches beyond this book, and results fill in as
   they arrive. */
const READ = LIB.parishes.flatMap(p => p.books.filter(b => b.state === 'open').map(b => ({ ...b, parish: p })));
if (!READ.some(b => b.dir === BK.dir)) READ.unshift({ ...BK, state: 'open', parish: PARISH });
const BOOKS = Object.fromEntries(READ.map(b => [b.dir, b]));
let scope = ['book', 'parish', 'all'].includes(store.get('scope')) ? store.get('scope') : 'parish';   // default: the open book's parish (the whole archive is too much to index at once)
const scopeDirs = () => [BK.dir, ...READ.filter(b => b.dir !== BK.dir && (scope === 'all' || (scope === 'parish' && b.parish.id === BK.parish))).map(b => b.dir)];
const scopeName = () => scope === 'all' ? t().inAll : scope === 'parish' ? PARISH.names[lang].name : `${PARISH.names[lang].name} ${span(BK)}`;
let mini = null, engine = null;
const rec = {}, rowsOf = {}, loading = {}, failed = {};
const script = src => new Promise((res, rej) => { const e = el('script'); e.src = src; e.onload = res; e.onerror = rej; document.head.append(e); });
function loadIndex(dir) {
  return loading[dir] || (loading[dir] = (async () => {
    await (engine || (engine = script('vendor/minisearch.min.js')));
    if (!mini) mini = new MiniSearch({
      idField: 'id', fields: ['child', 'parents', 'vil', 'god', 'priest', 'en'],
      extractField: (d, f) => f === 'parents' ? [d.father, d.mother, d.sur].filter(Boolean).join(' ') : (d[f] || ''),
      tokenize: s => s.split(/[^\p{L}\p{N}]+/u).filter(Boolean), processTerm: term,
      searchOptions: { prefix: true, fuzzy: w => w.length > 3 ? .3 : 0, combineWith: 'AND', boost: { child: 2, parents: 2, en: 2, vil: 1.5 }, weights: { fuzzy: .6, prefix: .9 } },
    });
    const text = await (await fetch(`../${dir}/index.js`)).text();           // window.INDEX=[…];
    const rows = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1));
    for (const r of rows) { r.book = dir; r.id = dir + '|' + r.row; rec[r.id] = r; }
    await mini.addAllAsync(rows, { chunkSize: 150 });                        // in small batches: the page stays responsive
    rowsOf[dir] = rows;
  })().catch(e => { failed[dir] = true; delete loading[dir]; if (typeof MiniSearch === 'undefined') engine = null; throw e; }));
}
const loadSearch = () => loadIndex(BK.dir);
const MONTHS = [['january','jan','styczen','stycznia','sausis','sausio','январь','января','янв'],['february','feb','luty','lutego','vasaris','vasario','февраль','февраля','фев'],['march','mar','marzec','marca','kovas','kovo','март','марта'],
  ['april','apr','kwiecien','kwietnia','balandis','balandzio','апрель','апреля','апр'],['may','maj','maja','geguze','geguzes','май','мая'],['june','jun','czerwiec','czerwca','birzelis','birzelio','июнь','июня'],['july','jul','lipiec','lipca','liepa','liepos','июль','июля'],
  ['august','aug','sierpien','sierpnia','rugpjutis','rugpjucio','август','августа','авг'],['september','sep','sept','wrzesien','wrzesnia','rugsejis','rugsejo','сентябрь','сентября','сен'],['october','oct','pazdziernik','pazdziernika','spalis','spalio','октябрь','октября','окт'],
  ['november','nov','listopad','listopada','lapkritis','lapkricio','ноябрь','ноября','ноя'],['december','dec','grudzien','grudnia','gruodis','gruodzio','декабрь','декабря','дек']];
const MON = {}; MONTHS.forEach((ws, i) => ws.forEach(w => MON[bare(w)] = i + 1));
function parse(q) {
  const want = { y: null, m: null, d: null, n: null, words: [] };
  for (let tok of q.split(/[\s,]+/).filter(Boolean)) {
    let m;
    const b = bare(tok).replace(/\.$/, '');
    if ((m = b.match(/^(?:#|no\.?|nr\.?|№)(\d{1,3})$/))) want.n = +m[1];
    else if ((m = b.match(/^(1[789]\d\d)-(\d{1,2})(?:-(\d{1,2}))?$/))) { want.y = +m[1]; want.m = +m[2]; if (m[3]) want.d = +m[3]; }
    else if ((m = b.match(/^(\d{1,2})[./](\d{1,2})[./](1[789]\d\d)$/))) { want.d = +m[1]; want.m = +m[2]; want.y = +m[3]; }
    else if ((m = b.match(/^(\d{1,2})[./](1[789]\d\d)$/))) { want.m = +m[1]; want.y = +m[2]; }
    else if (/^1[789]\d\d$/.test(b)) want.y = +b;
    else if (MON[b]) want.m = MON[b];
    else if ((m = b.match(/^(\d{1,2})(?:st|nd|rd|th|d|го|е)?$/)) && +m[1] >= 1 && +m[1] <= 31) want.d = +m[1];
    else if (!/^(m|г|год|года|metu|d|of|the)$/.test(b)) want.words.push(tok);
  }
  if (want.d && !want.m && !want.y && want.n == null) { want.n = want.d; want.d = null; }   // a bare number is an entry number
  return want;
}
const hasDate = w => w.y || w.m || w.d;
const dateFits = (iso, w, regYear) => {
  if (!iso) return !w.m && !w.d && w.y === regYear;
  const [y, m, d] = iso.split('-').map(Number);
  return (!w.y || w.y === y) && (!w.m || w.m === m) && (!w.d || w.d === d);
};
function search(q, dirs) {
  const w = parse(q), ya = +$('#y0').value || 0, yb = +$('#y1').value || 9999, here = new Set(dirs);
  const ok = r => here.has(r.book) && r.y >= ya && r.y <= yb
    && (w.n == null || r.n === w.n) && (!hasDate(w) || dateFits(r.bapt, w, r.y) || (r.born && dateFits(r.born, w, r.y)));
  let rows;
  if (w.words.length) rows = mini.search(w.words.join(' '), { filter: h => ok(rec[h.id]) }).map(h => rec[h.id]);
  else if (hasDate(w) || w.n != null) rows = dirs.flatMap(d => rowsOf[d]).filter(ok).sort((a, b) => (a.bapt || a.y + '-99').localeCompare(b.bapt || b.y + '-99') || (a.n || 0) - (b.n || 0));
  else rows = [];
  return { w, rows };
}
const hits = $('#hits'), LIMIT = 40;
const closeHits = () => { if (!hits.hidden) { stirred = false; lay = null; }   /* a row under the closing list opens only when the pointer moves */ hits.innerHTML = ''; hits.hidden = true; };
function describe(w) {
  const L = t(), parts = [];
  if (hasDate(w)) {
    const opt = {}; if (w.d) opt.day = 'numeric'; if (w.m) opt.month = 'long'; if (w.y) opt.year = 'numeric';
    parts.push(`${L.onDate} ${w.m || w.y ? new Intl.DateTimeFormat(LOCALE[lang], { ...opt, timeZone: 'UTC' }).format(new Date(Date.UTC(w.y || YMID, (w.m || 1) - 1, w.d || 1))) : w.d}`);
  }
  if (w.n != null) parts.push(`${L.entryNo} ${w.n}`);
  if (w.words.length) parts.push(`${L.anyText} “${esc(w.words.join(' '))}”`);
  return parts.join(', ');
}
let chasing = false;                                // one index at a time is being fetched for the search
function runSearch() {
  const q = $('#q').value.trim(), L = t(); hits.innerHTML = ''; hits.hidden = false;
  const dirs = scopeDirs(), have = dirs.filter(d => rowsOf[d]), want = dirs.filter(d => !rowsOf[d] && !failed[d]);
  const again = () => { chasing = false; if (!hits.hidden) runSearch(); };
  if (q.length < 2 && !/^#?\d$/.test(q)) { hits.append(el('li', 'what', L.tips)); loadSearch().catch(() => {}); return; }
  if (want.length && !chasing) { chasing = true; loadIndex(want[0]).then(again, again); }      // the next index; the search runs again when it is here
  if (!have.length) { hits.append(el('li', 'what', want.length ? L.searching : L.noIndex)); return; }
  const { w, rows } = search(q, have), where = scopeName();
  const sofar = want.length ? ` ${L.progress(have.length, dirs.length)}` : '';
  if (!rows.length) { hits.append(el('li', 'what', L.noneIn(where) + sofar)); return; }
  hits.append(el('li', 'what', `${L.foundIn(rows.length, where)}: ${describe(w)}. ${rows.length > LIMIT ? L.more(LIMIT) : ''}${sofar}`));
  for (const r of rows.slice(0, LIMIT)) {
    const li = el('li'), b = el('button'); b.type = 'button';
    const name = lang !== 'ru' && r.childEn ? [r.childEn, r.surEn].filter(Boolean).join(' ') : [r.child, (r.sur || '').split(' ').pop()].filter(Boolean).join(' ');
    const parents = lang === 'en' && r.parEn ? r.parEn : [[r.father, r.mother].filter(Boolean).join(` ${L.and} `), r.sur].filter(Boolean).join(', ');
    const dates = [r.bapt && `${L.bapt.toLowerCase()} ${showDate(r.bapt)}`, r.born && `${L.born} ${showDate(r.born)}`].filter(Boolean).join(', ') || L.noDate;
    const bk = BOOKS[r.book], away = r.book !== BK.dir;          // an entry in another book says which parish and book
    b.innerHTML = `<b>${esc(name || L.noName)}</b><i>${away || scope !== 'book' ? esc(`${bk.parish.names[lang].name} ${span(bk)}, `) : ''}${r.y}${r.n ? `, ${L.no} ${r.n}` : ''}</i>
      ${parents ? `<small>${esc(parents)}</small>` : ''}${r.vil ? `<small lang="ru">${esc(r.vil)}</small>` : ''}<small>${dates}</small>`;
    b.onclick = () => { closeHits(); if (away) location.href = `../${r.book}/#s=${r.scan}&pick=${encodeURIComponent(r.row)}&lang=${lang}`; else go(r.scan, r.row); };
    li.append(b); hits.append(li);
  }
}
/* where to search: these registers, these years */
function drawScope() {
  const L = t(), sel = $('#scope');
  sel.innerHTML = [['all', L.allRegs], ['parish', PARISH.names[lang].name], ['book', `${PARISH.names[lang].name}, ${span(BK)}`]].map(([v, s]) => `<option value="${v}">${esc(s)}</option>`).join('');
  sel.value = scope; sel.setAttribute('aria-label', L.allRegs);
  $('#yearsT').textContent = L.yearsT;
  const ys = READ.filter(b => scopeDirs().includes(b.dir)).flatMap(b => b.years);
  $('#y0').placeholder = Math.min(...ys); $('#y1').placeholder = Math.max(...ys);
  const ph = L.phIn(scopeName()); $('#q').placeholder = ph; $('#q').setAttribute('aria-label', ph);
}
$('#scope').addEventListener('change', ev => { scope = ev.target.value; store.set('scope', scope); drawScope(); runSearch(); });
for (const id of ['#y0', '#y1']) $(id).addEventListener('input', runSearch);
$('#q').addEventListener('input', runSearch);
$('#q').addEventListener('focus', () => { for (const d in failed) delete failed[d]; runSearch(); });      // an index that failed is asked for again
document.addEventListener('click', ev => { if (!ev.target.closest('.find')) closeHits(); });

/* One reading strip per entry, under (or over) its row, and a glass for the handwriting.
   Uses app.js's globals: block, S, byRow, rowBands, pinned, hovered, lang, t, heading, render... */
const RT = {
  en: { more: 'Russian text and notes', less: 'Hide the notes', lens: 'Magnifier', from: 'Taken from the entry; its margin has not been read.', close: 'Close' },
  lt: { more: 'Rusiškas tekstas ir pastabos', less: 'Slėpti pastabas', lens: 'Didinamasis stiklas', from: 'Paimta iš įrašo; jo paraštė neperskaityta.', close: 'Uždaryti' },
  pl: { more: 'Tekst rosyjski i uwagi', less: 'Ukryj uwagi', lens: 'Lupa', from: 'Na podstawie wpisu; jego margines nie został odczytany.', close: 'Zamknij' },
  ru: { more: 'Перевод и примечания', less: 'Скрыть примечания', lens: 'Лупа', from: 'Взято из записи; её поле не прочитано.', close: 'Закрыть' } };
let lensOn = false, reader = null, readerKey = '', deskWanted = false;
function drawReader(e) {
  if (!reader || !reader.isConnected) { reader = el('div', 'reader'); $('#cover').append(reader);   /* in the cover, not the pages: the ribbon lies over the pages */ readerKey = ''; }
  reader.classList.toggle('on', !!e); reader.classList.toggle('held', !!e && pinned === e.row);
  for (const r in rowBands) for (const b of rowBands[r]) b.classList.toggle('lit', !!e && r === e.row);
  if (!e) { readerKey = ''; return; }
  const key = [e.row, lang, pinned === e.row, deskWanted].join('|'); if (key === readerKey) return;
  readerKey = key;
  const L = t(), R = RT[lang], s = shown(e), h = e.html[s], own = h.side || e.html.ru.side;
  const sur = lang === 'ru' ? e.surnameRu : lang === 'lt' && e.surnameLt || lang === 'pl' && e.surnamePl || e.surname || e.surnameRu;
  const made = [sur && `<b>${esc(sur)}</b>`, e.n && `${L.sideNo} ${esc(String(e.n))}`, e.born && `${L.sideBorn} ${showDate(e.born)}`, e.date && `${L.sideBapt} ${showDate(e.date)}`].filter(Boolean).join('<br>');
  const col = (k, x) => `<div class="c-${k}"><h3>${esc(L.heads[k])}</h3><div>${x || '–'}</div></div>`;
  reader.lang = s;
  reader.innerHTML = col('margin', own || made + (made ? `<small>${R.from}</small>` : '')) + ['baptism', 'parents', 'godparents'].map(c => col(c, h[c] || e.html.ru[c])).join('')
    + (pinned === e.row ? `<p class="acts"><button type="button" data-do="more" aria-expanded="${deskWanted}">${deskWanted ? R.less : R.more}</button><button type="button" data-do="close">${R.close}</button></p>` : '');
  const notes = [...reader.querySelectorAll('.c-margin .ed')];      // later notes in the margin: a line of their own, the full width
  if (notes.length) {
    const p = el('p', 'later'); notes.forEach(n => { const br = n.previousSibling; if (br && br.nodeName === 'BR') br.remove(); p.append(n, ' '); });
    reader.insertBefore(p, reader.querySelector('.acts'));
  }
  drafts(reader);
  place(e);
}
/* the strip's columns on the clerk's own ruled columns, where the page gives them and they are wide enough to read */
function ruled(strip, e, left, width) {
  const at = ['baptism', 'parents', 'godparents'].map(c => { const k = e && e.cells[c], p = k && pages[(e.cellSide && e.cellSide[c]) || e.side]; if (!p) return NaN; const r = p.getBoundingClientRect(); return r.left + r.width * k[0] / 100 - left; });
  const edges = [0, ...at, width], w = edges.slice(1).map((v, i) => v - edges[i]);
  strip.style.gridTemplateColumns = w.every(v => v >= 92) ? w.map(v => v.toFixed(1) + 'px').join(' ').replace(/[^ ]+$/, 'minmax(0,1fr)') : '';
}
function place(e) {
  const B = block.getBoundingClientRect(), b = rowBands[e.row][0].getBoundingClientRect(), two = twoPages();
  const onRow = !lensOn && two;                    // glass away: the text lies on the row itself; glass out: beside it
  reader.classList.toggle('onrow', onRow);
  const wide = onRow && !e.band2 ? Math.min(B.width, Math.max(pages[e.side].getBoundingClientRect().width, 600)) : e.band2 || !two ? B.width : Math.min(B.width, Math.max(B.width / 2, 940));
  reader.style.width = wide + 'px';
  reader.style.left = block.offsetLeft + (e.side === 'R' && two ? B.width - wide : 0) + 'px';
  if (onRow) ruled(reader, e, e.side === 'R' && !e.band2 ? B.right - wide : B.left, wide); else reader.style.gridTemplateColumns = '';
  reader.style.minHeight = onRow ? b.height + 'px' : '';
  const h = reader.offsetHeight, floor = innerHeight - (deskWanted && pinned ? desk.offsetHeight : 0) - 8;
  const over = b.bottom + 6 + h > floor && b.top - 6 - h > 0;
  reader.classList.toggle('over', over && !onRow);
  if (onRow) { reader.style.top = Math.max(0, Math.min(b.top, Math.max(floor - h, b.bottom - h)) - B.top + block.offsetTop) + 'px'; return; }
  reader.style.top = block.offsetTop + (over ? b.top - B.top - h - 6 : b.bottom - B.top + 6) + 'px';
}
addEventListener('resize', () => { const e = S && byRow[current()]; if (e && reader && reader.classList.contains('on')) place(e); });
$('#cover').addEventListener('click', ev => {
  const b = ev.target.closest('.reader button'); if (!b) return;
  ev.stopPropagation();
  if (b.dataset.do === 'more') { deskWanted = !deskWanted; render(!deskWanted); const m = reader.querySelector('[data-do=more]'); if (m) m.focus({ preventScroll: true }); place(byRow[pinned]); }
  else { deskWanted = false; pinned = hovered = null; stirred = false; lay = [ev.screenX, ev.screenY]; render(true); chrome(); }   // the pointer now rests on a row: that opens nothing until it moves
});

/* the glass: the page's own scan, enlarged, under the pointer */
const lensBtn = $('#lens'), glass = el('div', 'glass'), ZOOM = 2.1; lensOn = store.get('glass') === '1';
document.body.append(glass);
const syncLens = () => { lensBtn.setAttribute('aria-pressed', String(lensOn)); lensBtn.title = RT[lang].lens; lensBtn.setAttribute('aria-label', RT[lang].lens); if (!lensOn) glass.classList.remove('on'); };
lensBtn.onclick = () => { lensOn = !lensOn; store.set('glass', lensOn ? '1' : '0'); syncLens(); const e = S && byRow[current()]; if (e) place(e); };
document.addEventListener('pointermove', ev => {
  const b = ev.target.closest && ev.target.closest('.band, .headzone'), pg = b && b.closest('.page'), im = pg && pg.querySelector('img');
  const on = lensOn && ev.pointerType === 'mouse' && im && !turning && !endRiffle;
  glass.classList.toggle('on', !!on); if (!on) return;
  const r = im.getBoundingClientRect(), w = glass.offsetWidth, h = glass.offsetHeight, x = ev.clientX - r.left, y = ev.clientY - r.top;
  glass.style.transform = `translate(${ev.clientX - w / 2}px,${ev.clientY - h / 2}px)`;
  const src = `url("${im.currentSrc || im.src}")`; if (glass.dataset.src !== src) { glass.style.backgroundImage = src; glass.dataset.src = src; }
  glass.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
  glass.style.backgroundPosition = `${w / 2 - x * ZOOM}px ${h / 2 - y * ZOOM}px`;
});
let settled = null;                       // the strip was placed for the window as it was: once a scroll has settled, it goes back to its row
addEventListener('scroll', () => {
  glass.classList.remove('on'); clearTimeout(settled);
  settled = setTimeout(() => { const e = S && byRow[current()]; if (e && reader && reader.classList.contains('on')) place(e); }, 120);
}, { passive: true });

/* a click anywhere off the book and its panels lets a held entry go */
document.addEventListener('click', ev => {
  if (!pinned || turning || !ev.target.isConnected || ev.target.closest('.cover, .desk, .mast')) return;
  deskWanted = false; pinned = hovered = null; render(true); chrome();
});

/* The printed column headings, in the same strip as the entries. The place is the head of the page
   above its first entry: measured where the layout found the printed head, else the usual height. */
let headStrip = null;
const headOff = () => { if (headStrip) headStrip.classList.remove('on'); };
function headZones() {
  headOff();
  const E = S.entries, spread = E.some(e => e.band2);
  for (const side of ['L', 'R']) {
    const tops = E.flatMap(e => [e.side === side ? e.band[0] : null, e.band2 && e.band2.side === side ? e.band2.band[0] : null]).filter(v => v != null);
    if (!tops.length) continue;
    const hs = (S.heads && S.heads[side]) || [], first = Math.min(...tops);
    const y0 = hs.length ? Math.min(...hs.map(h => h[3])) : Math.max(.4, first - 9), y1 = hs.length ? Math.min(first, Math.max(...hs.map(h => h[4]))) : first - .2;
    if (y1 - y0 < 3) continue;                       // the entries start at the top of the page: no printed head
    const zone = el('div', 'headzone'); zone.style.top = y0 + '%'; zone.style.height = y1 - y0 + '%';
    const show = () => {
      if (turning && !zone.isConnected) return;
      if (hovered) { hovered = null; render(true); }
      if (!headStrip) { headStrip = el('div', 'reader headstrip'); $('#cover').append(headStrip); }
      const H = t().heads, P = (...k) => `<div>${k.map(x => `<p>${esc(H[x])}</p>`).join('')}</div>`;
      headStrip.lang = lang; headStrip.innerHTML = P('margin', 'no', 'dates') + P('baptism') + P('parents') + P('godparents', 'sign');
      const B = block.getBoundingClientRect(), z = zone.getBoundingClientRect(), two = twoPages(), beside = lensOn && two, w = two && !spread ? Math.min(B.width, Math.max(pages[side].getBoundingClientRect().width, 600)) : B.width;
      headStrip.classList.add('on', 'onrow');
      const first = E.filter(e => spread ? e.band2 : e.side === side && !e.half).sort((a, b) => a.band[0] - b.band[0])[0];
      if (beside) headStrip.style.gridTemplateColumns = ''; else ruled(headStrip, first, side === 'R' && !spread ? B.right - w : B.left, w);
      Object.assign(headStrip.style, { width: w + 'px', minHeight: beside ? '' : z.height + 'px', left: block.offsetLeft + (two && !spread && side === 'R' ? B.width - w : 0) + 'px',
        top: block.offsetTop + (beside ? z.bottom + 6 : z.top) - B.top + 'px' });
    };
    zone.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') show(); });
    zone.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') headOff(); });
    zone.addEventListener('click', ev => { if (ev.detail && matchMedia('(hover:none)').matches) headStrip && headStrip.classList.contains('on') ? headOff() : show(); });
    pages[side].append(zone);
  }
}

lang = T[params.get('lang')] ? params.get('lang') : T[store.get('lang')] ? store.get('lang') : 'en';
closeHits(); applyLook(); setLang(lang);
// The opening. Every load of the page plays the opening riffle and lands on a random spread that
// has entries. A bare #s= in the address does not change that: it is only the place chrome() wrote
// on an earlier visit (the ribbon's tail leads back to the marked entry). An address that points at
// an entry (#pick=<row>, with or without #s=: a search hit in another book, a shared entry) riffles
// to that entry's spread and holds the entry open when the last leaf is down. #q= and #books open
// quietly, at #s= if there is one. Turning pages afterwards never riffles. (Narrow screens and
// reduced motion: the same destinations, without the leaves.)
const randomScan = () => { const full = SPREADS.filter(m => m.n > 0); return full.length ? full[Math.floor(Math.random() * full.length)].scan : 0; };
const PICK = params.get('pick'), QUIET = params.has('q') || params.has('books') || FREEZE != null;
const FRESH = !QUIET;
const WANT = (PICK ? +params.get('s') || parseInt(PICK, 10) : QUIET ? +params.get('s') : 0) || randomScan() || marked.scan || BK.scan, FIRST = (SPREADS.find(m => m.scan === WANT) || SPREADS[0]).scan;
const ROUTE = FRESH && innerWidth > 860 && !reduced() ? riffleRoute(FIRST) : FRESH ? [] : null;   // asks for the leaves' thumbnails now
if (params.has('books')) showMenu(true);           // #books opens with the menu of books showing
for (const s of ['L', 'R']) ready(pageSrc(`${pad(FIRST)}_${s}.jpg`));                 // the first spread's scans, asked for before its layout has come
go(FIRST, PICK, true, ROUTE).then(() => {
  if (params.get('q')) { $('#q').value = params.get('q'); runSearch(); }
  // this book's search index, once the book is open and the page has a quiet moment
  else setTimeout(() => (window.requestIdleCallback || setTimeout)(() => loadSearch().catch(() => {}), { timeout: 4000 }), 1200);
  if (FREEZE != null) setTimeout(() => step(1), 700);
});
})();
