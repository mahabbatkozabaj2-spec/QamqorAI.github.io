/* 
   Reader System for QAMQOR AI 
   Handles content loading, modal controls, and personalization.
*/

const Reader = {
    content: {
        'abai_words': {
            title: 'Абайдың Қара Сөздері',
            pages: [
                `<h3>Кіріспе</h3>
                <p><strong>Абайдың "Қара сөздері" (Ғақлия)</strong> – ұлы ақынның сөз өнеріндегі көркемдік қуатын, философиялық дүниетанымын танытатын классикалық стильде жазылған прозалық шығармасы.</p>
                <p>Бұл шығармаларында Абай оқу-білім, адамгершілік, мәдениет, еңбек және ұлттық тәрбие туралы терең ой-толғаныстарын жазған. Жалпы саны 45 сөзден тұратын бұл мұра – қазақ халқының ғана емес, адамзаттың рухани қазынасы.</p>`,

                `<h3>Бірінші сөз</h3>
                <p>Бұл жасқа келгенше жақсы өткiздiк пе, жаман өткiздiк пе, әйтеуiр бiрталай өмiрдi өткiздiк: алыстық, жұлыстық, айтыстық, тартыстық - әурешiлiктi көре-көре келдiк. Ендi жер ортасы жасқа келгенде: қыжың, қыңырды қойып, жантайып жатып ойланып, қалған өмiрдi қалай өткiзудi, не ғып, не iстеудi бiлмей отырмыз.</p>
                <p>Ел бағу? Жоқ, елге бағым жоқ. Бағусыз дертке ұшырайын деген кiсi бақпаса, не албыртқан, көңілі басылмаған жастар бағамын демесе, бiздiң кеудемiзге әлдеқашан нан пiскен. Ел құтылып, жақыннан, жардан пәле жауса да, менiң ел бағудан көңілім қалды, қалған.</p>
                <p>Мал бағу? Жоқ, баға алмаймын. Балалар өздеріне керегінше өздері бағар. Енді қартайғанда қызығын өзің түгел көре алмайтын, ұры, залым, тілемсектердің азығын бағып беремін деп, қалған аз ғана өмірімді қор қылар жайым жоқ.</p>
                <p>Ғылым бағу? Жоқ, ғылым бағарға да ғылым сөзін сөйлесер адам жоқ. Білгеніңді кімге үйретерсің, білмегеніңді кімнен сұрарсың? Елсіз-күнсізде кездемені жайып салып, қолына кезін алып отырғанның не пайдасы бар? Мұңдасып шер тарқатысар кісі болмаған соң, ғылым өзі – бір тез қартайтатын күйік.</p>
                <p>Софылық қылып, дін бағу? Жоқ, ол да болмайды, оған да тыныштық керек. Не көңілде, не көрген күніңде бір тыныштық жоқ, осы елге, осы жерде не қылған софылық?</p>
                <p>Балаларды бағу? Жоқ, баға алмаймын. Бағар едім, қалайша бағудың мәнісін де білмеймін, не болсын деп бағам, қай елге қосайын, қай харекетке қосайын? Балаларымның өзіне ілгері өмірінің, білімінің пайдасын тыныштықпенен көрерлік орын тапқаным жоқ, қайда бар, не қыл дерімді біле алмай отырмын, не бол деп бағам? Оны да ермек қыла алмадым.</p>
                <p>Ақыры ойладым: осы ойыма келген нәрселерді қағазға жаза берейін, ақ қағаз бен қара сияны ермек қылайын, кімде-кім ішінен керекті сөз тапса, жазып алсын, я оқысын, керегі жоқ десе, өз сөзім өзімдікі дедім де, ақыры осыған байладым, енді мұнан басқа ешбір жұмысым жоқ.</p>`,

                `<h3>Екінші сөз</h3>
                <p>Мен бала күнімде естуші едім, біздің қазақтардың: «Өзбек – өз ағам, сарт – садағам» дегенін. Сонда солар, егер бізден артық болмаса, бізден кем де емес екен-ау, несімен артық, несімен кем екен деп ойланушы едім.</p>
                <p>Бұлардың бәрінің де мазақтайтұғын, қазаққа жуытпайтұғын бір мінездері бар екен: «Анау сарт қой, сарттың садағасы кет»,– дейді. Орысты көрсе: «Мынау орыс қой, орыстың көзінің аласынан қорықпа, көңілінің аласынан қорық» – дейді. Ноғайды көрсе: «Ноғай - түйеден қорыққан» – дейді.</p>
                <p>Мен көрдім: өзбек егін екпейтұғын жері жоқ, жеміс екпейтұғын жері жоқ, саудассыз жері жоқ, шеберсіз жері жоқ. Өзіменен өзі әуре болып, біріменен бірі ешбір шатағы жоқ. Ал, қазақ, сен не қылдың? Бірің бір, бірің бір, біріңе бірің пәле, біріңе бірің жау...</p>`,

                `<h3>Үшінші сөз</h3>
                <p>Қазақтың бірінің біріне қаскүнем болмағының, бірінің тілеуін бірі тілеспейтұғынының, рас сөзі аз болатұғынының, қызметке таласқыш болатұғынының, өздерінің жалқау болатұғынының себебі не? Һәмма ғаламға белгілі данышпандар әлдеқашан байқаған: әрбір жалқау кісі қорқақ, қайратсыз тартады; әрбір қайратсыз қорқақ, мақтаншақ келеді; әрбір мақтаншақ қорқақ, ақылсыз, надан келеді; әрбір ақылсыз надан, арсыз келеді; әрбір арсыз жалқаудан сұрамсақ, өзі тоямсақ, тыйымсыз, өнерсіз, ешкімге достығы жоқ жандар шығады.</p>`,

                `<h3>Бесінші сөз</h3>
                <p>Көкірек толған қайғы кісінің өзіне де билетпейді, бойды шымырлатып, буынды құртып, я тілден, я көзден жас болып шығарады. Қайғы шығармай қоймайды. Қайғы тұрсақ, біз де тұрамыз. Қайғы кетсе, біз де кетеміз. Қайғы - ажалдың бір серті.</p>`
            ]
        },
        'mukagali_poems': {
            title: 'Мұқағали Мақатаев',
            pages: [
                `<h3>Үш бақытым</h3>
                <p>Ең бірінші бақытым - Халқым менің,<br>
                Соған берем ойымның алтын кенін.<br>
                Ол бар болса, мен бармын, қор болмаймын,<br>
                Қымбатырақ алтыннан нарқым менің.</p>
                
                <p>Ал екінші бақытым - Тілім менің,<br>
                Тас жүректі тіліммен тілімдедім.<br>
                Кей-кейде дүниеден түңілсем де,<br>
                Қасиетті тілімнен түңілмедім.</p>`,

                `<h3>Поэзия</h3>
                <p>Поэзия!<br>
                Менімен егіз бе едің?<br>
                Сен мені сезесің бе, неге іздедім?<br>
                Алауыртқан таңдардан сені іздедім,<br>
                Қарауытқан таулардан сені іздедім.</p>`
            ]
        },
        'kozha_story': {
            title: 'Менің атым Қожа',
            pages: [
                `<h3>I тарау. Менің атым - Қожа</h3>
                <p>Менің атым — Қожа. Әкемнің аты Қадыр. Сондықтан толық атым — Қожа Қадырұлы болып шығады. Бірақ мен көбіне Қожа деп қана қол қоямын. Қажет жерінде әкемнің атын қосармын, ал әзірге осы да жетер.</p>
                <p>Менің атымды қойған — әжем. Неге екенін білмеймін, әйтеуір маған "Қожа" деген атты лайық көріпті. Мүмкін, менің болашағымды болжап, үлкен бір "қожа" болады деп ойлаған шығар.</p>`,

                `<h3>Мектептегі оқиға</h3>
                <p>Сабақ басталды. Біз сыныпта отырмыз. Мұғалім кіріп келді. Менің ойым мүлде басқа жақта. Кешегі футбол ойыны есімнен кетер емес. Біздің көше мен көрші көшенің балалары ойнаған едік...</p>`
            ]
        }
    },

    currentBook: null,
    currentPage: 0,
    fontSize: 18,
    isDark: false,

    open: function (bookId, startPage = 0) {
        if (!this.content[bookId]) return;

        this.currentBook = this.content[bookId];
        this.currentPage = startPage;
        this.fontSize = 18;
        this.isDark = false;

        document.getElementById('reader-title').textContent = this.currentBook.title;
        document.getElementById('reader-modal').classList.add('active');

        this.renderPage();
        this.logActivity(bookId);
    },

    close: function () {
        document.getElementById('reader-modal').classList.remove('active');
        this.currentBook = null;
    },

    changePage: function (delta) {
        const newPage = this.currentPage + delta;
        if (newPage >= 0 && newPage < this.currentBook.pages.length) {
            this.currentPage = newPage;
            this.renderPage();
        }
    },

    changeFontSize: function (delta) {
        this.fontSize = Math.max(14, Math.min(32, this.fontSize + delta * 2));
        document.getElementById('reader-body').style.fontSize = `${this.fontSize}px`;
    },

    toggleTheme: function () {
        this.isDark = !this.isDark;
        const bookContainer = document.querySelector('.book-container');

        if (bookContainer) {
            if (this.isDark) {
                bookContainer.classList.add('dark-theme');
            } else {
                bookContainer.classList.remove('dark-theme');
            }
        }
    },

    renderPage: function () {
        if (!this.currentBook) return;

        const content = this.currentBook.pages[this.currentPage];
        const body = document.getElementById('reader-body');
        if (body) body.innerHTML = content;

        // Scroll to top
        const pageContainer = document.querySelector('.book-page-container');
        if (pageContainer) pageContainer.scrollTop = 0;

        // Update footer controls
        const indicator = document.getElementById('page-indicator');
        if (indicator) {
            indicator.textContent = `${this.currentPage + 1} / ${this.currentBook.pages.length} бет`;
        }

        // Update buttons state
        const prevBtn = document.querySelector('#reader-modal .prev-btn');
        const nextBtn = document.querySelector('#reader-modal .next-btn');

        if (prevBtn) {
            prevBtn.disabled = this.currentPage === 0;
            // Unbind old listeners to prevent stacking if any (though typically overwritten)
            prevBtn.onclick = () => this.changePage(-1);
        }

        if (nextBtn) {
            nextBtn.disabled = this.currentPage === this.currentBook.pages.length - 1;
            nextBtn.onclick = () => this.changePage(1);
        }
    },

    logActivity: function (bookId) {
        if (typeof Auth !== 'undefined') {
            Auth.logActivity('read_book', `Кітап оқу: ${this.currentBook.title}`);
            // Award XP?
            if (typeof achievementSystem !== 'undefined') {
                // achievementSystem.check('reader'); // Example
            }
        }
    }
};

// Global shortcuts for HTML onclick
window.openReader = (id) => Reader.open(id);
window.closeReader = () => Reader.close();
window.changeFontSize = (d) => Reader.changeFontSize(d);
window.toggleReaderTheme = () => Reader.toggleTheme();
