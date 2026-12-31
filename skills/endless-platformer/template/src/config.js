// Feel: a 4.1-tile jump, 0.38s to the top, then a faster fall. Physics never changes with distance,
// so a section that passes `npm run check` stays beatable. Difficulty comes from sections and the mist.
// Letting go early shortens a jump, but only after minJump seconds: a quick tap on a phone must still be a real jump.
// buffer is longer than dashTime, so a jump pressed during a dash or just before landing is not lost.
export const T=16,ROWS=15,FLOOR=11;
export const F={speed:158,accel:760,brake:1300,air:.75,jump:-352,rise:930,fall:1500,maxFall:360,cut:.45,coyote:.1,buffer:.2,minJump:.12,dash:340,dashTime:.17,dashCd:.7,spring:-545};
export const SCORE={tile:10,gimbap:50,stomp:100,pouch:500,comboEvery:10,comboMax:5};
export const RUN={flames:3,sectionsPerTheme:6,tierEvery:140,spicySecs:6,kimchiEvery:5,pouchEvery:8};
// Mist speed in px/s by distance in tiles. It passes running speed (158) near 1050 m and running plus
// dashing (about 200) near 1650 m, so every run ends. Without that a high score rewards patience, not skill.
export const mistSpeed=d=>Math.min(260,84+d*.07);
export const tiersAt=d=>{const hi=Math.min(4,1+Math.floor(d/RUN.tierEvery));return[Math.max(1,hi-2),hi]};
export const KEY='bori-lantern-run'; // localStorage prefix: change it for every new game
