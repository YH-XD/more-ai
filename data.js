window.KAIGE_DATA = {
  config: {
    whatsappNumber: '601140535139',
    whatsappDefaultText: 'Hi，我想了解 MORE AI 可以怎样帮我的生意。',
    whatsappUrl:
      'https://wa.me/601140535139?text=Hi%EF%BC%8C%E6%88%91%E6%83%B3%E4%BA%86%E8%A7%A3%20MORE%20AI%20%E5%8F%AF%E4%BB%A5%E6%80%8E%E6%A0%B7%E5%B8%AE%E6%88%91%E7%9A%84%E7%94%9F%E6%84%8F%E3%80%82',
    // 如有当期活动，把正式报名链接填在下面（例如 'https://...'），页面会自动显示「活动报名」按钮
    currentEventUrl: '',
    currentEventLabel: '活动报名',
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
  ],

  // 10 个行业 AI 助理（首屏 Skill 大放送 & 表单行业下拉共用同一份数据源）
  skills: [
    {
      id: 'hardware',
      industry: '五金批发',
      title: '库存助理',
      resultImg: './assets/skill-results/01-hardware.webp',
      desc: '扣掉已经留货的数量，算出真正能卖多少。',
      input: '库存表、未出货订单',
      output: '可售数量和缺货清单',
      flow: [
        { step: '01', name: '上传表格', detail: '丢入库存表和未出货订单' },
        { step: '02', name: 'AI 扣除留货', detail: '按 SKU 扣掉已锁单数量，标出低于安全线的品项' },
        { step: '03', name: '输出清单', detail: '生成「可售数量和缺货清单」，直接拿去报价或补货' }
      ]
    },
    {
      id: 'food',
      industry: '食品批发',
      title: '接单助理',
      resultImg: './assets/skill-results/02-food.webp',
      desc: '把客户发来的 WhatsApp 订单整理成销售单草稿，标出缺规格或单位不清的品项。',
      input: '客户消息、SKU 表',
      output: 'Sales Order 草稿',
      flow: [
        { step: '01', name: '收到订单', detail: '粘贴客户 WhatsApp 消息，配对现有 SKU 表' },
        { step: '02', name: 'AI 识别查漏', detail: '自动匹配货号与数量，高亮缺规格或单位不清的品项' },
        { step: '03', name: '生成草稿', detail: '输出「Sales Order 草稿」与待确认问题，核对即可下单' }
      ]
    },
    {
      id: 'retail',
      industry: '连锁零售',
      title: '补货助理',
      resultImg: './assets/skill-results/03-retail.webp',
      desc: '看各店销量、现有库存和在途货，提出哪间店该调货、哪些品项该补。',
      input: '门市销量、库存、在途 PO',
      output: '调货与补货建议',
      flow: [
        { step: '01', name: '汇总数据', detail: '丢入各门市销量、现有库存与在途 PO' },
        { step: '02', name: 'AI 测算缺口', detail: '对比各店消化速度，先算内部调货，再算需补货量' },
        { step: '03', name: '给出建议', detail: '生成「调货与补货建议」，哪间店该调该补一目了然' }
      ]
    },
    {
      id: 'fnb',
      industry: '餐饮中央厨房',
      title: '采购助理',
      resultImg: './assets/skill-results/04-fnb.webp',
      desc: '按门市需求汇总食材数量，核对供应商价目和到货日，再准备采购单。',
      input: '门市订货表、供应商价目',
      output: 'PO 草稿',
      flow: [
        { step: '01', name: '汇总订货', detail: '收集各门市订货表，对照供应商价目与到货日' },
        { step: '02', name: 'AI 合并拆分', detail: '合并相同食材总量，按供应商和起订规则分组' },
        { step: '03', name: '准备采购单', detail: '生成「PO 草稿」，确认后直接发给对应供应商' }
      ]
    },
    {
      id: 'building',
      industry: '建材贸易',
      title: '询价助理',
      resultImg: './assets/skill-results/05-building.webp',
      desc: '对齐不同供应商的包装单位、起订量和交期，让采购看清差别。',
      input: '供应商报价、历史采购记录',
      output: '比价表',
      flow: [
        { step: '01', name: '收集报价', detail: '丢入多家供应商报价单与历史采购记录' },
        { step: '02', name: 'AI 统一口径', detail: '换算包装单位，对齐起订量与交期差异' },
        { step: '03', name: '输出比价表', detail: '生成清晰「比价表」，一眼看清真实单价与差别' }
      ]
    },
    {
      id: 'furniture',
      industry: '家具制造',
      title: '备料助理',
      resultImg: './assets/skill-results/06-furniture.webp',
      desc: '按确认订单和物料清单检查哪款料不够，哪些生产批次可能受影响。',
      input: '订单、BOM、库存表',
      output: '缺料清单',
      flow: [
        { step: '01', name: '载入单据', detail: '丢入已确认订单、物料清单（BOM）与库存表' },
        { step: '02', name: 'AI 展开核料', detail: '拆算每批订单所需材料，标出不够的料与受影响批次' },
        { step: '03', name: '列出缺料', detail: '生成「缺料清单」，提前预警采购与排产' }
      ]
    },
    {
      id: 'renovation',
      industry: '装修工程',
      title: '变更助理',
      resultImg: './assets/skill-results/07-renovation.webp',
      desc: '找出这版图纸改了哪些尺寸和数量，整理给项目负责人复核。',
      input: '前后版本、报价单',
      output: '变更项目清单',
      flow: [
        { step: '01', name: '放入图纸', detail: '上传前后版本图纸或清单与原报价单' },
        { step: '02', name: 'AI 逐项比对', detail: '找出改动过的尺寸、数量与增减项' },
        { step: '03', name: '整理复核', detail: '输出「变更项目清单」，直接交给项目负责人确认' }
      ]
    },
    {
      id: 'logistics',
      industry: '仓储物流',
      title: '出货助理',
      resultImg: './assets/skill-results/08-logistics.webp',
      desc: '比对订单、出库记录和签收单，找出哪些品项少送或还没签收。',
      input: '订单、DO、签收单',
      output: '未交齐与异常清单',
      flow: [
        { step: '01', name: '导入三单', detail: '丢入订单、出库记录（DO）与客户签收单' },
        { step: '02', name: 'AI 三单核对', detail: '逐笔比对下单量、发出量与实收量，标出少送或未签收' },
        { step: '03', name: '标出异常', detail: '生成「未交齐与异常清单」，方便团队立刻跟进补发' }
      ]
    },
    {
      id: 'autoparts',
      industry: '汽车零件贸易',
      title: '查件助理',
      resultImg: './assets/skill-results/09-autoparts.webp',
      desc: '根据车型、年份和零件号查目录，列出候选件与还要确认的规格。',
      input: '产品目录、适配资料',
      output: '候选件和核对项',
      flow: [
        { step: '01', name: '输入车型', detail: '输入车型、年份与零件号，读取产品目录与适配资料' },
        { step: '02', name: 'AI 检索筛选', detail: '筛选匹配型号，标出容易买错的年份与规格差异' },
        { step: '03', name: '输出候选', detail: '列出「候选件和核对项」，帮销售快速确认不出错' }
      ]
    },
    {
      id: 'equipment',
      industry: '设备经销',
      title: '收款助理',
      resultImg: './assets/skill-results/10-equipment.webp',
      desc: '把入账记录和发票先配对，列出逾期、少付或暂时配不到的款项。',
      input: 'Invoice、银行入账、账龄表',
      output: '应收跟进清单',
      flow: [
        { step: '01', name: '放入账目', detail: '丢入 Invoice、银行入账记录与账龄表' },
        { step: '02', name: 'AI 自动对账', detail: '先配对金额与单号，揪出逾期、少付或未匹配款项' },
        { step: '03', name: '产出跟进表', detail: '生成「应收跟进清单」，直接安排财务或销售跟进' }
      ]
    }
  ]
};
