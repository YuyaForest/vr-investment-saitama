/**
 * VR INVESTMENT SAITAMA - GAME ENGINE
 * Core State Machine, Turn-Based Battle, Floor Navigator, Controls & Gemini AI Negotiation
 */

class VRGameEngine {
  constructor() {
    this.state = 'TITLE'; // TITLE, DIALOG, EXPLORATION, BATTLE, ELEVATOR, MENU, ENDING
    this.player = JSON.parse(JSON.stringify(GAME_ASSETS.playerBase));
    this.floors = JSON.parse(JSON.stringify(GAME_ASSETS.floors));
    
    this.currentEnemy = null;
    this.battleTurn = 'player';
    this.battleCommandIndex = 0;
    this.battleSubMenuIndex = 0;
    this.inSubMenu = false;
    this.subMenuType = null; // 'magic' | 'item'

    this.playerPos = { x: 50, y: 70 };
    this.interactiveIndex = 0;

    this.dialogQueue = [];
    this.currentDialog = null;

    this.elevatorIndex = 0;
    this.menuTab = 'STATUS';

    this.initDOM();
    this.initEvents();
    this.render();
  }

  initDOM() {
    // Views
    this.views = {
      title: document.getElementById('viewTitle'),
      dialog: document.getElementById('viewDialog'),
      exploration: document.getElementById('viewExploration'),
      battle: document.getElementById('viewBattle'),
      elevator: document.getElementById('viewElevator'),
      menu: document.getElementById('viewMenu'),
      ending: document.getElementById('viewEnding')
    };

    // HUD
    this.hudFloor = document.getElementById('hudFloor');
    this.hudHp = document.getElementById('hudHp');
    this.hudFee = document.getElementById('hudFee');
    this.floorTitleBadge = document.getElementById('floorTitleBadge');
    this.roomCanvas = document.getElementById('roomCanvas');
    this.roomGraphic = document.getElementById('roomGraphic');
    this.playerSprite = document.getElementById('playerSprite');
    this.interactivePoints = document.getElementById('interactivePoints');
    this.exploreMsg = document.getElementById('exploreMsg');

    // Battle DOM
    this.battleEnemyName = document.getElementById('battleEnemyName');
    this.enemyHpFill = document.getElementById('enemyHpFill');
    this.enemySprite = document.getElementById('enemySprite');
    this.battlePlayerHp = document.getElementById('battlePlayerHp');
    this.battlePlayerMp = document.getElementById('battlePlayerMp');
    this.battleLogText = document.getElementById('battleLogText');
    this.battleCmdButtons = document.querySelectorAll('.cmd-btn');
    this.battleSubMenu = document.getElementById('battleSubMenu');
    this.subMenuList = document.getElementById('subMenuList');
    this.subMenuTitle = document.getElementById('subMenuTitle');

    // Dialog DOM
    this.dialogHeader = document.getElementById('dialogHeader');
    this.dialogPortrait = document.getElementById('dialogPortrait');
    this.dialogContent = document.getElementById('dialogContent');

    // Elevator DOM
    this.elevCurrentFl = document.getElementById('elevCurrentFl');
    this.elevFloorList = document.getElementById('elevFloorList');

    // Menu DOM
    this.menuBody = document.getElementById('menuBody');

    // Buttons
    this.btnAudioToggle = document.getElementById('btnAudioToggle');
  }

