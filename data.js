window.KAIGE_DATA = {
  config: {
    whatsappNumber: '601140535139',
    whatsappDefaultText: 'Hi，我想了解 MORE AI 的实战教学。',
    whatsappUrl:
      'https://wa.me/601140535139?text=Hi%EF%BC%8C%E6%88%91%E6%83%B3%E4%BA%86%E8%A7%A3%20MORE%20AI%20%E7%9A%84%E5%AE%9E%E6%88%98%E6%95%99%E5%AD%A6%E3%80%82',
    // 如有当期活动，把正式报名链接填在下面（例如 'https://...'），页面会自动显示「活动报名」按钮
    currentEventUrl: '',
    currentEventLabel: '活动报名',
    // 如想换成自己的背景音乐，把 MP3 放进 assets/bgm.mp3 并把下面改成 './assets/bgm.mp3'；留空则播放内置原创轻音乐
    bgmUrl: '',
    // 社交平台链接（不放顶部导航，仅出现在短视频区下方与页脚；不更新的平台把 url 留空即可自动隐藏）
    socials: [
      {
        id: 'tiktok',
        name: 'TikTok',
        url: 'https://www.tiktok.com/@moreaiglobal',
        action: '到 TikTok 看更多视频',
        inVideo: true
      },
      {
        id: 'youtube',
        name: 'YouTube',
        url: 'https://youtube.com/@moreaiglobal',
        action: '到 YouTube 看完整分享',
        inVideo: true
      },
      {
        id: 'instagram',
        name: 'Instagram',
        url: 'https://www.instagram.com/moreaiglobal',
        action: '到 Instagram 看日常动态',
        inVideo: false
      },
      {
        id: 'facebook',
        name: 'Facebook',
        url: 'https://www.facebook.com/moreaiglobal',
        action: '到 Facebook 关注更新',
        inVideo: false
      }
    ],
    // 访问与点击统计配置（填入后自动汇总所有外部访客的真实数据）
    analytics: {
      // Google Analytics 4 衡量 ID（例如 'G-XXXXXXXXXX'），留空则不启用
      gaMeasurementId: 'G-NH7YE132JD',
      // Google Apps Script Web App 链接（用于把每次浏览/点击/下载写入你自己的 Google Sheets）
      webhookUrl:
        'https://script.google.com/macros/s/AKfycbxXuIj69QMdUS_n3Ttj9Lbg1Yge-Z_04nt-CZBfpPIe0Jksi9j8caL3hETtpdifleQ/exec'
    }
  },

  solutions: [
    {
      id: 'ai-cs',
      code: 'AI CS',
      title: 'AI CS｜AI 客服',
      tag: 'WhatsApp 客服',
      icon: 'chat',
      summary:
        '在 WhatsApp 回答常见问题、引导客户报名或咨询。遇到需要进一步沟通的问题，可以转给真人处理。'
    },
    {
      id: 'ai-pa',
      code: 'AI PA',
      title: 'AI PA｜AI 助理',
      tag: '日常运营',
      icon: 'assistant',
      summary:
        '协助整理资料、准备内容初稿和跟进待办，把团队经常重复做的工作整理成可以重复使用的流程。'
    },
    {
      id: 'ai-crm',
      code: 'AI CRM',
      title: 'AI CRM｜客户跟进',
      tag: '线索与进度',
      icon: 'crm',
      summary:
        '记录客户来源、报名状态和跟进进度，让团队知道谁需要回复、谁已经报名，以及下一步该跟进谁。'
    }
  ],

  projects: [
    {
      id: 'whatsapp-signup',
      tag: '自动化报名与记录',
      title: 'MORE AI 分享会｜WhatsApp 报名流程',
      summary:
        '用户从广告或邀约进入 WhatsApp，客服根据关键词发出对应的报名链接，并把客户来源和报名进度记录到 Google Sheets，方便核对与跟进。',
      visualType: 'flow-wa',
      steps: [
        { badge: '入口', title: '广告 / 活动邀约', desc: '访客点击进入 WhatsApp 对话并发送触发关键词' },
        { badge: 'AI CS', title: '自动回复与发报名链接', desc: '识别意图、解答常见疑问并推送对应场次报名页' },
        { badge: 'Google Sheets', title: '自动登记来源与进度', desc: '实时写入渠道来源、报名状态，方便团队核对跟进' }
      ]
    },
    {
      id: 'marketing-booking',
      tag: '预约与日程协同',
      title: 'AI Marketing 咨询｜预约管理',
      summary:
        '用 Google Sheets 和 Google Calendar 管理咨询预约，将预约时间、会议链接和预约状态放进同一个工作流程。',
      visualType: 'flow-cal',
      steps: [
        { badge: '预约登记', title: '收集咨询时段与需求', desc: '客户确认方便沟通的日期与基本业务问题' },
        { badge: 'Google Calendar', title: '同步日程与会议链接', desc: '自动建立日历事件并生成线上会议入口，避免撞期' },
        { badge: 'Google Sheets', title: '统一追踪预约状态', desc: '待确认、已预约、已完成一目了然，衔接后续跟进' }
      ]
    },
    {
      id: 'ai-short-video',
      tag: '内容工作流实践',
      title: 'AI 短视频｜从脚本到成片',
      summary:
        '展示 MORE AI 制作的两支短视频《从学习 AI 到创造商业价值》和《从 AI 助理到持续性收入》，呈现从选题、脚本到成片的制作过程。',
      visualType: 'videos',
      videos: [
        {
          ep: 'EP01',
          title: '《从学习 AI 到创造商业价值》',
          stages: '选题定位 → 口播脚本 → 画面生成与剪辑成片',
          localSrc: './assets/videos/ep01.mp4',
          driveId: '1ksQRzAdY-BQWEvJS1_nNGI-bhcu6JT45',
          driveUrl: 'https://drive.google.com/open?id=1ksQRzAdY-BQWEvJS1_nNGI-bhcu6JT45&usp=drive_copy'
        },
        {
          ep: 'EP02',
          title: '《从 AI 助理到持续性收入》',
          stages: '业务痛点拆解 → 脚本打磨 → 视觉合成与成片发布',
          localSrc: './assets/videos/ep02.mp4',
          driveId: '15vCNrYheyzSDxBz1B1fcvnyFAG1NMKvE',
          driveUrl: 'https://drive.google.com/open?id=15vCNrYheyzSDxBz1B1fcvnyFAG1NMKvE&usp=drive_copy'
        }
      ]
    }
  ],

  cooperateWays: [
    {
      id: 'teaching',
      num: '01',
      title: '实战分享与教学',
      summary: '想了解 AI 怎么用进生意，或亲手做出自己的第一个 AI 方案。',
      btnLabel: '了解实战教学'
    },
    {
      id: 'consulting',
      num: '02',
      title: '业务流程咨询',
      summary: '已经遇到一个具体问题，想先判断客服、跟进或日常运营的哪个环节适合用 AI。',
      btnLabel: '预约业务咨询'
    },
    {
      id: 'enterprise',
      num: '03',
      title: '企业 AI 落地',
      summary: '想为企业搭建 AI 客服、AI 助理或客户跟进流程，并从现有业务里选一个场景开始测试。',
      btnLabel: '洽谈企业项目'
    },
    {
      id: 'skill-product',
      num: '04',
      title: 'AI Skill 产品化',
      summary: '适合讲师、顾问和有专业经验的人，把自己在用的方法或 SOP 整理成可以演示、销售和交付的 AI Skill。',
      btnLabel: '了解产品化合作'
    }
  ],

  library: [
    {
      id: 'moreai-whatsapp-cs',
      title: 'WhatsApp AI 客服（AI CS）实战手册',
      kind: 'read',
      featured: true,
      action: '立即阅读',
      tag: 'AI CS · 客服',
      summary: '从整理高频 20 问、关键词触发报名链接、自然口吻设定到无缝转真人的完整落地方案。'
    },
    {
      id: 'moreai-prompt-library',
      title: 'MORE AI 商业提示词库 · 48 条',
      kind: 'read',
      featured: true,
      action: '立即阅读',
      tag: '48 条 · 一键复制',
      summary: '覆盖 WhatsApp 客服、AI 短视频脚本、方案演示与 AI Skill、Google Sheets 运营 48 条实用指令。'
    },
    {
      id: 'moreai-sell-before-learn',
      title: 'AI 卖大于用，用大于学 · 实战路径',
      kind: 'read',
      featured: true,
      action: '立即阅读',
      tag: '实战教学',
      summary: '跳过工具焦虑：挑一个真实痛点做出 3 分钟可演示方案，练会讲清楚、怎么交付与怎么卖。'
    },
    {
      id: 'moreai-ai-skill',
      title: 'AI Skill 产品化 · 讲师与顾问实操手册',
      kind: 'read',
      featured: true,
      action: '立即阅读',
      tag: 'AI Skill',
      summary: '教你把讲师、顾问和行业专家脑子里的方法论与 SOP，拆解封装成可演示、可售卖的 AI Skill。'
    },
    {
      id: 'moreai-crm-sheets',
      title: '零代码 AI CRM：WhatsApp + Google Sheets 跟进指南',
      kind: 'read',
      featured: true,
      action: '立即阅读',
      tag: 'AI CRM · 流程',
      summary: '用 Google Sheets 和 Google Calendar 统一管理客户来源、报名状态与咨询预约，团队每天 10 分钟不漏单。'
    },
    {
      id: 'moreai-video-workflow',
      title: 'AI 短视频工作流：从选题、脚本到成片',
      kind: 'read',
      featured: true,
      action: '立即阅读',
      tag: 'AI 短视频',
      summary: '拆解 MORE AI《从学习 AI 到创造商业价值》等成片背后的四步轻量化短视频制作流程。'
    },
    {
      id: 'moreai-ai-cs-sop',
      title: 'WhatsApp AI 客服常见问题与转人工话术模板',
      kind: 'word',
      action: '下载 Word',
      tag: 'AI CS · 模板',
      file: 'moreai-ai-cs-sop.docx',
      summary: '可直接套用的入口欢迎语、高频问答结构、转真人触发规则及上线前手机自检表。'
    },
    {
      id: 'moreai-ai-pa-sop',
      title: 'AI PA 业务助理：每日运营与待办流程清单',
      kind: 'word',
      action: '下载 Word',
      tag: 'AI PA · 模板',
      file: 'moreai-ai-pa-sop.docx',
      summary: '把团队每天重复的资料整理、文案初稿和会议待办拆成可复用的三段式日常流程。'
    },
    {
      id: 'moreai-crm-sheet-guide',
      title: 'AI CRM 客户跟进表设计指南（Google Sheets 字段）',
      kind: 'word',
      action: '下载 Word',
      tag: 'AI CRM · 模板',
      file: 'moreai-crm-sheet-guide.docx',
      summary: '8 个精选表头字段、状态颜色标记与每日 10 分钟跟进习惯，打开表格即刻上手。'
    },
    {
      id: 'moreai-booking-workflow',
      title: '咨询预约管理 SOP（Sheets + Calendar）',
      kind: 'word',
      action: '下载 Word',
      tag: '预约管理',
      file: 'moreai-booking-workflow.docx',
      summary: 'AI Marketing 咨询同款预约流程：把时段、会议链接与预约状态串联进同一张工作流。'
    },
    {
      id: 'moreai-sme-audit',
      title: '中小企业 AI 切入点自测表（十个高频场景）',
      kind: 'word',
      action: '下载 Word',
      tag: '企业落地',
      file: 'moreai-sme-audit.docx',
      summary: '用 10 个真实经营场景快速自测，先挑出最痛的 1–2 个环节小范围试跑验证。'
    },
    {
      id: 'moreai-12-video-prompts',
      title: 'AI 短视频脚本 · 十二段实用提示词',
      kind: 'word',
      action: '下载 Word',
      tag: 'AI 短视频',
      file: 'moreai-12-video-prompts.docx',
      summary: '覆盖选题钩子、60 秒口播、演示录屏分镜、封面大字与一鱼多吃的 12 段提示词。'
    },
    {
      id: 'moreai-skill-packaging',
      title: 'AI Skill 产品化包装与演示大纲',
      kind: 'word',
      action: '下载 Word',
      tag: 'AI Skill',
      file: 'moreai-skill-packaging.docx',
      summary: '四步封装清单 + 现场 3 分钟演示结构，帮助讲师与顾问把专业经验讲清楚、卖出去。'
    },
    {
      id: 'moreai-six-principles',
      title: '把 AI 用进生意的六条实战原则',
      kind: 'word',
      action: '下载 Word',
      tag: '商业心法',
      file: 'moreai-six-principles.docx',
      summary: '先卖后用、小步试跑、人机配合与沉淀长期资产——MORE AI 团队总结的六条落地原则。'
    },
    // ===== 新栏位：餐饮 AI（cat: 'fnb'）=====
    {
      id: 'moreai-fnb-journey',
      title: '餐饮店 AI 实战手册：从 Facebook 留言到回头客',
      kind: 'read',
      cat: 'fnb',
      action: '立即阅读',
      tag: '餐饮 AI · 客服',
      summary: '沿着客人走的路，把留言回复、WhatsApp 接待、预约提醒和会员优惠一步步交给 AI。'
    },
    {
      id: 'moreai-fnb-sop',
      title: '餐饮店 SOP 怎么交给 AI：老板的内部助理',
      kind: 'read',
      cat: 'fnb',
      action: '立即阅读',
      tag: '餐饮 AI · 助理',
      summary: '把开店、点货、排班和收店流程写成 SOP，再分清哪些交给 AI，哪些一定要人做。'
    },
    // ===== 新栏位：Skill 库（cat: 'skill'）=====
    {
      id: 'moreai-skill-pack',
      title: '6 个可以直接复制的 AI Skill',
      kind: 'read',
      cat: 'skill',
      action: '立即阅读',
      tag: 'Skill 库 · 一键复制',
      summary: '全年跟进文案、广告海报、账目整理、产品视频、商机 PPT 和餐饮难题，复制就能用。'
    },
    {
      id: 'moreai-first-skill',
      title: '没有行业专业，怎么做出第一个 AI Skill',
      kind: 'read',
      cat: 'skill',
      action: '立即阅读',
      tag: 'Skill 库 · 新手',
      summary: '从兴趣或每天重复的小事出发，用五步做出第一个 Skill，再拿它拍视频、开直播。'
    }
  ]
};
