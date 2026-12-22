// MORE AI — Trilingual Switcher (中文 / English / Bahasa Melayu)
// Preserves the exact original Chinese UI & content when lang === 'zh'.
(() => {
  const STORAGE_KEY = 'moreai_lang';

  const UI = {
    en: {
      htmlLang: 'en',
      title: 'MORE AI | Let AI Work For You — And Grow Your Business',
      promo: '<span>🎁 <strong>Free Gift:</strong> 10 Industry AI Assistants — Claim Here →</span>',
      nav: {
        events: 'Events',
        about: 'About',
        solutions: 'Solutions',
        teaching: 'Training',
        projects: 'Projects',
        knowledge: 'Library',
        cooperate: 'Partner'
      },
      freeBadge: 'Free',
      adminLogin: 'Admin Login',
      headerCta: 'WhatsApp Us',
      floatWa: 'WhatsApp Us',
      heroEyebrow: 'MORE AI · Practical AI for Business',
      heroTitle: 'Let AI do the work,<br />and grow your <span class="kw-orange">business</span>.',
      heroSub:
        'MORE AI helps entrepreneurs and SMEs apply AI to WhatsApp customer service, daily operations, and follow-ups — and helps experts turn their methods into sellable AI products or services.',
      regionNote: 'Based in Malaysia, with online training & workshops serving Chinese and regional entrepreneurs.',
      heroCtaWa: 'Chat on WhatsApp',
      heroCtaGift: '🎁 Claim 10 Free AI Assistants',
      skillBadge: '🎁 Free Gift · Skill Drop',
      skillBadgeShort: '🎁 Free Gift',
      skillHint: '<i aria-hidden="true"></i>Tap to view flow',
      skillTitle: 'Get <span class="skill-drop-ten">10</span> Industry AI Assistants Free',
      skillSub: 'Drop in your daily sheets → get ready-to-use action lists',
      skillClaimAll: '🎁 Claim All 10 For Free →',
      skillMore: 'View All 10 Industries ↓',
      skillLess: 'Show Fewer ↑',
      skillFoot: '👆 Tap any industry card to view its 3-step workflow',
      dockLabel: 'Quick Jump · Choose a section',
      dockHint: 'Click below to jump directly ↓',
      dock: [
        { title: 'AI Solutions', desc: 'CS · PA · CRM' },
        { title: 'Hands-On Training', desc: 'Sell first, then learn' },
        { title: 'Real Projects', desc: 'Workflows & demos' },
        { title: 'Resource Library', desc: '10 guides · 48 prompts' }
      ],
      aboutKicker: 'ABOUT US',
      aboutHeading: 'About MORE AI',
      aboutBody:
        'We are MORE AI, focused on practical AI applications in real businesses — like overwhelming WhatsApp messages, leads nobody follows up with, or teams repeating the same work daily. We start with one real problem, build a workable flow fast, and refine it in actual use.',
      hongBadge: 'Project Planning & AI Workflows',
      hongBody:
        'I’m <strong>Hong</strong>, leading project planning and AI workflow execution at MORE AI. I focus on AI customer service, content production, and business automation — turning repetitive daily tasks into workflows teams actually use.',
      hongCaption: 'AI CS · Content Production · Automation Workflows',
      solKicker: 'SOLUTIONS · CORE PRODUCTS',
      solHeading: 'AI Business Solutions',
      solLead: 'Across customer service, daily operations, and follow-ups — plug the one you need most into your business first.',
      teachKicker: 'MORE AI HANDS-ON TRAINING',
      teachTitle: '<span class="kw-orange">Sell</span> AI before using it, use before studying it',
      teachDesc:
        'Start from your own business or expertise. Pick one real problem and build a demo-ready AI solution — such as AI CS, a content workflow, or a business assistant — then practice explaining, delivering, and selling it to clients.',
      teachPills: [
        '1. Pick one real business problem',
        '2. Build a live, demo-ready solution',
        '3. Master pitching, delivery & sales'
      ],
      teachCta: 'Explore Training →',
      teachCards: [
        { tag: 'Track A', title: 'WhatsApp AI CS Solution', desc: 'FAQs · Keyword link triggers · Human handoff' },
        { tag: 'Track B', title: 'Content Production Workflow', desc: 'Topics, talking-head scripts to finished short videos' },
        { tag: 'Track C', title: 'Custom AI Assistant / Skill', desc: 'Package trainer & consultant SOPs into sellable products' }
      ],
      projKicker: 'PROJECTS · LIVE WORKFLOWS & WORK',
      projHeading: 'MORE AI Real Projects',
      projLead: 'Actual business workflows and content production pipelines we run ourselves and build for partners.',
      kbKicker: 'KNOWLEDGE BASE · FREE TO READ & DOWNLOAD',
      kbHeading: 'MORE AI <span class="kw-orange">Resource Library</span>',
      kbLead:
        'Practical playbooks and Word templates covering WhatsApp AI CS, Google Sheets CRM, AI short videos, hands-on training, and AI Skill productization — open to read, copy to use.',
      kbPills: [
        '<strong>10</strong> Online Playbooks',
        '<strong>48</strong> Copy-Ready Prompts',
        '<strong>8</strong> Word Templates'
      ],
      kbBtn: 'Open Full Resource Library (All 18 items, 8 Word downloads) →',
      coopKicker: 'COOPERATE · WORK WITH US',
      coopHeading: 'How to Work With Us',
      coopLead: 'Whether you want to build it yourself, fix a team bottleneck, or package your expertise into an AI product — let’s talk.',
      formTitle: 'Want to organize your question before messaging WhatsApp?',
      formSub: 'Fill in the optional fields below and click "Continue to WhatsApp" to generate a pre-filled message before sending.',
      formLabels: ['Your Name', 'Company or Industry', 'Problem to Solve', 'Topic of Interest'],
      formPlaceholders: [
        'e.g. Mr. Tan / May',
        'e.g. Education / Local Retail / Marketing',
        'e.g. WhatsApp auto-reply & signup tracking / Turn my course into an AI Skill',
        'Auto-filled when you click a button above, or type manually'
      ],
      formSubmit: 'Continue to WhatsApp →',
      formHint: 'Includes our default trigger line so the WhatsApp AI assistant can respond right away.',
      libBack: '← Back to Home',
      libKicker: 'KNOWLEDGE BASE · MORE AI LIBRARY',
      libTitle: 'MORE AI Resource Library',
      libSub: '10 Online Playbooks · 48 Business Prompts · 6 Copy-Ready Skills · 8 Word Templates',
      libLead: 'Practical guides on WhatsApp AI CS, AI PA, AI CRM, short videos, and AI Skills. Read online, copy prompts, or download Word templates.',
      libFilters: {
        all: 'All (18)',
        read: 'Read Online (10)',
        word: 'Word Docs (8)',
        fnb: 'F&B AI (2)',
        skill: 'Skill Pack (2)'
      },
      libSearch: 'Search guides or keywords…',
      footerKicker: 'CONTACT MORE AI',
      footerTitle: 'Which business problem do you want AI to solve first?',
      footerDesc: 'Tell us about your business, where your workflow is stuck, or which expertise you want to turn into an AI product. Start by chatting with our WhatsApp AI assistant.',
      footerSocialLabel: 'Follow MORE AI (opens in new tab):',
      footerBrand: 'MORE AI · Let AI Work For You — And Grow Your Business (Malaysia · SMEs & Entrepreneurs)',
      backToTop: 'Back to Top ↑',
      folders: ['About MORE AI', 'AI Solutions', 'Training', 'Projects', 'Library', 'Partner', 'Contact'],
      dyn: {
        readAction: 'Read Now',
        wordAction: 'Download Word',
        freeRead: 'Free · ~5 min read',
        freeWord: 'Free · Word Template',
        readCount: (n) => `Read <strong class="card-count-num">${n}</strong> times`,
        wordCount: (n) => `Downloaded <strong class="card-count-num">${n}</strong> times`,
        coopOption: (num) => `Option ${num}`,
        solBtn: (code) => `Ask about ${code} →`,
        wfStatus: 'Running',
        wfWaTitle: 'Automation · WhatsApp Signup',
        wfCalTitle: 'Automation · Booking Manager',
        playHint: 'Click to play',
        videoNudge: 'Enjoyed these? Watch more & follow us on TikTok or YouTube:',
        proofAicsBadge: '● Live AI CS',
        proofAicsCap: 'AI detects name & sends poster/copy via WhatsApp (redacted)',
        proofAicsTitle: 'MORE AI Live WhatsApp AI CS Execution',
        proofAicsNote: 'Platform branding, phone numbers, and account balance are hidden. Shows AI auto-detecting customer name and sending a poster + copy via WhatsApp.',
        proofSheetsBadge: '● Live Sheets',
        proofSheetsCap: 'Auto-logs keyword code (MORE1–MORE7), intent & status (redacted)',
        proofSheetsTitle: 'MORE AI Live Google Sheets Lead Log',
        proofSheetsNote: 'Customer name and phone columns are hidden. Shows real trigger codes, inquiries, Landing Page status, and follow-up notes.',
        zoom: 'Zoom ↗',
        proofKicker: 'REAL PROJECT PROOF · PRIVACY REDACTED',
        modalWa: 'Chat on WhatsApp',
        modalClose: 'Close',
        skillModalKicker: '🎁 Free Skill Drop',
        skillFlowBadge: '✦ 3-Step Workflow',
        skillModalTip: (ind, title) => `Want to get this "${ind} · ${title}" Skill or see how to adapt it to your team? Click below to leave your name.`,
        skillModalBtn: (title) => `🎁 Claim "${title}" →`,
        skillInquirePrefix: 'Claim Skill: ',
        articleLangNote: 'Note: This full-length guide is currently written in Chinese. Feel free to read below or message us on WhatsApp for an English walkthrough.',
        videoKicker: (ep) => `AI Short Video · ${ep}`,
        videoStages: (s) => `Workflow: ${s}`,
        videoLocal: 'HD native playback',
        videoDrive: 'Open in Google Drive ↗',
        inquireAllSkills: 'Claim Skill Drop (10 Industry AI Assistants)'
      }
    },

    ms: {
      htmlLang: 'ms',
      title: 'MORE AI | Biar AI Bantu Kerja Anda & Kembangkan Bisnes',
      promo: '<span>🎁 <strong>Percuma Terhad:</strong> 10 Pembantu AI Industri — Tebus Sini →</span>',
      nav: {
        events: 'Acara',
        about: 'Tentang',
        solutions: 'Solusi AI',
        teaching: 'Latihan',
        projects: 'Projek',
        knowledge: 'Pustaka',
        cooperate: 'Kerjasama'
      },
      freeBadge: 'Percuma',
      adminLogin: 'Log Masuk Admin',
      headerCta: 'WhatsApp Kami',
      floatWa: 'WhatsApp Kami',
      heroEyebrow: 'MORE AI · Aplikasi AI Praktikal untuk Bisnes',
      heroTitle: 'Biar AI bantu kerja,<br />dan kembangkan <span class="kw-orange">bisnes</span> anda.',
      heroSub:
        'MORE AI membantu usahawan dan PKS menggunakan AI untuk khidmat pelanggan WhatsApp, operasi harian dan susulan pelanggan — serta menukar kepakaran anda menjadi produk atau servis AI yang boleh dijual.',
      regionNote: 'Berpusat di Malaysia, dengan latihan & bengkel dalam talian untuk usahawan serantau.',
      heroCtaWa: 'Sembang di WhatsApp',
      heroCtaGift: '🎁 Tebus 10 Pembantu AI Percuma',
      skillBadge: '🎁 Percuma · Koleksi Skill',
      skillBadgeShort: '🎁 Percuma',
      skillHint: '<i aria-hidden="true"></i>Tekan lihat aliran',
      skillTitle: 'Percuma <span class="skill-drop-ten">10</span> Pembantu AI Industri',
      skillSub: 'Masukkan jadual harian → terus dapat senarai tindakan',
      skillClaimAll: '🎁 Tebus Semua 10 Percuma →',
      skillMore: 'Lihat Semua 10 Industri ↓',
      skillLess: 'Tutup Sebahagian ↑',
      skillFoot: '👆 Tekan mana-mana kad industri untuk lihat aliran 3 langkah',
      dockLabel: 'Pintas Pantas · Pilih bahagian',
      dockHint: 'Klik di bawah untuk terus ke bahagian ↓',
      dock: [
        { title: 'Solusi Bisnes AI', desc: 'CS · PA · CRM' },
        { title: 'Latihan Praktikal', desc: 'Jual dulu, baru belajar' },
        { title: 'Projek Sebenar', desc: 'Aliran kerja & demo' },
        { title: 'Pustaka Sumber', desc: '10 panduan · 48 prompt' }
      ],
      aboutKicker: 'TENTANG KAMI',
      aboutHeading: 'Tentang MORE AI',
      aboutBody:
        'Kami MORE AI, fokus kepada penggunaan AI secara praktikal dalam perniagaan sebenar — seperti mesej WhatsApp tak sempat dibalas, prospek tiada susulan, atau pasukan mengulang kerja yang sama setiap hari. Kami mula dengan satu masalah nyata, bina aliran yang boleh dicuba, dan perkemaskan mengikut penggunaan sebenar.',
      hongBadge: 'Perancangan Projek & Aliran Kerja AI',
      hongBody:
        'Saya <strong>Hong</strong>, mengetuai perancangan projek dan pelaksanaan aliran kerja AI di MORE AI. Fokus saya ialah khidmat pelanggan AI, penghasilan kandungan dan automasi bisnes — menyusun tugasan berulang menjadi aliran yang benar-benar digunakan oleh pasukan.',
      hongCaption: 'AI CS · Penghasilan Kandungan · Aliran Kerja Automasi',
      solKicker: 'SOLUSI · PRODUK TERAS',
      solHeading: 'Solusi Bisnes AI',
      solLead: 'Merangkumi khidmat pelanggan, operasi harian dan susulan — pasang bahagian yang paling diperlukan ke dalam bisnes anda dahulu.',
      teachKicker: 'LATIHAN PRAKTIKAL MORE AI',
      teachTitle: '<span class="kw-orange">Jual</span> AI lebih utama daripada guna, guna lebih utama daripada belajar',
      teachDesc:
        'Mulakan daripada bisnes atau kepakaran anda sendiri. Pilih satu masalah sebenar dan bina solusi AI yang boleh didemokan — seperti AI CS, aliran kandungan atau pembantu bisnes — kemudian berlatih cara menerang, menghantar dan menjualnya.',
      teachPills: [
        '1. Pilih satu masalah bisnes sebenar',
        '2. Bina solusi yang boleh didemo terus',
        '3. Kuasai penerangan, penghantaran & jualan'
      ],
      teachCta: 'Ketahui Latihan →',
      teachCards: [
        { tag: 'Arah A', title: 'Solusi AI CS WhatsApp', desc: 'Soalan lazim · Pautan kata kunci · Serahan staf' },
        { tag: 'Arah B', title: 'Aliran Kerja Kandungan', desc: 'Dari topik, skrip hingga video pendek siap' },
        { tag: 'Arah C', title: 'Pembantu AI / AI Skill Khas', desc: 'Bungkus SOP jurulatih & perunding jadi produk' }
      ],
      projKicker: 'PROJEK · ALIRAN KERJA & KARYA SEBENAR',
      projHeading: 'Projek Sebenar MORE AI',
      projLead: 'Aliran kerja perniagaan dan penghasilan kandungan sebenar yang kami jalankan sendiri serta dibina untuk rakan kongsi.',
      kbKicker: 'PUSTAKA ILMU · BACA & MUAT TURUN PERCUMA',
      kbHeading: 'Pustaka <span class="kw-orange">Praktikal</span> MORE AI',
      kbLead:
        'Panduan praktikal dan templat Word meliputi AI CS WhatsApp, CRM Google Sheets, video pendek AI, latihan praktikal dan AI Skill — buka untuk baca, salin untuk guna.',
      kbPills: [
        '<strong>10</strong> Panduan Dalam Talian',
        '<strong>48</strong> Prompt Siap Salin',
        '<strong>8</strong> Templat Word'
      ],
      kbBtn: 'Buka Pustaka Penuh (Semua 18 bahan, 8 templat Word) →',
      coopKicker: 'KERJASAMA · CARA BEKERJA BERSAMA',
      coopHeading: 'Cara Bekerjasama',
      coopLead: 'Sama ada anda mahu belajar bina sendiri, selesaikan halangan operasi pasukan, atau tukar kepakaran jadi produk AI — mari berbual.',
      formTitle: 'Mahu susun soalan dahulu sebelum hantar ke WhatsApp?',
      formSub: 'Isi maklumat di bawah (pilihan) dan klik "Teruskan ke WhatsApp" untuk menjana mesej siap isi sebelum dihantar.',
      formLabels: ['Nama Anda', 'Syarikat atau Industri', 'Masalah Ingin Diselesaikan', 'Perkara Yang Diminati'],
      formPlaceholders: [
        'Cth: En. Ahmad / May',
        'Cth: Pendidikan / Runcit / Pemasaran',
        'Cth: Balasan automatik WhatsApp & rekod pendaftaran / Tukar kursus jadi AI Skill',
        'Diisi automatik apabila klik butang di atas, atau taip sendiri'
      ],
      formSubmit: 'Teruskan ke WhatsApp →',
      formHint: 'Mengandungi ayat pencetus lalai supaya pembantu AI WhatsApp dapat membalas serta-merta.',
      libBack: '← Kembali ke Utama',
      libKicker: 'PUSTAKA ILMU · MORE AI',
      libTitle: 'Pustaka Praktikal MORE AI',
      libSub: '10 Panduan Dalam Talian · 48 Prompt Bisnes · 6 AI Skill Siap Salin · 8 Templat Word',
      libLead: 'Panduan lengkap AI CS WhatsApp, AI PA, AI CRM, video pendek dan AI Skill. Baca dalam talian, salin prompt atau muat turun templat Word.',
      libFilters: {
        all: 'Semua (18)',
        read: 'Baca (10)',
        word: 'Word (8)',
        fnb: 'AI F&B (2)',
        skill: 'Skill (2)'
      },
      libSearch: 'Cari panduan atau kata kunci…',
      footerKicker: 'HUBUNGI MORE AI',
      footerTitle: 'Masalah bisnes mana yang anda mahu AI selesaikan dahulu?',
      footerDesc: 'Beritahu kami tentang bisnes anda, bahagian aliran kerja yang tersekat, atau kepakaran yang ingin dijadikan produk AI. Mulakan sembang dengan pembantu AI WhatsApp kami.',
      footerSocialLabel: 'Ikuti MORE AI di platform lain (tab baharu):',
      footerBrand: 'MORE AI · Biar AI Bantu Kerja & Kembangkan Bisnes (Malaysia · PKS & Usahawan)',
      backToTop: 'Kembali ke Atas ↑',
      folders: ['Tentang', 'Solusi AI', 'Latihan', 'Projek', 'Pustaka', 'Kerjasama', 'Hubungi'],
      dyn: {
        readAction: 'Baca Sekarang',
        wordAction: 'Muat Turun Word',
        freeRead: 'Percuma · ~5 min baca',
        freeWord: 'Percuma · Templat Word',
        readCount: (n) => `Dibaca <strong class="card-count-num">${n}</strong> kali`,
        wordCount: (n) => `Dimuat turun <strong class="card-count-num">${n}</strong> kali`,
        coopOption: (num) => `Pilihan ${num}`,
        solBtn: (code) => `Tanya tentang ${code} →`,
        wfStatus: 'Aktif',
        wfWaTitle: 'Automasi · Pendaftaran WhatsApp',
        wfCalTitle: 'Automasi · Pengurusan Temujanji',
        playHint: 'Klik main',
        videoNudge: 'Suka video ini? Tonton lagi & ikuti kami di TikTok atau YouTube:',
        proofAicsBadge: '● Bukti AI CS',
        proofAicsCap: 'AI kesan nama & hantar poster/teks di WhatsApp (disunting)',
        proofAicsTitle: 'Tangkapan Skrin Sebenar AI CS WhatsApp MORE AI',
        proofAicsNote: 'Logo platform, nombor telefon dan baki akaun telah disembunyikan. Menunjukkan AI mengesan nama pelanggan dan menghantar poster + teks secara automatik.',
        proofSheetsBadge: '● Bukti Sheets',
        proofSheetsCap: 'Rekod kod kata kunci (MORE1–MORE7), minat & status (disunting)',
        proofSheetsTitle: 'Rekod Pelanggan Google Sheets Sebenar MORE AI',
        proofSheetsNote: 'Ruangan nama dan telefon pelanggan disembunyikan. Menunjukkan kod pencetus sebenar, pertanyaan, status Landing Page dan nota susulan.',
        zoom: 'Besarkan ↗',
        proofKicker: 'BUKTI PROJEK SEBENAR · PRIVASI DILINDUNGI',
        modalWa: 'Sembang di WhatsApp',
        modalClose: 'Tutup',
        skillModalKicker: '🎁 Koleksi Skill Percuma',
        skillFlowBadge: '✦ Aliran Kerja 3 Langkah',
        skillModalTip: (ind, title) => `Mahu dapatkan Skill "${ind} · ${title}" ini atau lihat cara disesuaikan untuk pasukan anda? Klik di bawah untuk tinggalkan nama.`,
        skillModalBtn: (title) => `🎁 Tebus "${title}" →`,
        skillInquirePrefix: 'Tebus Skill: ',
        articleLangNote: 'Nota: Panduan penuh ini buat masa ini ditulis dalam Bahasa Cina. Anda boleh baca di bawah atau WhatsApp kami untuk penerangan dalam Bahasa Melayu.',
        videoKicker: (ep) => `Video Pendek AI · ${ep}`,
        videoStages: (s) => `Aliran kerja: ${s}`,
        videoLocal: 'Mainan HD tempatan',
        videoDrive: 'Buka di Google Drive ↗',
        inquireAllSkills: 'Tebus Koleksi Skill (10 Pembantu AI Industri)'
      }
    }
  };

  const DATA_T = {
    en: {
      socials: {
        tiktok: 'Watch more on TikTok',
        youtube: 'Watch full talks on YouTube',
        instagram: 'Follow updates on Instagram',
        facebook: 'Follow updates on Facebook'
      },
      solutions: {
        'ai-cs': {
          title: 'AI CS | AI Customer Service',
          tag: 'WhatsApp CS',
          summary: 'Answers FAQs on WhatsApp and guides leads to sign up or inquire. Hands off seamlessly to a human when deeper discussion is needed.'
        },
        'ai-pa': {
          title: 'AI PA | AI Assistant',
          tag: 'Daily Ops',
          summary: 'Organizes documents, drafts content, and tracks to-dos — turning your team’s repetitive daily tasks into reusable workflows.'
        },
        'ai-crm': {
          title: 'AI CRM | Lead Follow-Up',
          tag: 'Leads & Status',
          summary: 'Tracks lead sources, signup status, and follow-up progress so your team knows who needs a reply, who signed up, and who is next.'
        }
      },
      projects: {
        'whatsapp-signup': {
          tag: 'Auto Signup & Logging',
          title: 'MORE AI Sharing | WhatsApp Signup Flow',
          summary: 'Visitors enter WhatsApp from ads or invites. AI CS sends the matching signup link by keyword and logs source & progress into Google Sheets for easy follow-up.',
          steps: [
            { badge: 'Entry', title: 'Ads / Event Invites', desc: 'Visitor enters WhatsApp chat and sends a trigger keyword' },
            { badge: 'AI CS', title: 'Auto-Reply & Send Link', desc: 'Detects intent, answers FAQs, and sends the right signup page' },
            { badge: 'Google Sheets', title: 'Auto-Log Source & Status', desc: 'Writes channel source and signup status in real time for follow-up' }
          ]
        },
        'marketing-booking': {
          tag: 'Booking & Calendar Sync',
          title: 'AI Marketing Consult | Booking Manager',
          summary: 'Manages consultation bookings with Google Sheets and Google Calendar — keeping time slots, meeting links, and booking status in one workflow.',
          steps: [
            { badge: 'Booking', title: 'Collect Time & Needs', desc: 'Client confirms preferred date and key business question' },
            { badge: 'Google Calendar', title: 'Sync Calendar & Link', desc: 'Auto-creates calendar event with online meeting link, zero double-booking' },
            { badge: 'Google Sheets', title: 'Track Booking Status', desc: 'Pending, confirmed, and completed at a glance for next follow-up' }
          ]
        },
        'ai-short-video': {
          tag: 'Content Workflow',
          title: 'AI Short Videos | Script to Final Cut',
          summary: 'Showcases two MORE AI short videos ("From Learning AI to Business Value" and "From AI Assistant to Recurring Income"), from topic and script to finished cut.',
          videos: [
            { title: 'From Learning AI to Business Value', stages: 'Topic → Script → Visuals & Final Edit' },
            { title: 'From AI Assistant to Recurring Income', stages: 'Pain Point → Script Polish → Visuals & Publish' }
          ]
        }
      },
      cooperateWays: {
        teaching: {
          title: 'Hands-On Sharing & Training',
          summary: 'Learn how to apply AI to business, or build your very first working AI solution step by step.',
          btnLabel: 'Explore Training'
        },
        consulting: {
          title: 'Workflow Consultation',
          summary: 'Already have a specific problem? Identify whether CS, follow-up, or daily ops is the best place to start with AI.',
          btnLabel: 'Book Consultation'
        },
        enterprise: {
          title: 'Enterprise AI Deployment',
          summary: 'Build AI CS, AI PA, or AI CRM workflows for your company — starting with one real pilot scenario.',
          btnLabel: 'Discuss Project'
        },
        'skill-product': {
          title: 'AI Skill Productization',
          summary: 'For trainers, consultants, and experts turning their methods or SOPs into demo-ready, sellable AI Skills.',
          btnLabel: 'Explore Partnership'
        }
      },
      library: {
        'moreai-whatsapp-cs': { title: 'WhatsApp AI CS Practical Playbook', tag: 'AI CS', summary: 'Complete rollout guide: top 20 FAQs, keyword link triggers, natural tone, and seamless human handoff.' },
        'moreai-prompt-library': { title: 'MORE AI Business Prompt Library · 48 Prompts', tag: '48 · Copy', summary: '48 ready-to-use prompts for WhatsApp CS, AI short-video scripts, solution demos, AI Skills, and Sheets ops.' },
        'moreai-sell-before-learn': { title: 'Sell AI Before Using It · Action Path', tag: 'Training', summary: 'Skip tool anxiety: pick one real pain point, build a 3-min demo, and master pitching, delivery & sales.' },
        'moreai-ai-skill': { title: 'AI Skill Productization · Trainer & Consultant Guide', tag: 'AI Skill', summary: 'Turn the methodology and SOPs in your head into a demo-ready, sellable AI Skill product.' },
        'moreai-crm-sheets': { title: 'No-Code AI CRM: WhatsApp + Google Sheets Guide', tag: 'AI CRM', summary: 'Track lead sources, signup status, and bookings with Sheets & Calendar in 10 minutes a day.' },
        'moreai-video-workflow': { title: 'AI Short-Video Workflow: Topic to Final Cut', tag: 'AI Video', summary: 'Behind-the-scenes 4-step lightweight video pipeline behind MORE AI’s own short videos.' },
        'moreai-ai-cs-sop': { title: 'WhatsApp AI CS FAQ & Handoff Script Template', tag: 'AI CS · Doc', summary: 'Ready-to-use welcome messages, FAQ structure, human handoff triggers, and pre-launch checklist.' },
        'moreai-ai-pa-sop': { title: 'AI PA Assistant: Daily Ops & To-Do Checklist', tag: 'AI PA · Doc', summary: 'Break repetitive filing, drafting, and meeting follow-ups into a reusable 3-part daily flow.' },
        'moreai-crm-sheet-guide': { title: 'AI CRM Sheet Design Guide (Google Sheets Fields)', tag: 'AI CRM · Doc', summary: '8 essential columns, color-coded statuses, and a 10-minute daily follow-up routine.' },
        'moreai-booking-workflow': { title: 'Consultation Booking SOP (Sheets + Calendar)', tag: 'Booking', summary: 'The exact booking flow linking time slots, meeting links, and status into one pipeline.' },
        'moreai-sme-audit': { title: 'SME AI Entry-Point Self-Audit (10 Scenarios)', tag: 'Enterprise', summary: 'Score 10 real business scenarios to pick the top 1–2 bottlenecks for a fast pilot test.' },
        'moreai-12-video-prompts': { title: 'AI Short-Video Scripts · 12 Useful Prompts', tag: 'AI Video', summary: '12 prompts covering hooks, 60-sec scripts, demo storyboards, cover headlines, and repurposing.' },
        'moreai-skill-packaging': { title: 'AI Skill Packaging & 3-Min Demo Outline', tag: 'AI Skill', summary: '4-step packaging checklist + 3-minute live demo structure to explain and sell your expertise.' },
        'moreai-six-principles': { title: '6 Practical Principles for Applying AI in Business', tag: 'Playbook', summary: 'Sell first, pilot small, pair humans with AI, and build lasting assets — MORE AI’s 6 core rules.' },
        'moreai-fnb-journey': { title: 'F&B AI Playbook: From FB Comments to Repeat Guests', tag: 'F&B AI', summary: 'Step-by-step guide handing comment replies, WhatsApp, booking reminders, and member promos to AI.' },
        'moreai-fnb-sop': { title: 'Turning F&B SOPs Into an AI Internal Assistant', tag: 'F&B AI', summary: 'Write opening, stock-check, shift, and closing SOPs — separating what AI does vs. humans.' },
        'moreai-skill-pack': { title: '6 Copy-Ready AI Skills You Can Use Today', tag: 'Skill Pack', summary: 'Year-round follow-up copy, ad posters, accounting prep, product videos, pitch decks & F&B fixes.' },
        'moreai-first-skill': { title: 'Build Your First AI Skill Without Deep Industry Expertise', tag: 'Beginner', summary: 'Start from an interest or daily chore and build your first Skill in 5 steps to film or live-stream.' }
      },
      skills: [
        {
          industry: 'Hardware Wholesale', title: 'Inventory Assistant',
          desc: 'Deducts reserved stock automatically to calculate what is truly available to sell.',
          input: 'Stock sheet, open orders', output: 'Sellable qty & shortage list',
          flow: [
            { step: '01', name: 'Upload Sheets', detail: 'Drop in your stock sheet and unshipped orders' },
            { step: '02', name: 'AI Deducts Holds', detail: 'Subtracts reserved qty per SKU and flags low-stock items' },
            { step: '03', name: 'Output List', detail: 'Generates sellable qty & shortage list for quoting or restocking' }
          ]
        },
        {
          industry: 'Food Wholesale', title: 'Order Assistant',
          desc: 'Turns customer WhatsApp orders into draft sales orders, flagging missing specs or unclear units.',
          input: 'Customer chat, SKU list', output: 'Draft Sales Order',
          flow: [
            { step: '01', name: 'Receive Order', detail: 'Paste WhatsApp message paired with your SKU list' },
            { step: '02', name: 'AI Checks Gaps', detail: 'Matches item codes & qty, highlights missing specs or units' },
            { step: '03', name: 'Draft Order', detail: 'Outputs draft Sales Order + questions to confirm' }
          ]
        },
        {
          industry: 'Chain Retail', title: 'Restock Assistant',
          desc: 'Reviews store sales, current stock, and incoming POs to suggest transfers and restocks.',
          input: 'Store sales, stock, open POs', output: 'Transfer & restock plan',
          flow: [
            { step: '01', name: 'Gather Data', detail: 'Drop in outlet sales, on-hand stock, and in-transit POs' },
            { step: '02', name: 'AI Calculates Gaps', detail: 'Checks sell-through speed; calculates transfers before new POs' },
            { step: '03', name: 'Give Advice', detail: 'Generates transfer & restock recommendations per store' }
          ]
        },
        {
          industry: 'Central Kitchen', title: 'Purchasing Assistant',
          desc: 'Aggregates outlet ingredient needs, checks supplier prices & delivery days, then drafts POs.',
          input: 'Outlet orders, price list', output: 'Draft POs',
          flow: [
            { step: '01', name: 'Collect Orders', detail: 'Combine outlet order sheets with supplier pricing & delivery days' },
            { step: '02', name: 'AI Consolidates', detail: 'Merges identical ingredients and groups by supplier & MOQ' },
            { step: '03', name: 'Prepare POs', detail: 'Generates draft POs ready to confirm and send' }
          ]
        },
        {
          industry: 'Building Materials', title: 'RFQ Assistant',
          desc: 'Aligns supplier pack sizes, MOQs, and lead times so buyers see true price differences.',
          input: 'Quotes, past purchases', output: 'Price comparison table',
          flow: [
            { step: '01', name: 'Collect Quotes', detail: 'Drop in multiple supplier quotes and purchase history' },
            { step: '02', name: 'AI Normalizes', detail: 'Converts pack units and aligns MOQ & lead-time differences' },
            { step: '03', name: 'Compare Table', detail: 'Outputs clear comparison table showing true unit cost' }
          ]
        },
        {
          industry: 'Furniture Mfg', title: 'Material Assistant',
          desc: 'Checks confirmed orders and BOMs to spot missing materials and affected production batches.',
          input: 'Orders, BOM, stock sheet', output: 'Material shortage list',
          flow: [
            { step: '01', name: 'Load Docs', detail: 'Drop in confirmed orders, BOM, and current stock sheet' },
            { step: '02', name: 'AI Checks BOM', detail: 'Calculates material needs per batch and flags impacted runs' },
            { step: '03', name: 'List Shortages', detail: 'Outputs shortage list for early purchasing & scheduling' }
          ]
        },
        {
          industry: 'Renovation', title: 'Revision Assistant',
          desc: 'Finds changed dimensions and quantities between drawing versions for PM review.',
          input: 'Old/new drawings, quote', output: 'Change order list',
          flow: [
            { step: '01', name: 'Upload Plans', detail: 'Upload previous & updated drawings plus original quote' },
            { step: '02', name: 'AI Compares', detail: 'Spots changed dimensions, quantities, and additions/removals' },
            { step: '03', name: 'Ready for Review', detail: 'Outputs change order list for PM approval & VO billing' }
          ]
        },
        {
          industry: 'Warehousing', title: 'Dispatch Assistant',
          desc: 'Cross-checks orders, DOs, and signed receipts to catch short-shipped or unsigned items.',
          input: 'Orders, DO, POD', output: 'Exception & pending list',
          flow: [
            { step: '01', name: 'Import 3 Docs', detail: 'Drop in sales orders, delivery orders (DO), and signed PODs' },
            { step: '02', name: 'AI 3-Way Match', detail: 'Matches ordered, shipped, and received qty to find gaps' },
            { step: '03', name: 'Flag Exceptions', detail: 'Generates pending & short-ship list for fast follow-up' }
          ]
        },
        {
          industry: 'Auto Parts', title: 'Part Lookup Assistant',
          desc: 'Searches catalogs by make, year, and part number, listing candidate parts & checks.',
          input: 'Catalog, fitment data', output: 'Candidates & checks',
          flow: [
            { step: '01', name: 'Enter Vehicle', detail: 'Input car model, year, and part number with catalog data' },
            { step: '02', name: 'AI Filters', detail: 'Finds matching parts and highlights tricky year/spec differences' },
            { step: '03', name: 'List Options', detail: 'Outputs candidate parts & checklist to prevent wrong orders' }
          ]
        },
        {
          industry: 'Equipment Sales', title: 'Collections Assistant',
          desc: 'Matches bank receipts against invoices to list overdue, underpaid, or unmatched payments.',
          input: 'Invoices, bank, aging', output: 'AR follow-up list',
          flow: [
            { step: '01', name: 'Load Accounts', detail: 'Drop in invoices, bank statements, and aging report' },
            { step: '02', name: 'AI Reconciles', detail: 'Pairs amounts & refs; flags overdue, short-paid, or unmatched' },
            { step: '03', name: 'Follow-Up List', detail: 'Outputs AR follow-up list for finance or sales' }
          ]
        }
      ]
    },

    ms: {
      socials: {
        tiktok: 'Tonton lagi di TikTok',
        youtube: 'Tonton penuh di YouTube',
        instagram: 'Ikuti di Instagram',
        facebook: 'Ikuti di Facebook'
      },
      solutions: {
        'ai-cs': {
          title: 'AI CS | Khidmat Pelanggan AI',
          tag: 'WhatsApp CS',
          summary: 'Menjawab soalan lazim di WhatsApp dan membimbing pelanggan mendaftar atau bertanya. Boleh diserahkan kepada staf jika perlu.'
        },
        'ai-pa': {
          title: 'AI PA | Pembantu AI',
          tag: 'Operasi Harian',
          summary: 'Membantu menyusun dokumen, menyediakan draf kandungan dan memantau tugasan — menukar kerja berulang jadi aliran boleh guna semula.'
        },
        'ai-crm': {
          title: 'AI CRM | Susulan Pelanggan',
          tag: 'Prospek & Status',
          summary: 'Merekod sumber pelanggan, status pendaftaran dan kemajuan susulan supaya pasukan tahu siapa perlu dibalas seterusnya.'
        }
      },
      projects: {
        'whatsapp-signup': {
          tag: 'Daftar & Rekod Automatik',
          title: 'Sesi Perkongsian MORE AI | Aliran Daftar WhatsApp',
          summary: 'Pengguna masuk ke WhatsApp dari iklan atau jemputan. AI CS menghantar pautan daftar mengikut kata kunci dan merekod sumber serta status ke Google Sheets.',
          steps: [
            { badge: 'Masuk', title: 'Iklan / Jemputan Acara', desc: 'Pelawat masuk ke WhatsApp dan hantar kata kunci pencetus' },
            { badge: 'AI CS', title: 'Balas & Hantar Pautan', desc: 'Mengesan niat, menjawab soalan lazim dan menghantar halaman daftar' },
            { badge: 'Google Sheets', title: 'Rekod Sumber & Status', desc: 'Menulis sumber saluran dan status pendaftaran secara masa nyata' }
          ]
        },
        'marketing-booking': {
          tag: 'Tempahan & Kalendar',
          title: 'Konsultasi AI Marketing | Urus Temujanji',
          summary: 'Mengurus tempahan konsultasi menggunakan Google Sheets dan Google Calendar — menyatukan masa, pautan mesyuarat dan status dalam satu aliran.',
          steps: [
            { badge: 'Tempahan', title: 'Kumpul Masa & Keperluan', desc: 'Pelanggan sahkan tarikh sesuai dan isu bisnes utama' },
            { badge: 'Google Calendar', title: 'Segerak Kalendar & Pautan', desc: 'Cipta acara kalendar dan pautan mesyuarat automatik tanpa bertindih' },
            { badge: 'Google Sheets', title: 'Pantau Status Tempahan', desc: 'Menunggu, disahkan dan selesai jelas dilihat untuk susulan' }
          ]
        },
        'ai-short-video': {
          tag: 'Aliran Kandungan',
          title: 'Video Pendek AI | Dari Skrip ke Siap',
          summary: 'Memaparkan dua video pendek MORE AI ("Dari Belajar AI ke Nilai Bisnes" dan "Dari Pembantu AI ke Pendapatan Berterusan"), dari topik hingga suntingan akhir.',
          videos: [
            { title: 'Dari Belajar AI ke Nilai Bisnes', stages: 'Topik → Skrip → Visual & Suntingan Akhir' },
            { title: 'Dari Pembantu AI ke Pendapatan Berterusan', stages: 'Masalah Bisnes → Skrip → Visual & Terbit' }
          ]
        }
      },
      cooperateWays: {
        teaching: {
          title: 'Perkongsian & Latihan Praktikal',
          summary: 'Fahami cara guna AI dalam bisnes, atau bina sendiri solusi AI pertama anda.',
          btnLabel: 'Ketahui Latihan'
        },
        consulting: {
          title: 'Konsultasi Aliran Kerja',
          summary: 'Sudah ada masalah khusus? Kenal pasti sama ada CS, susulan atau operasi paling sesuai dimulakan dengan AI.',
          btnLabel: 'Tempah Konsultasi'
        },
        enterprise: {
          title: 'Pelaksanaan AI Syarikat',
          summary: 'Bina aliran AI CS, AI PA atau AI CRM untuk syarikat bermula dengan satu senario ujian sebenar.',
          btnLabel: 'Bincang Projek'
        },
        'skill-product': {
          title: 'Pemprodukan AI Skill',
          summary: 'Sesuai untuk jurulatih, perunding dan pakar yang ingin membungkus SOP menjadi AI Skill yang boleh dijual.',
          btnLabel: 'Terokai Kerjasama'
        }
      },
      library: {
        'moreai-whatsapp-cs': { title: 'Panduan Praktikal AI CS WhatsApp', tag: 'AI CS', summary: 'Panduan lengkap: 20 soalan lazim, kata kunci pautan, nada semula jadi dan serahan staf.' },
        'moreai-prompt-library': { title: 'Pustaka Prompt Bisnes MORE AI · 48 Prompt', tag: '48 · Salin', summary: '48 prompt siap guna untuk WhatsApp CS, skrip video pendek, demo solusi, AI Skill dan Sheets.' },
        'moreai-sell-before-learn': { title: 'Jual AI Dulu Sebelum Guna · Laluan Praktikal', tag: 'Latihan', summary: 'Pilih satu masalah sebenar, bina demo 3 minit, dan kuasai cara terang, hantar & jual.' },
        'moreai-ai-skill': { title: 'Pemprodukan AI Skill · Panduan Pakar', tag: 'AI Skill', summary: 'Tukar kaedah dan SOP dalam kepala anda menjadi produk AI Skill yang boleh didemo dan dijual.' },
        'moreai-crm-sheets': { title: 'AI CRM Tanpa Kod: WhatsApp + Google Sheets', tag: 'AI CRM', summary: 'Pantau sumber prospek, status daftar dan tempahan dengan Sheets & Calendar dalam 10 minit sehari.' },
        'moreai-video-workflow': { title: 'Aliran Video Pendek AI: Topik ke Siap', tag: 'Video AI', summary: '4 langkah ringkas di sebalik penghasilan video pendek rasmi MORE AI.' },
        'moreai-ai-cs-sop': { title: 'Templat FAQ & Skrip Serahan AI CS WhatsApp', tag: 'AI CS · Word', summary: 'Ayat alu-aluan, struktur FAQ, syarat serahan staf dan senarai semak sebelum lancar.' },
        'moreai-ai-pa-sop': { title: 'Pembantu AI PA: Senarai Operasi Harian', tag: 'AI PA · Word', summary: 'Susun tugasan fail, draf dan minit mesyuarat menjadi aliran 3 bahagian harian.' },
        'moreai-crm-sheet-guide': { title: 'Panduan Reka Bentuk AI CRM (Google Sheets)', tag: 'AI CRM · Word', summary: '8 lajur penting, kod warna status dan tabiat susulan 10 minit setiap hari.' },
        'moreai-booking-workflow': { title: 'SOP Urus Temujanji (Sheets + Calendar)', tag: 'Temujanji', summary: 'Aliran tempahan yang menyambungkan slot masa, pautan mesyuarat dan status.' },
        'moreai-sme-audit': { title: 'Senarai Semak AI PKS (10 Senario)', tag: 'Syarikat', summary: 'Nilai 10 senario bisnes sebenar untuk pilih 1–2 bahagian paling mendesak bagi ujian.' },
        'moreai-12-video-prompts': { title: 'Skrip Video Pendek AI · 12 Prompt Praktikal', tag: 'Video AI', summary: '12 prompt meliputi hook topik, skrip 60 saat, papan cerita demo dan tajuk muka depan.' },
        'moreai-skill-packaging': { title: 'Pembungkusan AI Skill & Rangka Demo 3 Minit', tag: 'AI Skill', summary: '4 langkah pembungkusan + struktur demo 3 minit untuk menerang dan menjual kepakaran anda.' },
        'moreai-six-principles': { title: '6 Prinsip Praktikal Guna AI dalam Bisnes', tag: 'Prinsip', summary: 'Jual dulu, uji kecil, gabung manusia + AI dan bina aset jangka panjang.' },
        'moreai-fnb-journey': { title: 'Panduan AI F&B: Dari Komen FB ke Pelanggan Tetap', tag: 'AI F&B', summary: 'Serahkan balas komen, WhatsApp, peringatan tempahan dan promosi ahli kepada AI.' },
        'moreai-fnb-sop': { title: 'Tukar SOP Kedai F&B Jadi Pembantu Dalaman AI', tag: 'AI F&B', summary: 'Tulis SOP buka kedai, stok, syif dan tutup kedai — bezakan tugas AI dan manusia.' },
        'moreai-skill-pack': { title: '6 AI Skill Siap Salin Yang Boleh Guna Terus', tag: 'Koleksi Skill', summary: 'Teks susulan, poster iklan, susun akaun, video produk, slaid pembentangan & isu F&B.' },
        'moreai-first-skill': { title: 'Bina AI Skill Pertama Tanpa Kepakaran Industri', tag: 'Pemula', summary: 'Mulakan dari minat atau tugas harian dan bina Skill pertama dalam 5 langkah.' }
      },
      skills: [
        {
          industry: 'Borong Hardware', title: 'Pembantu Stok',
          desc: 'Tolak stok yang telah ditempah secara automatik untuk kira baki sebenar boleh dijual.',
          input: 'Jadual stok, pesanan terbuka', output: 'Baki jualan & senarai kurang',
          flow: [
            { step: '01', name: 'Muat Naik Jadual', detail: 'Masukkan jadual stok dan pesanan belum dihantar' },
            { step: '02', name: 'AI Tolak Tempahan', detail: 'Tolak kuantiti ditempah ikut SKU dan tanda stok rendah' },
            { step: '03', name: 'Jana Senarai', detail: 'Hasilkan senarai baki jualan & kekurangan stok' }
          ]
        },
        {
          industry: 'Borong Makanan', title: 'Pembantu Pesanan',
          desc: 'Susun mesej pesanan WhatsApp pelanggan jadi draf pesanan jualan, tandakan unit atau spek tak jelas.',
          input: 'Mesej pelanggan, senarai SKU', output: 'Draf Sales Order',
          flow: [
            { step: '01', name: 'Terima Pesanan', detail: 'Tampal mesej WhatsApp bersama senarai SKU' },
            { step: '02', name: 'AI Semak Kekurangan', detail: 'Padankan kod & kuantiti, tandakan unit yang kurang jelas' },
            { step: '03', name: 'Cipta Draf', detail: 'Hasilkan draf Sales Order & soalan pengesahan' }
          ]
        },
        {
          industry: 'Runcit Rangkaian', title: 'Pembantu Tambah Stok',
          desc: 'Semak jualan cawangan, stok semasa dan PO dalam perjalanan untuk cadang pindahan & pesanan.',
          input: 'Jualan kedai, stok, PO', output: 'Cadangan pindah & tambah stok',
          flow: [
            { step: '01', name: 'Kumpul Data', detail: 'Masukkan jualan cawangan, stok semasa dan PO terbuka' },
            { step: '02', name: 'AI Kira Jurang', detail: 'Banding kadar jualan; kira pindahan dalaman sebelum PO baharu' },
            { step: '03', name: 'Beri Cadangan', detail: 'Hasilkan cadangan pindah & tambah stok setiap kedai' }
          ]
        },
        {
          industry: 'Dapur Pusat F&B', title: 'Pembantu Pembelian',
          desc: 'Gabung keperluan bahan cawangan, semak harga pembekal & hari hantar, kemudian sediakan draf PO.',
          input: 'Pesanan kedai, senarai harga', output: 'Draf PO',
          flow: [
            { step: '01', name: 'Gabung Pesanan', detail: 'Kumpul borang pesanan kedai bersama harga & jadual pembekal' },
            { step: '02', name: 'AI Satukan Bahan', detail: 'Gabung bahan sama dan susun ikut pembekal & MOQ' },
            { step: '03', name: 'Sedia PO', detail: 'Hasilkan draf PO sedia disahkan dan dihantar' }
          ]
        },
        {
          industry: 'Bahan Binaan', title: 'Pembantu Sebut Harga',
          desc: 'Selaraskan unit pembungkusan, MOQ dan masa hantar pembekal supaya perbezaan harga jelas.',
          input: 'Sebut harga, rekod lalu', output: 'Jadual perbandingan harga',
          flow: [
            { step: '01', name: 'Kumpul Sebut Harga', detail: 'Masukkan sebut harga pembekal dan rekod pembelian lalu' },
            { step: '02', name: 'AI Selaras Unit', detail: 'Tukar unit pek dan selaraskan perbezaan MOQ & masa hantar' },
            { step: '03', name: 'Jadual Banding', detail: 'Hasilkan jadual perbandingan kos seunit sebenar' }
          ]
        },
        {
          industry: 'Kilang Perabot', title: 'Pembantu Bahan Mentah',
          desc: 'Semak pesanan disahkan dan BOM untuk kesan bahan tidak cukup serta kumpulan produksi terjejas.',
          input: 'Pesanan, BOM, jadual stok', output: 'Senarai kekurangan bahan',
          flow: [
            { step: '01', name: 'Muat Dokumen', detail: 'Masukkan pesanan disahkan, BOM dan jadual stok semasa' },
            { step: '02', name: 'AI Semak BOM', detail: 'Kira keperluan bahan setiap kumpulan dan tanda yang terjejas' },
            { step: '03', name: 'Senarai Kurang', detail: 'Hasilkan senarai bahan kurang untuk tindakan awal' }
          ]
        },
        {
          industry: 'Ubah Suai', title: 'Pembantu Perubahan',
          desc: 'Kesan ukuran dan kuantiti yang berubah antara versi pelan untuk semakan pengurus projek.',
          input: 'Pelan lama/baharu, sebut harga', output: 'Senarai perubahan projek',
          flow: [
            { step: '01', name: 'Muat Naik Pelan', detail: 'Masukkan pelan lama & baharu serta sebut harga asal' },
            { step: '02', name: 'AI Banding', detail: 'Kesan perubahan ukuran, kuantiti dan item tambah/tolak' },
            { step: '03', name: 'Sedia Semak', detail: 'Hasilkan senarai perubahan untuk pengesahan PM' }
          ]
        },
        {
          industry: 'Gudang & Logistik', title: 'Pembantu Penghantaran',
          desc: 'Banding pesanan, rekod keluar (DO) dan resit terima untuk kesan barang kurang hantar.',
          input: 'Pesanan, DO, resit terima', output: 'Senarai belum selesai',
          flow: [
            { step: '01', name: 'Import 3 Dokumen', detail: 'Masukkan pesanan, DO dan resit terima bertandatangan' },
            { step: '02', name: 'AI Padan 3 Hala', detail: 'Banding kuantiti dipesan, dihantar dan diterima' },
            { step: '03', name: 'Tanda Pengecualian', detail: 'Hasilkan senarai barang kurang atau belum ditandatangani' }
          ]
        },
        {
          industry: 'Alat Ganti Kereta', title: 'Pembantu Carian Alat',
          desc: 'Cari katalog mengikut model, tahun dan nombor alat ganti, senaraikan pilihan & semakan.',
          input: 'Katalog, data kesesuaian', output: 'Pilihan & item semakan',
          flow: [
            { step: '01', name: 'Masukkan Model', detail: 'Masukkan model kereta, tahun dan nombor alat ganti' },
            { step: '02', name: 'AI Tapis', detail: 'Cari padanan sesuai dan tanda perbezaan tahun/spek' },
            { step: '03', name: 'Senarai Pilihan', detail: 'Paparkan pilihan calon & semakan elak tersalah beli' }
          ]
        },
        {
          industry: 'Jualan Peralatan', title: 'Pembantu Kutipan',
          desc: 'Padankan rekod bayaran bank dengan invois untuk senaraikan bayaran tertunggak atau kurang.',
          input: 'Invois, penyata bank, aging', output: 'Senarai susulan AR',
          flow: [
            { step: '01', name: 'Masukkan Akaun', detail: 'Masukkan invois, penyata bank dan laporan aging' },
            { step: '02', name: 'AI Padan Akaun', detail: 'Padankan jumlah & rujukan; tanda tunggakan atau kurang bayar' },
            { step: '03', name: 'Senarai Susulan', detail: 'Hasilkan senarai kutipan untuk pasukan kewangan/jualan' }
          ]
        }
      ]
    }
  };

  // Snapshot original Chinese data & static DOM on first run
  const origData = JSON.parse(JSON.stringify(window.KAIGE_DATA || {}));
  let origSkills = null;
  let origFolders = null;
  const domSnapshots = new Map();

  function snap(key, el, prop = 'innerHTML') {
    if (!el) return;
    if (!domSnapshots.has(key)) domSnapshots.set(key, { el, prop, val: el[prop] });
  }

  function setHtml(key, sel, val, isZh) {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (!el) return;
    snap(key, el, 'innerHTML');
    el.innerHTML = isZh ? domSnapshots.get(key).val : val;
  }

  function setText(key, sel, val, isZh) {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (!el) return;
    snap(key, el, 'textContent');
    el.textContent = isZh ? domSnapshots.get(key).val : val;
  }

  function setAttr(key, sel, attr, val, isZh) {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (!el) return;
    const k = `${key}@${attr}`;
    if (!domSnapshots.has(k)) domSnapshots.set(k, { el, attr, val: el.getAttribute(attr) || '' });
    el.setAttribute(attr, isZh ? domSnapshots.get(k).val : val);
  }

  let origTitle = document.title;
  window.__MORE_AI_LANG__ = 'zh';
  window.__MORE_AI_T__ = null;

  function applyData(lang) {
    const d = window.KAIGE_DATA;
    if (!d) return;
    const src = origData;
    const isZh = lang === 'zh';
    const dt = DATA_T[lang];

    // Socials
    if (d.config && d.config.socials && src.config && src.config.socials) {
      d.config.socials.forEach((s, i) => {
        s.action = isZh ? src.config.socials[i].action : (dt.socials[s.id] || src.config.socials[i].action);
      });
    }
    // Solutions
    d.solutions.forEach((s, i) => {
      const o = src.solutions[i];
      const t = !isZh && dt.solutions[s.id];
      s.title = t ? t.title : o.title;
      s.tag = t ? t.tag : o.tag;
      s.summary = t ? t.summary : o.summary;
    });
    // Projects
    d.projects.forEach((p, i) => {
      const o = src.projects[i];
      const t = !isZh && dt.projects[p.id];
      p.tag = t ? t.tag : o.tag;
      p.title = t ? t.title : o.title;
      p.summary = t ? t.summary : o.summary;
      if (p.steps && o.steps) {
        p.steps.forEach((st, j) => {
          const ts = t && t.steps && t.steps[j];
          st.badge = ts && ts.badge ? ts.badge : o.steps[j].badge;
          st.title = ts ? ts.title : o.steps[j].title;
          st.desc = ts ? ts.desc : o.steps[j].desc;
        });
      }
      if (p.videos && o.videos) {
        p.videos.forEach((v, j) => {
          const tv = t && t.videos && t.videos[j];
          v.title = tv ? tv.title : o.videos[j].title;
          v.stages = tv ? tv.stages : o.videos[j].stages;
        });
      }
    });
    // Cooperate ways
    d.cooperateWays.forEach((c, i) => {
      const o = src.cooperateWays[i];
      const t = !isZh && dt.cooperateWays[c.id];
      c.title = t ? t.title : o.title;
      c.summary = t ? t.summary : o.summary;
      c.btnLabel = t ? t.btnLabel : o.btnLabel;
    });
    // Library
    d.library.forEach((item, i) => {
      const o = src.library[i];
      const t = !isZh && dt.library[item.id];
      item.title = t ? t.title : o.title;
      item.tag = t ? t.tag : o.tag;
      item.summary = t ? t.summary : o.summary;
      item.action = isZh
        ? o.action
        : (item.kind === 'read' ? UI[lang].dyn.readAction : UI[lang].dyn.wordAction);
    });
    // Hero skills (exposed via hook)
    if (window._moreAiSkills) {
      if (!origSkills) origSkills = JSON.parse(JSON.stringify(window._moreAiSkills));
      window._moreAiSkills.forEach((sk, i) => {
        const o = origSkills[i];
        const t = !isZh && dt.skills[i];
        sk.industry = t ? t.industry : o.industry;
        sk.title = t ? t.title : o.title;
        sk.desc = t ? t.desc : o.desc;
        sk.input = t ? t.input : o.input;
        sk.output = t ? t.output : o.output;
        sk.flow = t ? t.flow : o.flow;
      });
    }
    // Folder labels (exposed via hook)
    if (window._moreAiFolders) {
      if (!origFolders) origFolders = window._moreAiFolders.map((f) => f.label);
      window._moreAiFolders.forEach((f, i) => {
        f.label = isZh ? origFolders[i] : UI[lang].folders[i];
      });
    }
  }

  function applyStaticDom(lang) {
    const isZh = lang === 'zh';
    const t = UI[lang] || {};
    document.documentElement.lang = isZh ? 'zh-CN' : t.htmlLang;
    document.title = isZh ? origTitle : t.title;

    setHtml('promo', '.promo-bar', t.promo, isZh);
    setAttr('promoInq', '.promo-bar', 'data-inquire', !isZh && t.dyn.inquireAllSkills, isZh);

    // Desktop nav
    document.querySelectorAll('.top-nav .nav-link[data-nav]').forEach((el) => {
      const id = el.dataset.nav;
      const target = id === 'knowledge' ? el.querySelector('span:last-child') : el;
      setText(`dnav_${id}`, target, t.nav && t.nav[id], isZh);
    });
    // Mobile nav
    document.querySelectorAll('.mobile-nav-drawer .mobile-nav-link[data-nav]').forEach((el) => {
      const id = el.dataset.nav;
      const target = id === 'knowledge' ? el.querySelector('.mnav-label-row > span:first-child') : el.querySelector('span:first-child');
      setText(`mnav_${id}`, target, t.nav && t.nav[id], isZh);
    });
    setText('mnavFree', '.mnav-free-badge', t.freeBadge, isZh);
    setText('mnavAdmin', '#mobile-nav-admin-label', t.adminLogin, isZh);
    setAttr('dAdminTitle', '#header-admin-btn', 'title', t.adminLogin, isZh);
    setAttr('dAdminAria', '#header-admin-btn', 'aria-label', t.adminLogin, isZh);
    setText('headerCta', '.site-header .nav-cta span', t.headerCta, isZh);
    setText('floatWa', '.wa-float-btn span', t.floatWa, isZh);
    setText('mBarClaim', '.m-bar-claim', lang === 'en' ? '🎁 Claim Free' : '🎁 Tebus Percuma', isZh);
    setAttr('mBarClaimInq', '.m-bar-claim', 'data-inquire', !isZh && t.dyn.inquireAllSkills, isZh);

    // Hero
    setText('heroEyebrow', '.hero-eyebrow span:last-child', t.heroEyebrow, isZh);
    setHtml('heroTitle', '.hero-title', t.heroTitle, isZh);
    setText('heroSub', '.hero-sub', t.heroSub, isZh);
    setText('regionNote', '.region-note span', t.regionNote, isZh);
    setText('heroCtaWa', '.hero-cta-row .btn-primary span', t.heroCtaWa, isZh);
    setText('heroCtaGift', '.btn-gift-hero', t.heroCtaGift, isZh);
    setAttr('heroGiftInq', '.btn-gift-hero', 'data-inquire', !isZh && t.dyn.inquireAllSkills, isZh);

    // Skill drop card
    setText('skillBadge', '.skill-drop-badge .badge-full', t.skillBadge, isZh);
    setText('skillBadgeShort', '.skill-drop-badge .badge-short', t.skillBadgeShort, isZh);
    setHtml('skillHint', '.skill-drop-hint', t.skillHint, isZh);
    setHtml('skillTitle', '.skill-drop-title', t.skillTitle, isZh);
    setText('skillSub', '.skill-drop-sub', t.skillSub, isZh);
    setText('skillClaimAll', '.skill-drop-all-btn', t.skillClaimAll, isZh);
    setAttr('skillAllInq', '.skill-drop-all-btn', 'data-inquire', !isZh && t.dyn.inquireAllSkills, isZh);
    const moreBtn = document.getElementById('skill-drop-more-btn');
    if (moreBtn) {
      const expanded = moreBtn.getAttribute('aria-expanded') === 'true';
      setText('skillMore', moreBtn, expanded ? t.skillLess : t.skillMore, isZh);
    }
    setText('skillFoot', '.skill-drop-foot-note', t.skillFoot, isZh);

    // Hero dock
    setText('dockLabel', '.dock-frame-label span:last-child', t.dockLabel, isZh);
    setText('dockHint', '.dock-frame-hint', t.dockHint, isZh);
    setText('dockHot', '.dock-hot-badge', t.freeBadge, isZh);
    document.querySelectorAll('.dock-nav .dock-card').forEach((card, i) => {
      const item = t.dock && t.dock[i];
      setText(`dockT_${i}`, card.querySelector('.dock-title'), item && item.title, isZh);
      setText(`dockD_${i}`, card.querySelector('.dock-desc'), item && item.desc, isZh);
    });

    // About
    setText('aboutK', '#about .section-kicker', t.aboutKicker, isZh);
    setText('aboutH', '#about .section-heading', t.aboutHeading, isZh);
    setText('aboutB', '#about .about-body-text', t.aboutBody, isZh);
    setText('hongBadge', '#about .hong-badge', t.hongBadge, isZh);
    setHtml('hongBody', '#about .hong-profile-box p', t.hongBody, isZh);
    setText('hongCap', '#about .photo-caption span', t.hongCaption, isZh);

    // Solutions
    setText('solK', '#solutions .section-kicker', t.solKicker, isZh);
    setText('solH', '#solutions .section-heading', t.solHeading, isZh);
    setText('solL', '#solutions .section-lead', t.solLead, isZh);

    // Teaching
    setText('teachK', '#teaching .section-kicker', t.teachKicker, isZh);
    setHtml('teachT', '#teaching .teaching-title', t.teachTitle, isZh);
    setText('teachD', '#teaching .teaching-desc', t.teachDesc, isZh);
    document.querySelectorAll('#teaching .teaching-pills span').forEach((el, i) => {
      setText(`teachP_${i}`, el, t.teachPills && t.teachPills[i], isZh);
    });
    setText('teachCta', '#teaching .teaching-actions a', t.teachCta, isZh);
    document.querySelectorAll('#teaching .mini-stage-card').forEach((card, i) => {
      const c = t.teachCards && t.teachCards[i];
      setText(`tcTag_${i}`, card.querySelector('.mini-tag'), c && c.tag, isZh);
      setText(`tcT_${i}`, card.querySelector('strong'), c && c.title, isZh);
      setText(`tcD_${i}`, card.querySelector('p'), c && c.desc, isZh);
    });

    // Projects
    setText('projK', '#projects .section-kicker', t.projKicker, isZh);
    setText('projH', '#projects .section-heading', t.projHeading, isZh);
    setText('projL', '#projects .section-lead', t.projLead, isZh);

    // Knowledge
    setText('kbK', '#knowledge .section-kicker', t.kbKicker, isZh);
    setHtml('kbH', '#knowledge .section-heading', t.kbHeading, isZh);
    setText('kbL', '#knowledge .section-lead', t.kbLead, isZh);
    document.querySelectorAll('#knowledge .knowledge-summary-pills span').forEach((el, i) => {
      setHtml(`kbP_${i}`, el, t.kbPills && t.kbPills[i], isZh);
    });
    setText('kbBtn', '#knowledge .knowledge-foot a', t.kbBtn, isZh);

    // Cooperate & form
    setText('coopK', '#cooperate .section-kicker', t.coopKicker, isZh);
    setText('coopH', '#cooperate .section-heading', t.coopHeading, isZh);
    setText('coopL', '#cooperate .section-lead', t.coopLead, isZh);
    setText('formT', '#wa-quick-box .wa-quick-head h3', t.formTitle, isZh);
    setText('formS', '#wa-quick-box .wa-quick-head p', t.formSub, isZh);
    const fName = document.querySelector('#wa-quick-form input[name="name"]');
    const fComp = document.querySelector('#wa-quick-form select[name="company"]');
    const fOther = document.querySelector('#wa-quick-form input[name="company_other"]');
    const fQ = document.querySelector('#wa-quick-form select[name="question"]');
    const fQOther = document.querySelector('#wa-quick-form input[name="question_other"]');
    const fTop = document.querySelector('#wa-quick-form input[name="topic"]');
    if (fName) {
      setText('fLbl_name', fName.closest('.field').querySelector('.field-lbl-text'), t.formLabels && t.formLabels[0], isZh);
      setAttr('fPh_name', fName, 'placeholder', t.formPlaceholders && t.formPlaceholders[0], isZh);
    }
    if (fComp) {
      setText('fLbl_comp', fComp.closest('.field').querySelector('.field-lbl-text'), t.formLabels && t.formLabels[1], isZh);
    }
    if (fOther) {
      setText('fLbl_other', fOther.closest('.field').querySelector('.field-lbl-text'), lang === 'en' ? 'Please enter your industry' : 'Sila nyatakan industri anda', isZh);
      setAttr('fPh_other', fOther, 'placeholder', t.formPlaceholders && t.formPlaceholders[1], isZh);
    }
    if (fQ) {
      setText('fLbl_q', fQ.closest('.field').querySelector('.field-lbl-text'), t.formLabels && t.formLabels[2], isZh);
    }
    if (fQOther) {
      setText('fLbl_qother', fQOther.closest('.field').querySelector('.field-lbl-text'), lang === 'en' ? 'Please describe your problem' : 'Sila nyatakan masalah anda', isZh);
      setAttr('fPh_qother', fQOther, 'placeholder', t.formPlaceholders && t.formPlaceholders[2], isZh);
    }
    if (fTop) {
      setText('fLbl_top', fTop.closest('.field').querySelector('.field-lbl-text'), t.formLabels && t.formLabels[3], isZh);
      setAttr('fPh_top', fTop, 'placeholder', t.formPlaceholders && t.formPlaceholders[3], isZh);
    }
    setText('formSubBtn', '#wa-quick-form button[type="submit"] span', t.formSubmit, isZh);
    setText('formHint', '#wa-quick-form .form-hint', t.formHint, isZh);
    setText(
      'formConsent',
      '#wa-quick-form .form-consent-note',
      lang === 'en'
        ? 'By submitting, you agree that MORE AI may save your details to contact you and send the requested resources.'
        : 'Dengan menghantar, anda bersetuju MORE AI menyimpan maklumat anda untuk menghubungi anda dan menghantar bahan yang diminta.',
      isZh
    );

    // Library subview
    setText('libBack', '#view-library .back-link', t.libBack, isZh);
    setText('libK', '#view-library .section-kicker', t.libKicker, isZh);
    setText('libT', '#view-library .page-title', t.libTitle, isZh);
    setText('libS', '#view-library .section-subtitle', t.libSub, isZh);
    setText('libL', '#view-library .page-lead', t.libLead, isZh);
    document.querySelectorAll('#library-filters .filter-btn').forEach((btn) => {
      const f = btn.dataset.filter;
      setText(`libF_${f}`, btn, t.libFilters && t.libFilters[f], isZh);
    });
    setAttr('libSearch', '#library-search', 'placeholder', t.libSearch, isZh);

    // B3: Update all wa.me direct links to current language greeting (preserving partner attribution code)
    const waNum = (window.KAIGE_DATA && window.KAIGE_DATA.config && window.KAIGE_DATA.config.whatsappNumber) || '601140535139';
    const baseGreeting =
      lang === 'en'
        ? "Hi, I'd like to know more about MORE AI."
        : lang === 'ms'
          ? 'Hi, saya nak tahu lebih lanjut tentang MORE AI.'
          : (window.KAIGE_DATA && window.KAIGE_DATA.config && window.KAIGE_DATA.config.whatsappDefaultText) || '';
    const greeting = typeof window.appendMoreAiRefCode === 'function' ? window.appendMoreAiRefCode(baseGreeting) : baseGreeting;
    const langWaHref = `https://wa.me/${waNum}?text=${encodeURIComponent(greeting)}`;
    document.querySelectorAll('a[href*="wa.me"]').forEach((a) => {
      a.setAttribute('href', langWaHref);
    });

    // B5: Translate aria-labels & image alts
    const ariaMap = [
      ['aria_brand', '.brand', 'aria-label', 'MORE AI Home', 'Laman Utama MORE AI'],
      ['aria_topnav', '.top-nav', 'aria-label', 'Main navigation', 'Navigasi utama'],
      ['aria_mnav', '.mobile-nav-drawer', 'aria-label', 'Mobile navigation', 'Navigasi mudah alih'],
      ['aria_mbtn', '#mobile-menu-btn', 'aria-label', 'Open navigation menu', 'Buka menu navigasi'],
      ['aria_music', '#float-music-btn', 'aria-label', 'Toggle background music', 'Tukar muzik latar'],
      ['aria_music_t', '#float-music-btn', 'title', 'Toggle background music', 'Tukar muzik latar'],
      ['aria_top', '#float-top-btn', 'aria-label', 'Back to top', 'Kembali ke atas'],
      ['aria_top_t', '#float-top-btn', 'title', 'Back to top', 'Kembali ke atas'],
      ['aria_fwa', '.wa-float-btn', 'aria-label', 'Chat on WhatsApp', 'Sembang di WhatsApp'],
      ['aria_shelf', '#folder-shelf', 'aria-label', 'Current section navigation', 'Navigasi bahagian semasa'],
      ['aria_skillstage', '.skill-drop-stage', 'aria-label', 'Skill Drop: 10 Industry AI Assistants', 'Koleksi Skill: 10 Pembantu AI Industri'],
      ['aria_dock', '.dock-nav', 'aria-label', 'Quick section navigation', 'Navigasi pantas bahagian'],
      ['aria_libf', '#library-filters', 'aria-label', 'Resource categories', 'Kategori sumber'],
      ['aria_mclose', '#modal-close', 'aria-label', 'Close', 'Tutup'],
      ['aria_mbar', '#m-bottom-bar', 'aria-label', 'Quick actions', 'Tindakan pantas'],
      ['alt_hong', '#about .photo-frame img', 'alt', 'Hong · MORE AI Project Planning & AI Workflows', 'Hong · Perancangan Projek & Aliran Kerja AI MORE AI'],
      ['alt_aboutlogo', '.about-brand-logo', 'alt', 'MORE AI Official Logo', 'Logo Rasmi MORE AI']
    ];
    ariaMap.forEach(([k, sel, attr, enVal, msVal]) => {
      setAttr(k, sel, attr, lang === 'en' ? enVal : msVal, isZh);
    });
    setText('sr_search', '.search-box .sr-only', lang === 'en' ? 'Search resources' : 'Cari sumber', isZh);
    // Translate data-inquire on static buttons so form topic & toast match language
    setAttr('teachInq', '#teaching .teaching-actions a', 'data-inquire', lang === 'en' ? 'Explore Training' : 'Ketahui Latihan', isZh);
    setAttr('headerEvt', '#header-event-btn', 'data-label', lang === 'en' ? 'Register' : 'Daftar', isZh);

    // Footer
    setText('ftK', '#contact .section-kicker', t.footerKicker, isZh);
    setText('ftT', '#contact .footer-cta-title', t.footerTitle, isZh);
    setText('ftD', '#contact .footer-cta-desc', t.footerDesc, isZh);
    setText('ftBtn', '#contact .footer-cta-action .btn-primary span', t.headerCta, isZh);
    setText('ftSoc', '.footer-social-label', t.footerSocialLabel, isZh);
    setText('ftBrand', '.footer-brand', t.footerBrand, isZh);
    setText('ftTop', '#back-to-top', t.backToTop, isZh);
  }

  function applyDynamicDomPatch(lang) {
    if (lang === 'zh') return;
    const dyn = UI[lang].dyn;
    document.querySelectorAll('.wf-status-pill').forEach((el) => {
      el.innerHTML = `<i aria-hidden="true"></i>${dyn.wfStatus}`;
    });
    document.querySelectorAll('.wf-canvas-title').forEach((el) => {
      if (el.textContent.includes('报名')) el.textContent = dyn.wfWaTitle;
      else if (el.textContent.includes('预约')) el.textContent = dyn.wfCalTitle;
    });
    document.querySelectorAll('.video-play-hint').forEach((el) => {
      el.textContent = dyn.playHint;
    });
    document.querySelectorAll('.video-demo-card[aria-label]').forEach((card) => {
      const cur = card.getAttribute('aria-label') || '';
      if (cur.startsWith('播放 ')) {
        card.setAttribute('aria-label', `${lang === 'en' ? 'Play' : 'Main'} ${cur.slice(3)}`);
      }
    });
    document.querySelectorAll('.video-nudge-text').forEach((el) => {
      el.textContent = dyn.videoNudge;
    });
    document.querySelectorAll('.solution-cta').forEach((btn) => {
      const m = btn.textContent.match(/(AI CS|AI PA|AI CRM)/);
      if (m) btn.textContent = dyn.solBtn(m[1]);
    });
    const proofCards = document.querySelectorAll('.proof-shot-card');
    if (proofCards[0]) {
      const b = proofCards[0].querySelector('.proof-shot-badge');
      const z = proofCards[0].querySelector('.proof-shot-zoom');
      const c = proofCards[0].querySelector('.proof-shot-cap');
      const img = proofCards[0].querySelector('img');
      if (b) b.textContent = dyn.proofAicsBadge;
      if (z) z.textContent = dyn.zoom;
      if (c) c.textContent = dyn.proofAicsCap;
      proofCards[0].dataset.proofTitle = dyn.proofAicsTitle;
      proofCards[0].dataset.proofNote = dyn.proofAicsNote;
      proofCards[0].setAttribute('aria-label', `${dyn.proofAicsTitle} — ${dyn.zoom}`);
      if (img) img.setAttribute('alt', dyn.proofAicsCap);
    }
    if (proofCards[1]) {
      const b = proofCards[1].querySelector('.proof-shot-badge');
      const z = proofCards[1].querySelector('.proof-shot-zoom');
      const c = proofCards[1].querySelector('.proof-shot-cap');
      const img = proofCards[1].querySelector('img');
      if (b) b.textContent = dyn.proofSheetsBadge;
      if (z) z.textContent = dyn.zoom;
      if (c) c.textContent = dyn.proofSheetsCap;
      proofCards[1].dataset.proofTitle = dyn.proofSheetsTitle;
      proofCards[1].dataset.proofNote = dyn.proofSheetsNote;
      proofCards[1].setAttribute('aria-label', `${dyn.proofSheetsTitle} — ${dyn.zoom}`);
      if (img) img.setAttribute('alt', dyn.proofSheetsCap);
    }
  }

  function setLang(lang) {
    if (!['zh', 'en', 'ms'].includes(lang)) lang = 'zh';
    window.__MORE_AI_LANG__ = lang;
    window.__MORE_AI_T__ = lang === 'zh' ? null : UI[lang].dyn;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}

    document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    applyData(lang);
    applyStaticDom(lang);
    if (typeof window._moreAiRerender === 'function') {
      window._moreAiRerender(lang);
    }
    applyDynamicDomPatch(lang);
    if (typeof window.applyMoreAiPartnerProfile === 'function') window.applyMoreAiPartnerProfile(lang);
  }

  window.setMoreAiLang = setLang;

  // Bind switcher clicks
  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('.lang-btn[data-lang]');
    if (!btn) return;
    const nextLang = btn.dataset.lang;
    setLang(nextLang);
    if (typeof window._moreAiTrack === 'function') {
      const label = nextLang === 'en' ? 'English' : nextLang === 'ms' ? 'Bahasa Melayu' : '中文';
      window._moreAiTrack('switch_lang', `lang:${nextLang}`, label);
    }
  });

  // Patch modal foot & article notice on language mode
  const modalBackdrop = document.getElementById('modal-backdrop');
  if (modalBackdrop && typeof MutationObserver !== 'undefined') {
    const mo = new MutationObserver(() => {
      const lang = window.__MORE_AI_LANG__;
      if (lang === 'zh' || modalBackdrop.hidden) return;
      const dyn = UI[lang].dyn;
      const foot = document.getElementById('modal-foot');
      if (foot) {
        foot.querySelectorAll('a.btn-primary').forEach((a) => {
          if (a.textContent.includes('WhatsApp')) a.textContent = dyn.modalWa;
        });
        foot.querySelectorAll('button.btn-ghost').forEach((b) => {
          if (b.textContent.trim() === '关闭') b.textContent = dyn.modalClose;
        });
      }
      const kicker = document.getElementById('modal-kicker');
      if (kicker && kicker.textContent.includes('真实项目实证')) {
        kicker.textContent = dyn.proofKicker;
      }
      const body = document.getElementById('modal-body');
      if (body && kicker && kicker.textContent.startsWith('在线阅读')) {
        kicker.textContent = kicker.textContent.replace('在线阅读', lang === 'en' ? 'Read Online' : 'Baca');
      }
    });
    mo.observe(modalBackdrop, { attributes: true, attributeFilter: ['hidden'] });
  }

  // Restore saved preference (default: zh)
  let saved = 'zh';
  try {
    saved = localStorage.getItem(STORAGE_KEY) || 'zh';
  } catch (_) {}
  if (saved !== 'zh') {
    setLang(saved);
  }
})();