  initEvents() {
    // Keyboard inputs
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));

    // D-Pad and GameBoy Buttons Touch / Click
    const bindBtn = (id, keyName) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      
      const press = (ev) => {
        ev.preventDefault();
        btn.classList.add('pressed');
        this.handleInput(keyName);
      };
      const release = (ev) => {
        ev.preventDefault();
        btn.classList.remove('pressed');
      };

      btn.addEventListener('mousedown', press);
      btn.addEventListener('mouseup', release);
      btn.addEventListener('touchstart', press, { passive: false });
      btn.addEventListener('touchend', release, { passive: false });
    };

    bindBtn('btnUp', 'UP');
    bindBtn('btnDown', 'DOWN');
    bindBtn('btnLeft', 'LEFT');
    bindBtn('btnRight', 'RIGHT');
    bindBtn('btnA', 'A');
    bindBtn('btnB', 'B');
    bindBtn('btnSelect', 'SELECT');
    bindBtn('btnStart', 'START');

    // Restart button in ending
    const restartBtn = document.getElementById('endingRestartBtn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => this.resetGame());
    }

    // Audio toggle
    if (this.btnAudioToggle) {
      this.btnAudioToggle.addEventListener('click', () => {
        const isEnabled = window.retroAudio.toggleAudio();
        this.btnAudioToggle.textContent = isEnabled ? "🔊 BGM/SE: ON" : "🔇 BGM/SE: OFF";
        if (isEnabled && this.state === 'TITLE') {
          window.retroAudio.playBgm('title');
        }
      });
    }
  }

  handleKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    switch (e.code) {
      case 'ArrowUp':
      case 'KeyW':
        this.handleInput('UP');
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.handleInput('DOWN');
        break;
      case 'ArrowLeft':
      case 'KeyA':
        this.handleInput('LEFT');
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.handleInput('RIGHT');
        break;
      case 'KeyZ':
      case 'Space':
        this.handleInput('A');
        break;
      case 'KeyX':
      case 'Escape':
        this.handleInput('B');
        break;
      case 'Enter':
        this.handleInput('START');
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.handleInput('SELECT');
        break;
    }
  }

  handleInput(key) {
    // Audio init on first input
    window.retroAudio.init();

    switch (this.state) {
      case 'TITLE':
        if (key === 'START' || key === 'A') {
          window.retroAudio.playConfirm();
          this.startStoryPrologue();
        }
        break;

      case 'DIALOG':
        if (key === 'A') {
          window.retroAudio.playConfirm();
          this.advanceDialog();
        } else if (key === 'B') {
          window.retroAudio.playCancel();
          this.skipDialog();
        }
        break;

      case 'EXPLORATION':
        this.handleExplorationInput(key);
        break;

      case 'BATTLE':
        this.handleBattleInput(key);
        break;

      case 'ELEVATOR':
        this.handleElevatorInput(key);
        break;

      case 'MENU':
        this.handleMenuInput(key);
        break;

      case 'ENDING':
        if (key === 'A' || key === 'START') {
          this.resetGame();
        }
        break;
    }
  }

  // --- VIEW SWITCHER ---
  switchState(newState) {
    this.state = newState;
    Object.keys(this.views).forEach(k => {
      this.views[k].classList.remove('active');
    });

    const targetKey = newState.toLowerCase();
    if (this.views[targetKey]) {
      this.views[targetKey].classList.add('active');
    }

    // Handle BGM changes
    if (newState === 'TITLE') {
      window.retroAudio.playBgm('title');
    } else if (newState === 'EXPLORATION') {
      window.retroAudio.playBgm('explore');
    } else if (newState === 'BATTLE') {
      if (this.currentEnemy && (this.currentEnemy.boss || this.currentEnemy.isFinalBoss)) {
        window.retroAudio.playBgm('boss');
      } else {
        window.retroAudio.playBgm('battle');
      }
    } else if (newState === 'ENDING') {
      window.retroAudio.playFanfare();
    }
  }

  // --- STORY PROLOGUE ---
  startStoryPrologue() {
    this.dialogQueue = [
      {
        header: "EROL TERMINAL: LOGIN",
        portrait: "💻",
        text: "【管理組合緊急通信】\n電脳タワーマンション『Saitama』の管理費未払いが総額8800万円を突破しました。"
      },
      {
        header: "MISSION BRIEFING",
        portrait: "🏢",
        text: "各フロアを占拠する滞納住人と電脳四天王（げんぶ・せいりゅう・びゃっこ・すざく）、そして最上階のKAMI AIから全額徴収してください。"
      },
      {
        header: "SPECIAL DIRECTIVE",
        portrait: "🛡️",
        text: "エージェント EROL 出撃！\n『Saitama』の電脳フロアへダイブします！"
      }
    ];
    this.advanceDialog();
  }

  advanceDialog() {
    if (this.dialogQueue.length > 0) {
      this.currentDialog = this.dialogQueue.shift();
      this.dialogHeader.textContent = this.currentDialog.header;
      this.dialogPortrait.textContent = this.currentDialog.portrait;
      this.dialogContent.innerHTML = this.currentDialog.text.replace(/\n/g, '<br>');
      this.switchState('DIALOG');
    } else {
      this.switchState('EXPLORATION');
      this.renderExploration();
    }
  }

  skipDialog() {
    this.dialogQueue = [];
    this.switchState('EXPLORATION');
    this.renderExploration();
  }

  // --- EXPLORATION SYSTEM ---
  renderExploration() {
    const floor = this.floors[this.player.currentFloor];
    this.hudFloor.textContent = this.player.currentFloor;
    this.hudHp.textContent = `${this.player.hp}/${this.player.maxHp}`;
    this.hudFee.textContent = `¥${this.player.feeCollected.toLocaleString()}`;
    this.floorTitleBadge.textContent = floor.name;
    this.roomGraphic.textContent = floor.bgGraphic;

    // Render interactive objects
    this.interactivePoints.innerHTML = '';
    floor.points.forEach((pt, idx) => {
      const el = document.createElement('div');
      el.className = `inter-point ${idx === this.interactiveIndex ? 'active' : ''}`;
      el.style.left = `${pt.x}%`;
      el.style.top = `${pt.y}%`;
      el.textContent = pt.type === 'enemy' || pt.type === 'boss' ? '⚠️' : (pt.type === 'elevator' ? '🛗' : '🔍');
      this.interactivePoints.appendChild(el);
    });

    // Update player position
    this.updatePlayerSprite();
    this.exploreMsg.textContent = `${floor.description} [${floor.points[this.interactiveIndex]?.label || '調べる'}]`;
  }

  updatePlayerSprite() {
    this.playerSprite.style.left = `calc(${this.playerPos.x}% - 12px)`;
    this.playerSprite.style.top = `calc(${this.playerPos.y}% - 12px)`;
  }

  handleExplorationInput(key) {
    const floor = this.floors[this.player.currentFloor];
    const points = floor.points;

    if (key === 'LEFT') {
      this.interactiveIndex = (this.interactiveIndex - 1 + points.length) % points.length;
      window.retroAudio.playCursor();
      this.moveTowardsTarget(points[this.interactiveIndex]);
    } else if (key === 'RIGHT') {
      this.interactiveIndex = (this.interactiveIndex + 1) % points.length;
      window.retroAudio.playCursor();
      this.moveTowardsTarget(points[this.interactiveIndex]);
    } else if (key === 'UP' || key === 'DOWN') {
      this.interactiveIndex = (this.interactiveIndex + 1) % points.length;
      window.retroAudio.playCursor();
      this.moveTowardsTarget(points[this.interactiveIndex]);
    } else if (key === 'A') {
      const targetPoint = points[this.interactiveIndex];
      this.interactWithPoint(targetPoint);
    } else if (key === 'START' || key === 'SELECT') {
      window.retroAudio.playConfirm();
      this.openMenu();
    }
  }

  moveTowardsTarget(point) {
    if (!point) return;
    this.playerPos.x = point.x;
    this.playerPos.y = point.y + 15;
    this.updatePlayerSprite();
    const floor = this.floors[this.player.currentFloor];
    this.exploreMsg.textContent = `▶ ${point.label} の前。Aボタンでアクセス。`;
  }

  interactWithPoint(point) {
    if (!point) return;
    window.retroAudio.playConfirm();

    if (point.type === 'elevator') {
      this.openElevator();
    } else if (point.type === 'enemy' || point.type === 'boss') {
      const floor = this.floors[this.player.currentFloor];
      let enemy = null;
      if (point.type === 'boss') {
        enemy = floor.boss;
      } else {
        enemy = floor.enemies.find(e => e.id === point.target);
      }
      if (enemy) {
        if (this.player.defeatedEnemies && this.player.defeatedEnemies.includes(enemy.id)) {
          this.exploreMsg.textContent = `【済】${enemy.name} の管理費は徴収済みです。エレベーターで上の階へ！`;
          return;
        }
        this.startBattle(enemy);
      }
    } else if (point.type === 'terminal') {
      this.exploreMsg.textContent = point.msg || "ハッキング完了！ 通行コードを入手した。";
    } else if (point.type === 'event' && point.action === 'unlock_22f') {
      this.floors['22F'].unlocked = true;
      this.exploreMsg.textContent = "非常扉の緊急デコードに成功！ 22階コアへの階段が開かれた！";
      window.retroAudio.playCash();
      setTimeout(() => {
        this.player.currentFloor = '22F';
        this.renderExploration();
      }, 1000);
    }
  }

  // --- ELEVATOR SYSTEM ---
  openElevator() {
    this.switchState('ELEVATOR');
    this.elevCurrentFl.textContent = this.player.currentFloor;
    this.renderElevatorList();
  }

  renderElevatorList() {
    this.elevFloorList.innerHTML = '';
    const floorKeys = Object.keys(this.floors);
    
    floorKeys.forEach((key, idx) => {
      const fl = this.floors[key];
      const item = document.createElement('div');
      item.className = `elev-floor-item ${idx === this.elevatorIndex ? 'active' : ''} ${!fl.unlocked ? 'locked' : ''}`;
      item.textContent = `${key}: ${fl.name} ${!fl.unlocked ? '🔒' : '✅'}`;
      this.elevFloorList.appendChild(item);
    });
  }

  handleElevatorInput(key) {
    const floorKeys = Object.keys(this.floors);
    if (key === 'UP') {
      this.elevatorIndex = (this.elevatorIndex - 1 + floorKeys.length) % floorKeys.length;
      window.retroAudio.playCursor();
      this.renderElevatorList();
    } else if (key === 'DOWN') {
      this.elevatorIndex = (this.elevatorIndex + 1) % floorKeys.length;
      window.retroAudio.playCursor();
      this.renderElevatorList();
    } else if (key === 'A') {
      const selectedKey = floorKeys[this.elevatorIndex];
      const fl = this.floors[selectedKey];
      if (fl.unlocked) {
        window.retroAudio.playConfirm();
        this.player.currentFloor = selectedKey;
        this.interactiveIndex = 0;
        this.playerPos = { x: 50, y: 70 };
        this.switchState('EXPLORATION');
        this.renderExploration();
      } else {
        window.retroAudio.playCancel();
        document.getElementById('elevStatus').textContent = "⚠️ ロックされています！ 先に下層を制覇してください。";
      }
    } else if (key === 'B') {
      window.retroAudio.playCancel();
      this.switchState('EXPLORATION');
      this.renderExploration();
    }
  }

  // --- BATTLE SYSTEM ---
  startBattle(enemy) {
    this.currentEnemy = JSON.parse(JSON.stringify(enemy));
    this.battleTurn = 'player';
    this.battleCommandIndex = 0;
    this.inSubMenu = false;

    this.battleEnemyName.textContent = this.currentEnemy.name.toUpperCase();
    if (this.currentEnemy.customHtml || this.currentEnemy.customSvg) {
      this.enemySprite.innerHTML = this.currentEnemy.customHtml || this.currentEnemy.customSvg;
    } else {
      this.enemySprite.textContent = this.currentEnemy.sprite;
    }
    this.updateBattleUI();
    this.battleLogText.innerHTML = `${this.currentEnemy.intro}`;

    this.switchState('BATTLE');
  }

  updateBattleUI() {
    const fillPct = Math.max(0, (this.currentEnemy.hp / this.currentEnemy.maxHp) * 100);
    this.enemyHpFill.style.width = `${fillPct}%`;
    this.battlePlayerHp.textContent = this.player.hp;
    this.battlePlayerMp.textContent = this.player.mp;

    this.battleCmdButtons.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === this.battleCommandIndex);
    });
  }

  handleBattleInput(key) {
    if (this.battleTurn !== 'player') return;

    if (this.inSubMenu) {
      this.handleSubMenuInput(key);
      return;
    }

    if (key === 'UP' || key === 'DOWN') {
      this.battleCommandIndex = (this.battleCommandIndex + (key === 'UP' ? -2 : 2) + 4) % 4;
      window.retroAudio.playCursor();
      this.updateBattleUI();
    } else if (key === 'LEFT' || key === 'RIGHT') {
      this.battleCommandIndex = (this.battleCommandIndex + (key === 'LEFT' ? -1 : 1) + 4) % 4;
      window.retroAudio.playCursor();
      this.updateBattleUI();
    } else if (key === 'A') {
      window.retroAudio.playConfirm();
      const cmd = this.battleCmdButtons[this.battleCommandIndex].dataset.cmd;
      this.executePlayerCommand(cmd);
    }
  }

  executePlayerCommand(cmd) {
    if (cmd === 'fight') {
      const dmg = Math.floor(this.player.atk * (0.9 + Math.random() * 0.3));
      this.applyDamageToEnemy(dmg, `エロールの こうげき！<br>${this.currentEnemy.name}に ${dmg} のダメージ！`);
    } else if (cmd === 'magic') {
      this.openSubMenu('magic');
    } else if (cmd === 'item') {
      this.openSubMenu('item');
    } else if (cmd === 'ai-talk') {
      this.executeAiNegotiation();
    }
  }

  openSubMenu(type) {
    this.inSubMenu = true;
    this.subMenuType = type;
    this.battleSubMenuIndex = 0;
    this.battleSubMenu.classList.remove('hidden');

    if (type === 'magic') {
      this.subMenuTitle.textContent = "▶ まほうを えらべ";
      this.renderSubMenuList(this.player.spells.map(s => `${s.name} (MP:${s.cost})`));
    } else if (type === 'item') {
      this.subMenuTitle.textContent = "▶ アイテムを えらべ";
      this.renderSubMenuList(this.player.items.map(i => `${i.name} ×${i.count || 1}`));
    }
  }

  renderSubMenuList(list) {
    this.subMenuList.innerHTML = '';
    list.forEach((itemText, idx) => {
      const el = document.createElement('div');
      el.className = `sub-menu-item ${idx === this.battleSubMenuIndex ? 'active' : ''}`;
      el.textContent = itemText;
      this.subMenuList.appendChild(el);
    });
  }

  handleSubMenuInput(key) {
    const listCount = this.subMenuType === 'magic' ? this.player.spells.length : this.player.items.length;

    if (key === 'UP') {
      this.battleSubMenuIndex = (this.battleSubMenuIndex - 1 + listCount) % listCount;
      window.retroAudio.playCursor();
      this.openSubMenu(this.subMenuType);
    } else if (key === 'DOWN') {
      this.battleSubMenuIndex = (this.battleSubMenuIndex + 1) % listCount;
      window.retroAudio.playCursor();
      this.openSubMenu(this.subMenuType);
    } else if (key === 'B') {
      window.retroAudio.playCancel();
      this.closeSubMenu();
    } else if (key === 'A') {
      window.retroAudio.playConfirm();
      if (this.subMenuType === 'magic') {
        const spell = this.player.spells[this.battleSubMenuIndex];
        if (this.player.mp >= spell.cost) {
          this.player.mp -= spell.cost;
          this.closeSubMenu();
          window.retroAudio.playMagic();
          const dmg = Math.floor(spell.power * (0.9 + Math.random() * 0.3));
          this.applyDamageToEnemy(dmg, `エロールの ${spell.name}！<br>${this.currentEnemy.name}に ${dmg} の大ダメージ！`);
        } else {
          this.battleLogText.textContent = "MPが たりない！";
        }
      } else if (this.subMenuType === 'item') {
        const item = this.player.items[this.battleSubMenuIndex];
        this.useItem(item);
      }
    }
  }

  closeSubMenu() {
    this.inSubMenu = false;
    this.battleSubMenu.classList.add('hidden');
    this.updateBattleUI();
  }

  useItem(item) {
    this.closeSubMenu();
    if (!item) return;

    if (item.id === 'chainsaw') {
      // THE FAMOUS SAGA CHAINSAW EASTER EGG!
      window.retroAudio.playChainsaw();
      this.battleLogText.innerHTML = `エロールは 伝説のチェーンソーを振り回した！！<br>ギュルルルルルルルッ！！`;
      setTimeout(() => {
        const instantKillDmg = 99999;
        this.applyDamageToEnemy(instantKillDmg, `${this.currentEnemy.name}は バラバラになった！！`);
      }, 1000);
      return;
    }

    if (item.type === 'heal') {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + item.value);
      this.battleLogText.innerHTML = `${item.name} を使用！ HPが ${item.value} かいふくした！`;
    } else if (item.type === 'mp_heal') {
      this.player.mp = Math.min(this.player.maxMp, this.player.mp + item.value);
      this.battleLogText.innerHTML = `${item.name} を使用！ MPが ${item.value} かいふくした！`;
    }
    this.updateBattleUI();
    setTimeout(() => this.enemyTurn(), 1200);
  }

  // --- GEMINI FLASH 3.7 AI NEGOTIATION ---
  executeAiNegotiation() {
    const aiExcuses = [
      `「管理規約第4条第2項の電脳条項に不備がある！ 弁護士AIを通せ！」`,
      `「いまVR不動産トークンが暴落してるんだ！ 損益分岐点まで待て！」`,
      `「私はこのフロアのインフラを保守してる！ 実質相殺でゼロだ！」`,
      `「電脳神KAMI AIの託宣により、当フロアは免税特区に指定された！」`
    ];
    const randomExcuse = aiExcuses[Math.floor(Math.random() * aiExcuses.length)];

    this.battleLogText.innerHTML = `🤖 Gemini Flash 3.7 こうしょうモード起動！<br>EROL「管理費 ¥${this.currentEnemy.fee.toLocaleString()} の支払いを要求します！」<br><br>${this.currentEnemy.name}${randomExcuse}`;
    
    // AI negotiation psychological damage
    setTimeout(() => {
      const mentalDmg = 60 + Math.floor(Math.random() * 40);
      this.applyDamageToEnemy(mentalDmg, `法務論破！ ${this.currentEnemy.name}の言い訳を粉砕！ ${mentalDmg} の精神ダメージ！`);
    }, 1800);
  }

  applyDamageToEnemy(dmg, logMsg) {
    window.retroAudio.playHit();
    this.enemySprite.classList.add('damaged');
    setTimeout(() => this.enemySprite.classList.remove('damaged'), 300);

    this.currentEnemy.hp -= dmg;
    this.updateBattleUI();
    this.battleLogText.innerHTML = logMsg;

    if (this.currentEnemy.hp <= 0) {
      setTimeout(() => this.victoryBattle(), 1000);
    } else {
      setTimeout(() => this.enemyTurn(), 1400);
    }
  }

  enemyTurn() {
    this.battleTurn = 'enemy';
    const dmg = Math.max(1, this.currentEnemy.attackPower - Math.floor(this.player.def * 0.3));
    window.retroAudio.playHit();

    this.player.hp = Math.max(0, this.player.hp - dmg);
    this.updateBattleUI();
    this.battleLogText.innerHTML = `${this.currentEnemy.name}の ${this.currentEnemy.attackName}！<br>エロールは ${dmg} のダメージをうけた！`;

    if (this.player.hp <= 0) {
      setTimeout(() => {
        this.battleLogText.innerHTML = `エロールは たおれた…<br>滞納金回収任務は 失敗した…`;
        setTimeout(() => this.resetGame(), 2500);
      }, 1000);
    } else {
      setTimeout(() => {
        this.battleTurn = 'player';
        this.battleLogText.innerHTML = `コマンドを えらべ！`;
      }, 1200);
    }
  }

  victoryBattle() {
    window.retroAudio.playFanfare();
    window.retroAudio.playCash();
    this.player.feeCollected += this.currentEnemy.fee;

    // Track defeated enemies
    if (!this.player.defeatedEnemies) {
      this.player.defeatedEnemies = [];
    }
    if (!this.player.defeatedEnemies.includes(this.currentEnemy.id)) {
      this.player.defeatedEnemies.push(this.currentEnemy.id);
    }
    
    // Reward items
    if (this.currentEnemy.rewardItem === 'entrance_pass') {
      this.player.items.push({ id: "entrance_pass", name: "エントランス認証パス (4F)", desc: "1階の滞納徴収完了証明。4階エレベーターを解禁", type: "key" });
    } else if (this.currentEnemy.rewardItem === 'token_pass') {
      this.player.items.push({ id: "token_pass", name: "TOKEN PASS (4F)", desc: "4階のハッキング認証パス", type: "key" });
    } else if (this.currentEnemy.rewardItem === 'ocean_key') {
      this.player.items.push({ id: "ocean_key", name: "深海の鍵 (6F)", desc: "青龍の神殿を開く鍵", type: "key" });
    } else if (this.currentEnemy.rewardItem === 'cloud_key') {
      this.player.items.push({ id: "cloud_key", name: "クラウドキー (15F)", desc: "天空の門を開くキー", type: "key" });
    } else if (this.currentEnemy.rewardItem === 'chainsaw') {
      this.player.items.push({ id: "chainsaw", name: "伝説のチェーンソー", desc: "電脳神を一撃でバラバラにする禁断の兵器", type: "weapon" });
    }

    if (this.currentEnemy.unlockFloor && this.floors[this.currentEnemy.unlockFloor]) {
      this.floors[this.currentEnemy.unlockFloor].unlocked = true;
    }

    this.battleLogText.innerHTML = `【徴収完了】<br>${this.currentEnemy.defeatMsg.replace(/\n/g, '<br>')}`;

    setTimeout(() => {
      if (this.currentEnemy.isFinalBoss) {
        this.switchState('ENDING');
      } else {
        this.switchState('EXPLORATION');
        this.renderExploration();
      }
    }, 2500);
  }

  // --- MENU & STATUS ---
  openMenu() {
    this.switchState('MENU');
    this.renderMenu();
  }

  renderMenu() {
    if (this.menuTab === 'STATUS') {
      this.menuBody.innerHTML = `
        <div style="border-bottom:1px solid #081820; padding-bottom:4px; margin-bottom:4px;">
          <strong>AGENT: ${this.player.name}</strong><br>
          HP: ${this.player.hp} / ${this.player.maxHp}<br>
          MP: ${this.player.mp} / ${this.player.maxMp}<br>
          ATK: ${this.player.atk} | DEF: ${this.player.def} | MAG: ${this.player.mag}
        </div>
        <div>
          <strong>徴収済み管理費合計:</strong><br>
          <span style="font-size:12px; color:#346856;">¥${this.player.feeCollected.toLocaleString()}</span> / ¥88,000,000
        </div>
      `;
    } else if (this.menuTab === 'ITEMS') {
      this.menuBody.innerHTML = `
        <div style="margin-bottom:4px;"><strong>所持品一覧:</strong></div>
        ${this.player.items.map(it => `• <strong>${it.name}</strong>: ${it.desc}`).join('<br>')}
      `;
    } else if (this.menuTab === 'AI') {
      this.menuBody.innerHTML = `
        <div><strong>Gemini Flash 3.7 インテリジェンス:</strong></div>
        <p style="font-size:8px; line-height:1.3; margin-top:4px;">
          タワーマンションSaitamaの電脳空間は、チーフクリエイター阿修羅によって設計され、最上階の超知能KAMI AIが支配している。神に対しては物理法則を超えた『チェーンソー』が有効であるという噂がある。
        </p>
      `;
    }
  }

  handleMenuInput(key) {
    if (key === 'LEFT' || key === 'RIGHT') {
      window.retroAudio.playCursor();
      const tabs = ['STATUS', 'ITEMS', 'AI'];
      const curIdx = tabs.indexOf(this.menuTab);
      this.menuTab = tabs[(curIdx + (key === 'RIGHT' ? 1 : -1) + tabs.length) % tabs.length];
      
      document.getElementById('tabStatus').classList.toggle('active', this.menuTab === 'STATUS');
      document.getElementById('tabItems').classList.toggle('active', this.menuTab === 'ITEMS');
      document.getElementById('tabGemini').classList.toggle('active', this.menuTab === 'AI');
      this.renderMenu();
    } else if (key === 'B' || key === 'START') {
      window.retroAudio.playCancel();
      this.switchState('EXPLORATION');
      this.renderExploration();
    }
  }

  resetGame() {
    this.player = JSON.parse(JSON.stringify(GAME_ASSETS.playerBase));
    this.floors = JSON.parse(JSON.stringify(GAME_ASSETS.floors));
    this.switchState('TITLE');
  }

  render() {
    this.switchState('TITLE');
  }
}

// Start Game Engine on DOM Load
window.addEventListener('DOMContentLoaded', () => {
  window.game = new VRGameEngine();
});
