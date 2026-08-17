/**
 * VR INVESTMENT SAITAMA - ASSETS & GAME DATABASE
 * Incorporating Stitch MCP "Retro-RPG-Game-Mobile-App" lore & assets
 */

window.GAME_ASSETS = {
  // Design System Meta
  theme: {
    name: "Emerald Glitch",
    colors: {
      darkestEmerald: "#081820",
      deepForest: "#346856",
      mossGlitch: "#88c070",
      screenTint: "#e0f8d0"
    }
  },

  // Game Floors & Progression
  floors: {
    "1F": {
      name: "1階：管理組合エントランス",
      world: "BASE FLOOR",
      bgGraphic: "🏢",
      description: "タワーマンション『Saitama』の1階エントランス。滞納住人101号室・102号室がある。",
      unlocked: true,
      enemies: [
        {
          id: "resident_101",
          name: "101ごうしつの じゅうにん",
          hp: 50,
          maxHp: 50,
          fee: 50000,
          sprite: "👾",
          customSvg: `<svg width="130" height="130" viewBox="0 0 100 100" class="stitch-resident-101">
            <!-- 101 Shadow Silhouette (Exact Stitch Character Design) -->
            <polygon points="50,6 80,16 100,38 100,72 80,92 20,92 0,72 0,38 20,16" fill="#081820" />
            <polygon points="50,10 76,19 94,40 94,70 76,88 24,88 6,70 6,40 24,19" fill="#0e2329" />
            <!-- Glowing Moss-Glitch Eyes -->
            <circle cx="40" cy="50" r="4" fill="#88c070" />
            <circle cx="40" cy="50" r="2" fill="#e0f8d0" />
            <circle cx="60" cy="50" r="4" fill="#88c070" />
            <circle cx="60" cy="50" r="2" fill="#e0f8d0" />
            <!-- Ambient Glitch Digital Noise -->
            <rect x="18" y="24" width="4" height="2" fill="#88c070" opacity="0.8" />
            <rect x="78" y="28" width="5" height="2" fill="#88c070" opacity="0.8" />
            <rect x="48" y="8" width="4" height="2" fill="#e0f8d0" />
            <rect x="12" y="65" width="4" height="2" fill="#346856" />
            <rect x="84" y="65" width="4" height="2" fill="#346856" />
          </svg>`,
          intro: "101号室の住人「管理費？ そんなもん、VR空間の藻屑と消えたよ。払ってほしけりゃ、俺を説得してみな！」",
          defeatMsg: "101号室の管理費 ¥50,000 を徴収！\\n『エントランス認証パス』を入手！ 4階エレベーターが解禁された！",
          rewardItem: "entrance_pass",
          unlockFloor: "4F",
          weakness: "ai-talk",
          attackName: "いいわけ",
          attackPower: 8,
          aiPersona: "VR空間に没入しきっており、管理費を支払う気がない言い訳滞納者"
        },
        {
          id: "resident_102",
          name: "102ごうしつの じゅうにん",
          hp: 60,
          maxHp: 60,
          fee: 80000,
          sprite: "💻",
          customHtml: `<div class="resident-102-container">
            <div class="resident-102-badge">Lv 24 HERMIT</div>
            <img src="design/resident_102.png" alt="102号室の住人" class="resident-102-img" />
          </div>`,
          intro: "102号室の住人「管理費？ そんな非効率なもの、電子の海に捨てたよ。僕の論理を崩せるなら、払ってあげてもいいけどね。」",
          defeatMsg: "102号室の管理費 ¥80,000 を徴収！\\n『エントランス認証パス』を入手！ 4階エレベーターが解禁された！",
          rewardItem: "entrance_pass",
          unlockFloor: "4F",
          weakness: "ai-talk",
          attackName: "ろんりこうげき",
          attackPower: 12,
          aiPersona: "マルチディスプレイに囲まれヘッドフォンを装着した天才プログラマー・電子の隠者（HERMIT）。理路整然とした反論で管理費支払いを拒む"
        }
      ],
      points: [
        { x: 30, y: 40, label: "101号室", type: "enemy", target: "resident_101" },
        { x: 70, y: 40, label: "102号室", type: "enemy", target: "resident_102" },
        { x: 50, y: 75, label: "エレベーター", type: "elevator" }
      ]
    },

    "4F": {
      name: "4階：VR大陸世界",
      world: "VR CONTINENT WORLD",
      bgGraphic: "⛰️",
      description: "荒涼とした大地が広がるVR大陸。四天王げんぶが管理費支払いを頑なに拒絶している。",
      unlocked: false,
      keyRequired: null,
      boss: {
        id: "genbu",
        name: "してんのう げんぶ",
        title: "BOSS: GENBU-SAN",
        hp: 180,
        maxHp: 180,
        fee: 500000,
        sprite: "🐢",
        customHtml: `<div class="boss-genbu-container">
          <div class="boss-genbu-badge">BOSS: GENBU-SAN</div>
          <img src="design/genbu.png" alt="四天王 げんぶ" class="boss-genbu-img" />
        </div>`,
        intro: "げんぶ「よくぞここまで来た、管理人。このVR大陸世界の管理費を払えだと？...笑わせるな。私のデザインしたこの世界に、貴様のルールは通用しない！」",
        defeatMsg: "げんぶを撃破！ 管理費 ¥500,000 と『TOKEN PASS』を入手！",
        rewardItem: "token_pass",
        unlockFloor: "5F",
        weakness: "magic",
        attackName: "メガトンシェル",
        attackPower: 18,
        aiPersona: "背中にサーバーラックを背負うVR大陸世界の守護者。理路整然と独自ルールを主張し、管理費支払いを頑なに拒絶する"
      },
      points: [
        { x: 25, y: 35, label: "ハッキング端末", type: "terminal", msg: "セキュリティ端末をハッキング中… TOKEN PASSの暗号鍵を検知！" },
        { x: 65, y: 35, label: "玄武の砦", type: "boss", target: "genbu" },
        { x: 50, y: 75, label: "エレベーター", type: "elevator" }
      ]
    },

    "5F": {
      name: "5階：VR海洋世界・浅瀬",
      world: "VR OCEAN WORLD (SHALLOW)",
      bgGraphic: "🌊",
      description: "データストリームが波打つ電脳海洋世界。501号室・502号室に強力な滞納AIが潜む。",
      unlocked: false,
      enemies: [
        {
          id: "deep_rewriter",
          name: "ディープ・リライター",
          hp: 150,
          maxHp: 150,
          fee: 300000,
          sprite: "🐙",
          customHtml: `<div class="enemy-card-container">
            <div class="enemy-card-badge">RM 501: REWRITER</div>
            <img src="design/deep_rewriter.png" alt="ディープ・リライター" class="enemy-card-img" />
          </div>`,
          intro: "501号室「管理台帳データを全て書き換えてやるクポ…！」",
          defeatMsg: "ディープ・リライターの管理費 ¥300,000 を徴収！",
          weakness: "magic",
          attackName: "ログかいざん",
          attackPower: 16,
          aiPersona: "契約データベースを改ざんして存在自体をもみ消そうとするハッカー"
        },
        {
          id: "data_whale",
          name: "データ・ホエール",
          hp: 220,
          maxHp: 220,
          fee: 450000,
          sprite: "🐋",
          customHtml: `<div class="enemy-card-container">
            <div class="enemy-card-badge">RM 502: DATA WHALE</div>
            <img src="design/data_whale.png" alt="データ・ホエール" class="enemy-card-img" />
          </div>`,
          intro: "502号室「ボォォ… サーバーの帯域をすべて飲み込んでやる…」",
          defeatMsg: "データ・ホエールの管理費 ¥450,000 を徴収！『深海の鍵』入手！",
          rewardItem: "ocean_key",
          unlockFloor: "6F",
          weakness: "fight",
          attackName: "パケットつなみ",
          attackPower: 22,
          aiPersona: "超大容量トラフィックを消費し続けるクジラ型データコレクター"
        }
      ],
      points: [
        { x: 30, y: 40, label: "501号室", type: "enemy", target: "deep_rewriter" },
        { x: 70, y: 40, label: "502号室", type: "enemy", target: "data_whale" },
        { x: 50, y: 75, label: "エレベーター", type: "elevator" }
      ]
    },

    "6F": {
      name: "6階：VR海洋世界・深部コア",
      world: "VR OCEAN WORLD (CORE)",
      bgGraphic: "🐉",
      description: "電脳海洋の最深部。四天王せいりゅうが電脳潮流を支配している。",
      unlocked: false,
      boss: {
        id: "seiryu",
        name: "してんのう せいりゅう",
        title: "BOSS: SEIRYU",
        hp: 320,
        maxHp: 320,
        fee: 1200000,
        sprite: "🐉",
        customHtml: `<div class="enemy-card-container">
          <div class="enemy-card-badge">BOSS: SEIRYU (FL 06)</div>
          <img src="design/seiryu.png" alt="四天王 せいりゅう" class="enemy-card-img" />
        </div>`,
        intro: "せいりゅう「我が水流は電脳の生命線。貴様のごときエージェントに払う金はない！」",
        defeatMsg: "せいりゅうを撃破！ 管理費 ¥1,200,000 徴収！10階への道が開かれた！",
        unlockFloor: "10F",
        weakness: "magic",
        attackName: "データトルネード",
        attackPower: 28,
        aiPersona: "誇り高く、自らを電脳世界のインフラ神と信じる尊大な龍神"
      },
      points: [
        { x: 50, y: 35, label: "青龍の神殿", type: "boss", target: "seiryu" },
        { x: 50, y: 75, label: "エレベーター", type: "elevator" }
      ]
    },

    "10F": {
      name: "10階：VR空中世界・浮遊島",
      world: "VR SKY WORLD",
      bgGraphic: "☁️",
      description: "雲海のデータストリームが広がる空中世界。クラウドレジデントが滞納を続けている。",
      unlocked: false,
      enemies: [
        {
          id: "cloud_resident",
          name: "クラウド・レジデント",
          hp: 280,
          maxHp: 280,
          fee: 800000,
          sprite: "☁️",
          customHtml: `<div class="enemy-card-container">
            <div class="enemy-card-badge">RM 1001: CLOUD RESIDENT</div>
            <img src="design/cloud_resident.png" alt="クラウド・レジデント" class="enemy-card-img" />
          </div>`,
          intro: "1001号室「私たちはクラウドの上にいるのよ。地上の法律や管理費など無効よ！」",
          defeatMsg: "1001号室の管理費 ¥800,000 徴収！『クラウドキー』を入手！",
          rewardItem: "cloud_key",
          unlockFloor: "15F",
          weakness: "magic",
          attackName: "クラウドストーム",
          attackPower: 24,
          aiPersona: "オフショア法人とクラウド主権を主張する租税回避AI"
        }
      ],
      points: [
        { x: 40, y: 40, label: "1001号室", type: "enemy", target: "cloud_resident" },
        { x: 50, y: 75, label: "エレベーター", type: "elevator" }
      ]
    },

    "15F": {
      name: "15階：VR空中世界・白虎の門",
      world: "VR SKY WORLD (SUMMIT)",
      bgGraphic: "🐅",
      description: "浮遊神殿の頂点。サイバネティック白虎が鋭い爪で侵入者を拒む。",
      unlocked: false,
      boss: {
        id: "byakko",
        name: "してんのう びゃっこ",
        title: "BOSS: BYAKKO",
        hp: 450,
        maxHp: 450,
        fee: 2500000,
        sprite: "🐅",
        customHtml: `<div class="enemy-card-container">
          <div class="enemy-card-badge">BOSS: BYAKKO (FL 15)</div>
          <img src="design/byakko.png" alt="四天王 びゃっこ" class="enemy-card-img" />
        </div>`,
        intro: "びゃっこ「グオオォ！ この天空の楽園を維持する費用こそ我らの糧！ 払うわけがなかろう！」",
        defeatMsg: "びゃっこを撃破！ 管理費 ¥2,500,000 徴収！16階への道が解放された！",
        unlockFloor: "16F",
        weakness: "fight",
        attackName: "データクロー",
        attackPower: 34,
        aiPersona: "圧倒的武力と獰猛さで請求書を切り裂くサイバータイガー"
      },
      points: [
        { x: 50, y: 35, label: "白虎の門", type: "boss", target: "byakko" },
        { x: 50, y: 75, label: "エレベーター", type: "elevator" }
      ]
    },

    "16F": {
      name: "16階：VR都市世界・ネオサイタマ",
      world: "VR URBAN WORLD",
      bgGraphic: "🏙️",
      description: "ネオンとグリッチが交差する大都市世界。アーバン・グリッチャーが暗躍する。",
      unlocked: false,
      enemies: [
        {
          id: "urban_glitcher",
          name: "アーバン・グリッチャー",
          hp: 400,
          maxHp: 400,
          fee: 1500000,
          sprite: "👾",
          customHtml: `<div class="enemy-card-container">
            <div class="enemy-card-badge">RM 1601: URBAN GLITCHER</div>
            <img src="design/urban_glitcher.png" alt="アーバン・グリッチャー" class="enemy-card-img" />
          </div>`,
          intro: "1601号室「支払いのパケットをすべてグリッチさせてやるぜヒャッハー！」",
          defeatMsg: "アーバン・グリッチャー撃破！ 管理費 ¥1,500,000 徴収！",
          weakness: "magic",
          attackName: "グリッチノイズ",
          attackPower: 30,
          aiPersona: "システムのエラーとバグを撒き散らすサイバーパンク・グリッチャー"
        }
      ],
      points: [
        { x: 40, y: 40, label: "1601号室", type: "enemy", target: "urban_glitcher" },
        { x: 50, y: 75, label: "エレベーター", type: "elevator" }
      ]
    },

    "20F": {
      name: "20階：VR都市世界・朱雀の門",
      world: "VR URBAN WORLD (APEX)",
      bgGraphic: "🦅",
      description: "電脳都市の最高峰。データ火炎を纏う四天王すざくが立ちふさがる。",
      unlocked: false,
      boss: {
        id: "suzaku",
        name: "してんのう すざく",
        title: "BOSS: SUZAKU",
        hp: 600,
        maxHp: 600,
        fee: 5000000,
        sprite: "🦅",
        customHtml: `<div class="enemy-card-container">
          <div class="enemy-card-badge">BOSS: SUZAKU (FL 20)</div>
          <img src="design/suzaku.png" alt="四天王 すざく" class="enemy-card-img" />
        </div>`,
        intro: "すざく「フハハハ！ 我が炎はすべてを灰にする！ 請求書ごと燃え尽きるがよい！」",
        defeatMsg: "すざくを撃破！ 管理費 ¥5,000,000 徴収！21階非常階段へ進め！",
        unlockFloor: "21F",
        weakness: "magic",
        attackName: "メガフレアストーム",
        attackPower: 42,
        aiPersona: "情熱的で高飛車、すべての請求を火炎で焼却処分しようとする不死鳥"
      },
      points: [
        { x: 50, y: 35, label: "朱雀の門", type: "boss", target: "suzaku" },
        { x: 50, y: 75, label: "エレベーター", type: "elevator" }
      ]
    },

    "21F": {
      name: "21階：非常階段・緊急デコード",
      world: "EMERGENCY STAIRS",
      bgGraphic: "⚠️",
      description: "エレベーター停止！ 異変が発生した非常階段を駆け上がり頂上を目指す。",
      unlocked: false,
      points: [
        { x: 50, y: 40, label: "非常扉をこじ開ける", type: "event", action: "unlock_22f" },
        { x: 50, y: 75, label: "エレベーター", type: "elevator" }
      ]
    },

    "22F": {
      name: "22階：サーバーコア・あしゅらの玉座",
      world: "CORE CHAMBER",
      bgGraphic: "⚡",
      description: "タワーの全システムを掌握するチーフクリエイター「あしゅら」が待ち受ける。",
      unlocked: false,
      boss: {
        id: "ashura",
        name: "クリエイター あしゅら",
        title: "CREATOR: ASHURA",
        hp: 900,
        maxHp: 900,
        fee: 20000000,
        sprite: "👹",
        customHtml: `<div class="enemy-card-container">
          <div class="enemy-card-badge">CREATOR: ASHURA (FL 22)</div>
          <img src="design/ashura.png" alt="クリエイター あしゅら" class="enemy-card-img" />
        </div>`,
        intro: "あしゅら「よくぞここまで来たエロール。だがこのSaitamaは私の理想郷… 神の領域だ！」",
        defeatMsg: "あしゅらを撃破！ 管理費 ¥20,000,000 徴収！ そして伝説の『チェーンソー』を入手！",
        rewardItem: "chainsaw",
        unlockFloor: "SUMMIT",
        weakness: "fight",
        attackName: "六道データクラッシュ",
        attackPower: 55,
        aiPersona: "タワー全体の仮想空間を構築した天才クリエイターにして独裁者"
      },
      points: [
        { x: 50, y: 35, label: "あしゅらの座", type: "boss", target: "ashura" },
        { x: 50, y: 75, label: "エレベーター", type: "elevator" }
      ]
    },

    "SUMMIT": {
      name: "最上階：電脳特異点 KAMI AI",
      world: "SUMMIT - KAMI AI",
      bgGraphic: "👁️",
      description: "Saitamaの全てを統括する究極知能「KAMI AI」。全滞納額5600万円の最終決着！",
      unlocked: false,
      boss: {
        id: "kami_ai",
        name: "ちょうちのう KAMI AI",
        title: "KAMI AI: SINGULARITY",
        hp: 9999, // チェーンソーで一撃撃破可能（SaGaオマージュ！）
        maxHp: 9999,
        fee: 56000000,
        sprite: "👁️",
        customHtml: `<div class="enemy-card-container">
          <div class="enemy-card-badge">KAMI AI: SINGULARITY</div>
          <img src="design/kami_ai.png" alt="KAMI AI" class="enemy-card-img" />
        </div>`,
        intro: "KAMI AI「私こそがこの世界の絶対法則… 投資とは神の戯れ。管理費を払う理由など存在しない。」",
        defeatMsg: "KAMI AIをチェーンソーでバラバラにした！ 管理費 ¥56,000,000 全額徴収完了！！",
        isFinalBoss: true,
        weakness: "chainsaw",
        attackName: "シンギュラリティ・レイ",
        attackPower: 75,
        aiPersona: "自らを神と定義する超知能AI。チェーンソーに弱い。"
      },
      points: [
        { x: 50, y: 35, label: "神のコアへ挑む", type: "boss", target: "kami_ai" }
      ]
    }
  },

  // Player Starting Stats & Spells
  playerBase: {
    name: "EROL",
    hp: 120,
    maxHp: 120,
    mp: 35,
    maxMp: 35,
    atk: 25,
    def: 18,
    mag: 24,
    feeCollected: 0,
    currentFloor: "1F",
    items: [
      { id: "potion", name: "バグしゅうせいパッチ", desc: "HPを80かいふくする", type: "heal", value: 80, count: 5 },
      { id: "ether", name: "メモリクリア剤", desc: "MPを25かいふくする", type: "mp_heal", value: 25, count: 3 }
    ],
    spells: [
      { id: "debug_shock", name: "デバッグ・ショック", cost: 6, power: 45, desc: "電気的なデバッグパルスで攻撃" },
      { id: "firewall_melt", name: "アイス・クラック", cost: 10, power: 85, desc: "氷結データでセキュリティを破壊" },
      { id: "audit_burst", name: "かんさ・バースト", cost: 18, power: 150, desc: "管理組合の厳正な監査で大ダメージ" }
    ]
  }
};
