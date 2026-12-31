// Limits a real run can't break, used by the score server.
// This stops casual cheating, not a determined one: check winners by hand. Update it if you change points in config.js.
export const plausible=b=>b.dist<=b.ms/1000*14+30&&b.items<=b.dist*.8+10&&b.stomps<=b.dist*.3+5&&b.bonuses<=b.dist/100+2&&b.score<=(b.dist*10+b.items*250+b.stomps*500+b.bonuses*2500)*2+100;
export const cleanName=s=>[...String(s??'').normalize('NFC').replace(/[\p{C}<>]/gu,'').replace(/\s+/g,' ').trim()].slice(0,12).join('');
