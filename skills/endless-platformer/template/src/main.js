import * as Phaser from 'phaser';
import { T, ROWS, F, SCORE, RUN, FLOOR, mistSpeed } from './config.js';
import { THEMES } from './themes.js';
import { road, rng } from './road.js';
import { Art } from './art.js';
import { Scenery } from './scenery.js';
import { Snd } from './sound.js';
import { $, S, UI, calm, touch, listen, comboOf } from './ui.js';
import { I, letGo } from './input.js';
import { WORDS } from './words.js';
import { me, startRun, submit, logRun, retry, today } from './net.js';
let scene,
  game,
  VW = 384,
  VH = 216,
  runNo = 0;
const DEV = import.meta.env.DEV,
  only = DEV && new URLSearchParams(location.search).get('only'),
  seedOf = () => (DEV && new URLSearchParams(location.search).get('seed')) || today();
const size = () => {
  const r = $('stage').getBoundingClientRect(),
    a = r.width / Math.max(1, r.height);
  if (a >= 1.25) {
    VH = 216;
    VW = Math.round(Math.min(520, 216 * a));
  } else {
    VW = 270;
    VH = Math.round(Math.min(330, 270 / a));
  }
};
const result = () => ({
  score: S.score,
  dist: S.dist,
  gimbap: S.gimbap,
  stomps: S.stomps,
  pouches: S.pouches,
  ms: Math.round(S.time * 1000),
});
const keep = () => {
  const l = logRun(result());
  UI.latest = l.number;
  return l;
};
const pause = () => {
  if (S.state === 'play' && !scene.over) {
    S.state = 'pause';
    Snd.hush = true;
    scene.scene.pause();
    UI.pause();
  } else if (S.state === 'pause') UI.act.resume();
};
UI.act = {
  play() {
    S.state = 'play';
    S.run = null;
    const k = ++runNo;
    S.sent = startRun().then(r => {
      if (k === runNo) S.run = r;
    });
    Snd.start();
    Snd.hush = false;
    letGo();
    UI.hide();
    scene.scene.restart();
  },
  runs() {
    UI.runs();
  },
  menu() {
    if (S.state === 'pause' && S.score > 0) keep(); // a run you quit is still an attempt
    S.state = 'menu';
    Snd.hush = true;
    UI.menu();
    scene.scene.restart();
  },
  resume() {
    S.state = 'play';
    Snd.start();
    Snd.hush = false;
    letGo();
    UI.hide();
    scene.scene.resume();
  },
};

class Road extends Phaser.Scene {
  create() {
    scene = this;
    Art.all(this);
    THEMES.forEach((t, i) => Scenery.all(this, i, t));
    Object.assign(S, {
      hp: RUN.flames,
      score: 0,
      dist: 0,
      gimbap: 0,
      stomps: 0,
      pouches: 0,
      streak: 0,
      maxStreak: 0,
      time: 0,
      spicy: 0,
    });
    Object.assign(this, {
      t: 0,
      last: -9,
      want: -9,
      dashT: 0,
      dashCd: 0,
      safe: 0,
      stun: 0,
      air: 0,
      over: false,
      face: 1,
      jumping: false,
      sprung: false,
      prevY: 0,
      look: 0,
      canDash: true,
      cols: new Map(),
      live: [],
      nextX: 0,
      count: 0,
      theme: -1,
      bonus: 0,
      mist: -260,
      kick: 0,
      tips: 0,
    });
    const seed = seedOf();
    this.pick = road(seed, only);
    this.deco = rng('deco' + seed);
    this.sets = THEMES.map((L, i) => {
      const im = (k, d) => this.add.image(0, 0, k).setOrigin(0).setScrollFactor(0).setDepth(d).setAlpha(0),
        q = { L, all: [] };
      q.sky = im('sky' + i, -30);
      q.orb = im(L.orb, -28).setOrigin(0.5);
      if (L.stars)
        q.stars = this.add
          .tileSprite(0, 0, 512, 120, 'stars')
          .setOrigin(0)
          .setScrollFactor(0)
          .setDepth(-29)
          .setAlpha(0);
      q.far = [0, 1, 2].map(k =>
        this.add
          .tileSprite(0, 0, 512, 216, 'bg' + i + k)
          .setOrigin(0, 1)
          .setScrollFactor(0)
          .setDepth(-27 + k * 3)
          .setAlpha(0),
      );
      q.fly = [0, 1, 2].map(k => {
        const kite = L.air === 'kite',
          a = this.add
            .sprite(60 + k * (kite ? 130 : 17), (kite ? 52 : 40) + k * (kite ? 16 : 8), L.air)
            .setScrollFactor(0)
            .setDepth(-23)
            .setScale(kite ? 1 - k * 0.2 : 0.7)
            .setAlpha(0);
        if (calm) return a;
        if (kite)
          this.tweens.add({
            targets: a.setAngle(-12),
            angle: 14,
            y: '+=9',
            duration: 2600 + k * 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.inOut',
          });
        else {
          if (!this.anims.exists('crane'))
            this.anims.create({
              key: 'crane',
              frames: [0, 1].map(f => ({ key: 'crane', frame: f })),
              frameRate: 3,
              repeat: -1,
            });
          a.play({ key: 'crane', startFrame: k % 2 });
          this.tweens.add({ targets: a, x: '+=620', duration: 52000, repeat: -1, delay: k * 300 });
        }
        return a;
      });
      if (!calm)
        q.leaf = this.add
          .particles(0, 0, 'leaf', {
            frame: L.leaf,
            x: { min: 0, max: 700 },
            y: -8,
            speedX: { min: -42, max: -14 },
            speedY: { min: 12, max: 26 },
            rotate: { start: 0, end: 360 },
            lifespan: 14000,
            frequency: i === 3 ? 180 : 420,
            emitting: false,
          })
          .setScrollFactor(0)
          .setDepth(7)
          .setAlpha(0.85);
      q.all = [q.sky, q.orb, q.stars, ...q.far, ...q.fly].filter(Boolean);
      return q;
    });
    if (!this.anims.exists('run')) {
      const A = (key, t, fr, rate) =>
        this.anims.create({ key, frames: fr.map(f => ({ key: t, frame: f })), frameRate: rate, repeat: -1 });
      A('idle', 'fox', [0, 0, 0, 0, 0, 0, 0, 1], 5);
      A('run', 'fox', [2, 3, 4, 5], 14);
      A('snuff', 'snuffer', [0, 1], 6);
      A('flap', 'moth', [0, 1], 9);
    }
    const P = this.physics,
      stat = () => P.add.staticGroup();
    ['flies', 'thorn', 'springs', 'rocks', 'clouds', 'gifts'].forEach(k => (this[k] = stat()));
    this.foes = P.add.group();
    this.halo = this.add.image(0, 0, 'glow').setBlendMode('ADD').setDepth(-2).setAlpha(0);
    const p = (this.p = P.add.sprite(4 * T, FLOOR * T - 14, 'fox').setVisible(false));
    p.body.setSize(12, 20).setOffset(11, 7).setMaxVelocityY(600);
    this.v = this.add
      .sprite(p.x, p.y + 13, 'fox')
      .setOrigin(0.5, 27 / 28)
      .setDepth(5);
    this.fog = this.add
      .image(-400, (ROWS * T) / 2, 'mist')
      .setOrigin(0.75, 0.5)
      .setDepth(8)
      .setAlpha(0.94);
    const dust = (k, o, d) => this.add.particles(0, 0, k, { emitting: false, ...o }).setDepth(d);
    this.puff = dust(
      'puff',
      {
        speed: { min: 8, max: 42 },
        angle: { min: 200, max: 340 },
        scale: { start: 0.8, end: 0 },
        alpha: { start: 0.8, end: 0 },
        lifespan: 380,
      },
      6,
    );
    this.fire = dust(
      'puff',
      {
        speed: { min: 20, max: 90 },
        tint: [0xffd978, 0xf2744e, 0xe2475a],
        scale: { start: 1.5, end: 0 },
        lifespan: 420,
      },
      4,
    );
    this.chip = dust(
      'chip',
      {
        speed: { min: 50, max: 170 },
        angle: { min: 180, max: 360 },
        gravityY: 500,
        scale: { start: 1, end: 0.3 },
        lifespan: 650,
      },
      6,
    );
    this.spark = dust(
      'puff',
      {
        speed: { min: 20, max: 80 },
        tint: [0xffd978, 0xe2475a, 0x7fd6c4, 0xffffff],
        scale: { start: 0.7, end: 0 },
        gravityY: 26,
        lifespan: 1100,
      },
      -24,
    ).setScrollFactor(0);
    P.add.collider(this.foes, this.rocks);
    P.add.collider(p, this.rocks, null, (a, r) => {
      if (this.dashT > 0 || S.spicy > 0) {
        this.smash(r);
        return false;
      }
      return true;
    });
    P.add.collider(p, this.clouds, (a, c) => {
      if (c.going || !p.body.touching.down) return;
      c.going = true;
      this.tweens.add({
        targets: c,
        alpha: 0.25,
        duration: 650,
        onComplete: () => {
          if (!c.body) return;
          c.body.enable = false;
          c.setAlpha(0);
          this.time.delayedCall(1600, () => {
            if (!c.body) return;
            c.body.enable = true;
            c.going = false;
            c.setAlpha(1);
          });
        },
      });
    });
    const O = (o, f) =>
      P.add.overlap(p, o, (a, b) => {
        if (S.state === 'play' && !this.over) f(b);
      });
    O(this.flies, f => {
      Snd.fx('fly', S.gimbap++);
      this.streak();
      this.gain(SCORE.gimbap);
      if (S.gimbap % 10 === 0) this.pop(WORDS.yum, f.x, f.y - 10);
      this.puff.explode(3, f.x, f.y);
      f.destroy();
    });
    O(this.gifts, g => {
      if (g.kind === 'flask') {
        S.spicy = RUN.spicySecs;
        Snd.fx('spicy');
        this.pop(WORDS.power, g.x, g.y - 14);
        this.fire.explode(18, g.x, g.y);
        UI.say('Spicy! Double points and nothing can hurt you');
      } else {
        S.pouches++;
        this.gain(SCORE.pouch);
        if (S.hp < RUN.flames) S.hp++;
        Snd.fx('pane');
        this.pop(WORDS.lucky, g.x, g.y - 14);
        this.spark.explode(20, g.x - this.cameras.main.scrollX, g.y - this.cameras.main.scrollY);
        UI.say('A lucky pouch! One flame back and bonus points');
        UI.hud();
      }
      g.destroy();
    });
    O(this.thorn, () => this.hurt());
    O(this.springs, s => {
      if (p.body.velocity.y < -20 || Math.abs(p.x - s.x) > 12) return;
      this.kick = F.spring;
      this.sprung = true;
      this.jumping = false;
      this.last = this.want = -9;
      this.dashT = 0;
      this.canDash = true;
      this.squish(0.7, 1.35);
      Snd.fx('spring');
      this.pop(WORDS.spring, s.x, s.y - 16);
      s.setFrame(1);
      this.time.delayedCall(160, () => s.scene && s.setFrame(0));
    });
    O(this.foes, f => {
      if (f.dead) return;
      const above = p.body.velocity.y > 30 && p.body.bottom < f.body.y + 10;
      if (above || this.dashT > 0 || S.spicy > 0) {
        this.squash(f);
        if (above) {
          this.kick = I.jump ? -330 : -210;
          this.sprung = true;
          this.canDash = true;
          this.squish(0.8, 1.2);
        }
      } else this.hurt();
    });
    while (this.nextX < 60) this.spawn();
    this.layout();
    this.setTheme(0, true);
    const cam = this.cameras.main;
    cam.setBounds(0, -120, 1e8, ROWS * T + 120 + (touch && VW > VH ? 44 : 0));
    if (S.state === 'menu') {
      cam.setScroll(40, ROWS * T - VH);
      this.v.setVisible(false);
      this.halo.setVisible(false);
      this.fog.setVisible(false);
    } else {
      cam.startFollow(p, true, 0.14, 0.1);
      cam.setDeadzone(24, 40);
      cam.centerOn(p.x + 60, p.y);
    }
    cam.fadeIn(calm ? 0 : 350, 13, 43, 51);
    UI.hud();
    const sync = () => this.draw();
    this.events.on('postupdate', sync);
    this.events.once('shutdown', () => this.events.off('postupdate', sync));
    if (!this.game.ready) {
      this.game.ready = true;
      const hero = this.textures.get('fox'),
        frame = hero.get(0);
      UI.hero = {
        src: hero.getSourceImage().toDataURL(),
        w: frame.width,
        h: frame.height,
        frames: hero.frameTotal - 1,
      };
      UI.menu();
      retry().then(() => UI.fillBoard());
    }
    if (DEV) window.GAME = { S, I, scene: this };
  }
  // --- Road -------------------------------------------------------------
  solid(x, y) {
    if (y >= ROWS) y = ROWS - 1;
    return (this.cols.get(x)?.[y] ?? -1) >= 0;
  }
  spawn() {
    const c = this.pick(this.nextX),
      x0 = this.nextX,
      n = this.count++,
      ti = Math.floor(n / RUN.sectionsPerTheme) % THEMES.length,
      L = THEMES[ti],
      o = [],
      H = ROWS + 3;
    this.nextX += c.w;
    const g = Array.from({ length: H }, () => Array(c.w).fill(-1));
    c.ground.forEach(([a, b, t]) => {
      for (let y = t; y < H; y++) for (let x = a; x <= b; x++) g[y][x] = 1;
    });
    const is = (x, y) => (x < 0 || x >= c.w ? y >= FLOOR : y >= H || (y >= 0 && g[y][x] === 1)),
      pic = g.map((r, y) =>
        r.map((v, x) => {
          if (v < 0) return -1;
          const u = is(x, y - 1),
            l = is(x - 1, y),
            q = is(x + 1, y);
          return u ? (!l ? 4 : !q ? 5 : 1) : !l ? 2 : !q ? 3 : 0;
        }),
      );
    (c.roofs || []).forEach(([a, b, y]) => {
      for (let x = a; x <= b; x++) {
        g[y][x] = 6;
        pic[y][x] = x === a ? 7 : x === b ? 8 : 6;
      }
    });
    for (let x = 0; x < c.w; x++)
      this.cols.set(
        x0 + x,
        g.map(r => r[x]),
      );
    const map = this.make.tilemap({ data: pic, tileWidth: T, tileHeight: T }),
      ly = map.createLayer(0, map.addTilesetImage('tiles' + ti, 'tiles' + ti, T, T, 0, 0), x0 * T, 0);
    ly.setCollisionByExclusion([-1]);
    // Sections meet level, so hide the inner side faces or runners would catch on the seam
    for (let y = FLOOR; y < H; y++) {
      const a = ly.getTileAt(0, y),
        b = ly.getTileAt(c.w - 1, y);
      a.collideLeft = a.faceLeft = false;
      b.collideRight = b.faceRight = false;
    }
    const P = this.physics,
      cs = [P.add.collider(this.p, ly), P.add.collider(this.foes, ly)],
      at = x => (x0 + x) * T + 8,
      add = (grp, x, y, k, f) => {
        const s = grp.create(x, y, k, f);
        o.push(s);
        return s;
      },
      r = this.deco;
    c.ground.forEach(([a, b, t]) => {
      for (let x = a; x <= b; x++)
        if (r() < 0.4)
          o.push(
            this.add
              .image(at(x), t * T, 'tuft' + ti, (r() * 3) | 0)
              .setOrigin(0.5, 1)
              .setDepth(-3),
          );
    });
    for (let x = 3 + ((r() * 4) | 0); x < c.w - 3; x += 9 + ((r() * 6) | 0)) {
      const q = c.ground.find(q => x > q[0] && x < q[1]);
      if (q && n)
        o.push(
          this.add
            .image(at(x), q[2] * T + 1, 'prop-' + L.props[(r() * L.props.length) | 0])
            .setOrigin(0.5, 1)
            .setDepth(-6)
            .setTint(L.tint),
        );
    }
    const top = x => c.ground.find(q => x >= q[0] && x <= q[1])[2];
    (c.rocks || []).forEach(([x, a, b]) => {
      for (let y = a; y <= b; y++) add(this.rocks, at(x), y * T + 8, 'rock').body.setSize(16, 16);
    });
    (c.burrs || []).forEach(x => add(this.thorn, at(x), top(x) * T - 7, 'bramble').body.setSize(12, 9));
    (c.drums || []).forEach(x => add(this.springs, at(x), top(x) * T - 9, 'spring', 0));
    (c.clouds || []).forEach(([x, y]) =>
      add(this.clouds, (x0 + x + 1.5) * T, y * T + 6, 'cloud')
        .body.setSize(46, 9)
        .setOffset(2, 2),
    );
    (c.gimbap || []).forEach(([x, y, k]) => {
      for (let i = 0; i < k; i++) add(this.flies, at(x + i), y * T + 6, 'fly', i % 2).body.setSize(14, 14);
    });
    if (n && c.gift) {
      const k = n % RUN.pouchEvery === 0 ? 'pouch' : n % RUN.kimchiEvery === 0 ? 'flask' : '';
      if (k) {
        const s = add(this.gifts, at(c.gift[0]), c.gift[1] * T + 4, k);
        s.kind = k;
      }
    }
    (c.onggi || []).forEach(x => {
      const f = add(this.foes, at(x), top(x) * T - 9, 'snuffer').play('snuff');
      f.kind = 's';
      f.home = f.x;
      f.hop = x % 3;
      f.body.setSize(14, 14).setOffset(3, 5).setGravityY(900);
      f.setVelocityX(-26);
    });
    (c.wisps || []).forEach(([x, y]) => {
      const f = add(this.foes, at(x), y * T, 'moth').play('flap');
      f.kind = 'm';
      f.ph = x;
      f.body.setSize(16, 11).setOffset(4, 4).setAllowGravity(false);
    });
    this.live.push({ id: c.id, x0, w: c.w, ti, o, cs, map });
  }
  cull() {
    while (this.live.length && this.live[0].x0 + this.live[0].w < this.p.x / T - VW / T - c0) {
      const q = this.live.shift();
      q.cs.forEach(c => c.destroy());
      q.o.forEach(s => s.scene && s.destroy());
      q.map.destroy();
      for (let x = 0; x < q.w; x++) this.cols.delete(q.x0 + x);
    }
  }
  setTheme(i, now) {
    if (i === this.theme) return;
    const old = this.sets[this.theme],
      q = this.sets[i],
      d = now || calm ? 0 : 2200;
    this.theme = i;
    this.tweens.killTweensOf(q.all);
    q.all.forEach(o => {
      o.setVisible(true);
      if (d) this.tweens.add({ targets: o, alpha: 1, duration: d });
      else o.setAlpha(1);
    });
    q.leaf?.start();
    if (old) {
      old.leaf?.stop();
      this.tweens.add({
        targets: old.all,
        alpha: 0,
        duration: Math.max(1, d),
        delay: d * 0.35,
        onComplete: () => {
          if (this.sets[this.theme] !== old) old.all.forEach(o => o.setVisible(false));
        },
      });
    } else this.sets.forEach(s => s !== q && s.all.forEach(o => o.setVisible(false)));
    this.tweens.add({ targets: this.halo, alpha: q.L.glow, duration: Math.max(1, d) });
    Snd.key = q.L.key;
    if (S.state === 'play') UI.card(q.L);
  }
  layout() {
    if (!this.sets) return;
    this.sets.forEach(q => {
      q.sky.setDisplaySize(VW, VH);
      q.stars?.setSize(VW, 120);
      q.orb.setPosition(VW * q.L.at[0], VH * q.L.at[1]);
      q.far.forEach(f => f.setPosition(0, VH).setSize(VW, 216));
    });
  }
  // --- Score ------------------------------------------------------------
  streak() {
    S.streak++;
    S.maxStreak = Math.max(S.maxStreak, S.streak);
    const c = comboOf(S.streak);
    if (c > comboOf(S.streak - 1)) this.pop(`${WORDS.combo} ×${c}`, this.p.x, this.p.y - 24);
  }
  gain(n) {
    this.bonus += n * comboOf(S.streak) * (S.spicy > 0 ? 2 : 1);
    this.tally();
  }
  tally() {
    S.dist = Math.max(S.dist, Math.floor(this.p.x / T) - 4);
    S.score = S.dist * SCORE.tile + this.bonus;
    UI.score();
  }
  end() {
    this.over = true;
    Snd.hush = true;
    Snd.fx('over');
    this.p.setVelocity(0, -240);
    this.p.body.checkCollision.none = true;
    this.pop(WORDS.ouch, this.p.x, this.p.y - 20);
    const best = S.score > me.best,
      k = runNo,
      p = result(),
      logged = keep();
    const sent = Promise.resolve(S.sent).then(() => submit({ ...p, run: k === runNo ? S.run : null }));
    this.time.delayedCall(1300, () => {
      S.state = 'over';
      this.scene.pause();
      UI.over(best, sent, logged);
    });
  }
  // --- Moves and hits ---------------------------------------------------
  pop(t, x, y) {
    const v = this.cameras.main.worldView,
      q = document.createElement('b');
    q.className = 'pop';
    q.lang = WORDS.lang;
    q.textContent = t;
    const c = this.game.canvas.getBoundingClientRect(),
      o = $('stage').getBoundingClientRect();
    q.style.left = c.left - o.left + ((x - v.x) / VW) * c.width + 'px';
    q.style.top = c.top - o.top + ((y - v.y) / VH) * c.height + 'px';
    $('stage').append(q);
    setTimeout(() => q.remove(), 800);
  }
  squish(x, y) {
    if (calm) return;
    this.tweens.killTweensOf(this.v);
    this.v.setScale(x, y);
    this.tweens.add({ targets: this.v, scaleX: 1, scaleY: 1, duration: 220, ease: 'Back.out' });
  }
  smash(r) {
    const x = r.x;
    this.rocks
      .getChildren()
      .filter(q => q.x === x)
      .forEach(q => {
        this.chip.explode(5, q.x, q.y);
        q.destroy();
      });
    Snd.fx('rock');
    this.pop(WORDS.smash, x, this.p.y - 24);
    if (!calm) this.cameras.main.shake(130, 0.006);
  }
  squash(f) {
    f.dead = true;
    f.body.enable = false;
    S.stomps++;
    this.streak();
    this.gain(SCORE.stomp);
    Snd.fx('stomp');
    this.pop(f.kind === 's' ? WORDS.stomp : WORDS.stompAir, f.x, f.y - 14);
    this.puff.explode(8, f.x, f.y);
    f.stop();
    if (f.kind === 's') f.setFrame(2);
    this.tweens.add({ targets: f, alpha: 0, delay: 220, duration: 260, onComplete: () => f.destroy() });
  }
  hurt(why) {
    if (this.over || S.state !== 'play' || (!why && (this.safe > 0 || this.dashT > 0 || S.spicy > 0))) return;
    S.streak = 0;
    S.hp--;
    UI.hud();
    this.safe = 1.6;
    this.dashT = 0;
    if (S.hp <= 0) return this.end();
    Snd.fx('hurt');
    if (!calm) this.cameras.main.shake(110, 0.005);
    if (why === 'fell') {
      const q = this.live.find(q => this.p.x / T < q.x0 + q.w) || this.live[0];
      this.p.body.reset(q.x0 * T + 24, FLOOR * T - 14);
      this.jumping = false;
      this.air = 0;
      this.want = -9;
      this.face = 1;
      this.mist = Math.min(this.mist, this.p.x - 190);
      this.cameras.main.centerOn(this.p.x + 40, this.p.y);
      this.cameras.main.fadeIn(calm ? 0 : 260, 13, 43, 51);
    } else if (why === 'mist') {
      this.mist -= 170;
      this.p.setVelocity(230, -200);
      this.stun = 0.25;
      UI.say('The mist caught you. Keep running!');
    } else {
      this.p.setVelocityX(-this.face * 130);
      this.kick = -190;
      this.jumping = false;
      this.stun = 0.22;
      this.squish(1.25, 0.8);
    }
  }
  // Head hit something solid: slip round the corner if it was only clipped, otherwise stop dead
  bonk() {
    const b = this.p.body,
      row = Math.floor((b.top - 3) / T),
      s = x => this.solid(Math.floor(x / T), row),
      l = s(b.left),
      r = s(b.right - 1),
      dl = T - (((b.left % T) + T) % T),
      dr = ((b.right % T) + T) % T;
    if (l && !r && dl <= 5) {
      this.p.x += dl + 0.5;
      this.p.setVelocityY(this.prevY * 0.9);
      return;
    }
    if (r && !l && dr <= 5 && dr > 0) {
      this.p.x -= dr + 0.5;
      this.p.setVelocityY(this.prevY * 0.9);
      return;
    }
    this.jumping = false;
    this.sprung = false;
    this.squish(1.2, 0.8);
    Snd.fx('bonk');
    this.puff.explode(3, this.p.x, b.top);
  }
  draw() {
    const p = this.p,
      v = this.v,
      cam = this.cameras.main;
    v.setPosition(Math.round(p.x), Math.round(p.y) + 13);
    v.setAlpha(this.safe > 0 && !this.over && ((this.t * 12) | 0) % 2 ? 0.35 : 1);
    if (S.spicy > 0 && (S.spicy > 1.5 || ((S.spicy * 8) | 0) % 2)) v.setTint(0xffb08a);
    else v.clearTint();
    this.halo.setPosition(p.x + this.face * 13, p.y + 5);
    this.fog.setPosition(this.mist, (ROWS * T) / 2 - 20 + Math.sin(this.t * 1.6) * 6);
    this.sets.forEach(q => {
      if (!q.sky.visible) return;
      q.far.forEach((h, k) => {
        h.tilePositionX = Math.round(cam.scrollX * [0.05, 0.16, 0.36][k]) % 768;
        h.y = VH - Math.min(0, cam.scrollY - (ROWS * T - VH)) * [0.05, 0.12, 0.25][k];
      });
      if (q.stars) q.stars.tilePositionX = Math.round(cam.scrollX * 0.02);
    });
  }
  update(_, ms) {
    const d = Math.min(ms, 40) / 1000,
      p = this.p,
      v = this.v,
      b = p.body,
      cam = this.cameras.main;
    this.t += d;
    // Boosts from overlaps wait until here: section floors are added later, so their collisions run after the overlap and would zero it
    if (this.kick) {
      p.setVelocityY(this.kick);
      this.kick = 0;
    }
    if (S.state === 'menu') {
      if (!calm) cam.scrollX += 14 * d;
      p.body.reset(cam.scrollX + 40, -60);
      while (this.nextX * T < cam.scrollX + VW + 200) this.spawn();
      this.cull();
      const q = this.live.find(q => (cam.scrollX + VW / 2) / T < q.x0 + q.w);
      if (q) this.setTheme(q.ti);
      return;
    }
    while (this.nextX * T < p.x + VW + 240) this.spawn();
    this.cull();
    const here = this.live.find(q => p.x / T < q.x0 + q.w);
    this.here = here?.id;
    if (here) this.setTheme(here.ti);
    this.foes
      .getChildren()
      .slice()
      .forEach(f => {
        if (f.dead) return;
        if (f.y > ROWS * T + 60) return f.destroy();
        if (f.kind === 'm') {
          f.setVelocity(Math.cos(this.t * 1.1 + f.ph) * 30, Math.cos(this.t * 2.6 + f.ph) * 42);
          f.setFlipX(p.x < f.x);
          return;
        }
        const q = f.body,
          w = q.velocity.x;
        if (q.blocked.left || q.touching.left || f.x < f.home - 56) f.setVelocityX(26);
        else if (q.blocked.right || q.touching.right || f.x > f.home + 56) f.setVelocityX(-26);
        else if (q.onFloor() && !this.solid(Math.floor((f.x + Math.sign(w) * 11) / T), Math.floor((q.bottom + 3) / T)))
          f.setVelocityX(-w);
        if (q.onFloor() && this.t > f.hop) {
          f.hop = this.t + 1.3;
          f.setVelocityY(-130);
        }
        f.setFlipX(q.velocity.x > 0);
      });
    const play = S.state === 'play' && !this.over,
      floor = b.onFloor() || b.touching.down,
      hit = I.hit;
    I.hit = {};
    if (play) {
      S.time += d;
      S.spicy = Math.max(0, S.spicy - d);
    }
    this.safe = Math.max(0, this.safe - d);
    this.stun = Math.max(0, this.stun - d);
    this.dashCd -= d;
    if ((b.blocked.up || b.touching.up) && this.prevY < -40) this.bonk();
    if (floor && b.velocity.y >= 0) {
      if (this.air > 0.22) {
        this.puff.explode(5, p.x, b.bottom);
        this.squish(1.2, 0.82);
      }
      this.air = 0;
      this.last = this.t;
      this.sprung = false;
      this.canDash = true;
    } else this.air += d;
    if (play && hit.jump) this.want = this.t;
    const dir = play ? I.right - I.left : 0;
    if (dir && !this.stun) this.face = dir;
    if (play && hit.dash && this.canDash && this.dashCd <= 0 && !this.stun) {
      this.dashT = F.dashTime;
      this.dashCd = F.dashCd;
      this.canDash = false;
      Snd.fx('dash');
      this.fire.explode(12, p.x - this.face * 8, p.y);
    }
    if (this.over) {
      b.setGravityY(900);
    } else if (this.dashT > 0) {
      this.dashT -= d;
      this.fire.explode(2, p.x - this.face * 10, p.y + 4);
      b.setGravityY(0);
      p.setVelocity(this.face * F.dash, 0);
      if (this.dashT <= 0) p.setVelocityX(this.face * F.speed);
    } else {
      const a =
          (dir && Math.sign(dir) === Math.sign(b.velocity.x || dir) ? F.accel : F.brake) * (floor ? 1 : F.air) * d,
        to = dir * F.speed;
      if (!this.stun) p.setVelocityX(b.velocity.x + Phaser.Math.Clamp(to - b.velocity.x, -a, a));
      if (play && this.t - this.want <= F.buffer && this.t - this.last <= F.coyote) {
        p.setVelocityY(F.jump);
        this.want = this.last = -9;
        this.jumping = true;
        this.jumpedAt = this.t;
        Snd.fx('jump');
        this.squish(0.84, 1.18);
        this.puff.explode(4, p.x, b.bottom);
      } else if (this.jumping && !I.jump && !this.sprung && b.velocity.y < 0 && this.t - this.jumpedAt >= F.minJump) {
        p.setVelocityY(b.velocity.y * F.cut);
        this.jumping = false;
      }
      if (b.velocity.y >= 0) this.jumping = false;
      b.setGravityY(b.velocity.y > 0 ? F.fall : F.rise);
      if (b.velocity.y > F.maxFall) p.setVelocityY(F.maxFall);
    }
    if (S.spicy > 0 && !calm && ((this.t * 20) | 0) % 2) this.fire.explode(1, p.x - this.face * 8, p.y + 6);
    this.prevY = b.velocity.y;
    v.setFlipX(this.face < 0);
    if (this.over) {
      v.anims.stop();
      v.setFrame(7);
    } else if (this.dashT > 0) {
      v.anims.stop();
      v.setFrame(8);
    } else if (!floor && this.air > 0.05) {
      v.anims.stop();
      v.setFrame(b.velocity.y < 0 ? 6 : 7);
    } else if (floor) {
      v.play(Math.abs(b.velocity.x) > 18 ? 'run' : 'idle', true);
      v.anims.timeScale = v.anims.getName() === 'run' ? Math.max(0.5, Math.abs(b.velocity.x) / F.speed) : 1;
    }
    this.look += (this.face * VW * 0.14 - this.look) * Math.min(1, d * 2.2);
    cam.setFollowOffset(-this.look, 8);
    if (!play) return;
    // The mist: slower than Bori at first, never more than a screen behind
    if (!only) {
      this.mist = Math.max(this.mist + mistSpeed(S.dist) * d * Math.min(1, this.t / 3), p.x - VW * 0.95);
      if (p.x - this.mist < 26 && !this.safe) this.hurt('mist');
    }
    if (p.x < 8) {
      p.x = 8;
      p.setVelocityX(0);
    }
    this.tally();
    const tip = [
      [0.4, 'Run right. Hold ' + (touch ? 'Jump' : 'Space') + ' to leap higher'],
      [14, (touch ? 'Tap Dash' : 'Press X') + ' to dash through rocks and foes'],
      [24, 'Keep collecting without a hit to grow your combo'],
    ][this.tips];
    if (tip && this.t > tip[0] + 2.6) {
      this.tips++;
      UI.say(tip[1]);
    }
    if (THEMES[this.theme].fireworks && !calm && this.t > (this.boom || 0)) {
      this.boom = this.t + 0.7 + Math.random();
      this.spark.explode(26, Math.random() * VW, 20 + Math.random() * VH * 0.3);
    }
    if (b.top > ROWS * T + 24) this.hurt('fell');
  }
}
const c0 = 16;
listen(pause);
size();
UI.mute();
game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VW,
  height: VH,
  pixelArt: true,
  backgroundColor: '#174a55',
  scale: { mode: Phaser.Scale.ENVELOP, autoCenter: Phaser.Scale.CENTER_BOTH },
  audio: { noAudio: true },
  input: { mouse: false, touch: false, keyboard: false },
  physics: { default: 'arcade', arcade: { tileBias: 16 } },
  scene: Road,
});
let w;
new ResizeObserver(() => {
  clearTimeout(w);
  w = setTimeout(() => {
    size();
    game.scale.setGameSize(VW, VH);
    scene?.layout();
  }, 60);
}).observe($('stage'));
