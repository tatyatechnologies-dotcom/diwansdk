/* Door panel for old Android WebViews (Chrome 44, Android 6). Same parts and colours as panel.css, written with
   what that engine has: flex boxes, fixed sizes, no style variables and no blur. The motion is the same in kind
   (walk-in through the door, the host, the tick, the turning list) but drawn with simpler means.
   This file is a template. build.mjs writes the part after the TONE line once for each room state. */
html, body { height: 100%; margin: 0; overflow: hidden; background: #000; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
@font-face { font-family: "Satoshi"; src: url("/media/satoshi-400.woff2") format("woff2"); font-weight: 400; }
@font-face { font-family: "Satoshi"; src: url("/media/satoshi-500.woff2") format("woff2"); font-weight: 500; }
@font-face { font-family: "Satoshi"; src: url("/media/satoshi-500.woff2") format("woff2"); font-weight: 600; }
@font-face { font-family: "Satoshi"; src: url("/media/satoshi-700.woff2") format("woff2"); font-weight: 700; }
@font-face { font-family: "Satoshi"; src: url("/media/satoshi-900.woff2") format("woff2"); font-weight: 900; }
@font-face { font-family: "Noto Sans Arabic"; src: url("/media/noto-sans-arabic-500.woff2") format("woff2"); font-weight: 400; unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF; }
@font-face { font-family: "Noto Sans Arabic"; src: url("/media/noto-sans-arabic-500.woff2") format("woff2"); font-weight: 500; unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF; }
@font-face { font-family: "Noto Sans Arabic"; src: url("/media/noto-sans-arabic-700.woff2") format("woff2"); font-weight: 700; unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF; }
body { font-family: "Satoshi", "Noto Sans Arabic", Roboto, sans-serif; -webkit-font-smoothing: antialiased; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
button { font-family: inherit; -webkit-appearance: none; outline: 0; }
.num { -webkit-font-feature-settings: "tnum"; font-feature-settings: "tnum"; }

.pn { position: relative; z-index: 0; height: 100%; display: flex; padding: 36px; overflow: hidden; }
#lg-scene, #lg-tint, #lg-scene-amb { position: absolute; left: 0; top: 0; right: 0; bottom: 0; }
#lg-scene, #lg-scene-amb { background-position: 50% 50%; background-size: cover; background-repeat: no-repeat; transition: background-image 1.6s ease-in-out; }
#lg-scene, #lg-tint { z-index: -1; }
.pn-void { display: none; }

.pn-status { position: relative; z-index: 1; flex: 1.55 1 0; min-width: 0; display: flex; flex-direction: column; padding-top: 4px; -webkit-margin-end: 32px; }
.pn-top { display: flex; align-items: center; font-size: 19px; font-weight: 500; }
.pn-clock { order: -1; font-size: 30px; font-weight: 600; letter-spacing: -.01em; -webkit-padding-end: 18px; -webkit-margin-end: 18px; }
.pn-brand { display: flex; align-items: center; min-width: 0; }
.pn-brand img { height: 30px; width: auto; max-width: 120px; -webkit-margin-end: 12px; }
#pn-org:not(:empty)::after { content: "\00B7"; margin: 0 12px; opacity: .6; }
.pn-back { -webkit-margin-start: auto; height: 44px; padding: 0 20px 0 14px; border-radius: 999px; border: 0; font-size: 17px; font-weight: 600; transition: transform .45s cubic-bezier(.34,1.56,.64,1); }
.pn-back::before { content: "\2039"; -webkit-margin-end: 8px; font-size: 22px; line-height: 0; }
[dir="rtl"] .pn-back::before { content: "\203A"; }
.pn-back:active { transform: scale(.95); transition-duration: .08s; }

.pn-mid { flex: 1; display: flex; flex-direction: column; justify-content: center; }
.pn-state { align-self: flex-start; display: inline-flex; align-items: center; height: 40px; padding: 0 18px 0 14px; border-radius: 999px; font-size: 20px; font-weight: 600; letter-spacing: -.01em; }
.pn-state::before { content: ""; width: 10px; height: 10px; border-radius: 50%; -webkit-margin-end: 10px; }
.pn-room { margin: 18px 0 0; font-size: 8.4vw; line-height: .98; font-weight: 700; letter-spacing: -.04em; word-wrap: break-word; }
[dir="rtl"] .pn-room { letter-spacing: 0; line-height: 1.15; }
.pn-detail { margin-top: 14px; font-size: 26px; line-height: 1.3; font-weight: 500; }
.pn-detail:empty { display: none; }
.pn.meeting .pn-detail { display: none; }

.pn-count { display: flex; align-items: center; margin-top: 28px; }
.pn-count svg { width: 78px; height: 78px; flex: none; transform: rotate(-90deg); -webkit-margin-end: 18px; }
[dir="rtl"] .pn-count svg, [dir="rtl"] .pn-meet .ring svg, [dir="rtl"] .pn-amb-ring svg { transform: rotate(-90deg) scaleY(-1); }
.pn circle { fill: none; }
.pn .arc { stroke-linecap: round; stroke-dasharray: 0 100; }
.pn-count .big { font-size: 34px; font-weight: 700; letter-spacing: -.02em; line-height: 1.1; }
.pn-count .small { font-size: 17px; margin-top: 2px; }

.pn-nearby { margin-top: 26px; display: flex; flex-wrap: wrap; align-items: center; font-size: 17px; }
.pn-nearby > * { margin: 0 0 10px; -webkit-margin-end: 10px; }
.pn-nearby button { height: 44px; padding: 0 18px; border-radius: 999px; border: 0; font-size: 16px; font-weight: 600; }

.pn-actions { display: flex; flex-wrap: wrap; align-items: center; }
.pn-actions button { height: 72px; padding: 0 36px; border-radius: 999px; border: 0; font-size: 22px; font-weight: 600; letter-spacing: -.01em; -webkit-margin-end: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.18); }
.pn-actions button:active, .pn-nearby button:active, .pn-sheet button:active { opacity: .7; }
.pn-actions span { font-size: 19px; }
.pn-offline { position: absolute; top: 64px; left: 0; right: 0; background: rgba(0,0,0,.84); color: #fff; padding: 14px 18px; border-radius: 18px; font-size: 17px; }
.pn.stale .pn-top, .pn.stale .pn-mid, .pn.stale .pn-side { opacity: .55; }

.pn-side { position: relative; z-index: 1; flex: 1 1 0; min-width: 320px; display: flex; flex-direction: column; padding: 26px 24px 20px; border-radius: 34px; overflow: hidden; }
.pn-side > * + * { margin-top: 18px; }
.pn-side-h { display: flex; justify-content: space-between; align-items: baseline; font-size: 22px; font-weight: 700; letter-spacing: -.02em; }
.pn-side-h .num { font-size: 15px; font-weight: 500; letter-spacing: 0; }
.pn-list { flex: 1; min-height: 0; overflow: auto; display: flex; flex-direction: column; margin-left: -10px; margin-right: -10px; position: relative; }
.pn-list::-webkit-scrollbar { display: none; }
.pn-item { flex-shrink: 0; display: flex; padding: 12px 10px; border-radius: 16px; position: relative; }
.pn-item + .pn-item::before { content: ""; position: absolute; top: 0; left: 10px; right: 10px; }
.pn-item.now::before, .pn-item.now + .pn-item::before { display: none; }
.pn-item.past { opacity: .45; }
.pn-item .tm { width: 54px; flex: none; font-size: 16px; font-weight: 600; line-height: 1.35; -webkit-margin-end: 16px; }
.pn-item .tm span { display: block; font-weight: 400; font-size: 14px; }
.pn-item .ev { min-width: 0; -webkit-padding-start: 12px; }
.pn-item .t { font-weight: 600; font-size: 18px; line-height: 1.3; letter-spacing: -.01em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pn-item .m { font-size: 15px; margin-top: 2px; }
.pn-empty { margin: auto; text-align: center; font-size: 20px; font-weight: 500; padding: 24px; }
.pn-empty .k { font-size: 16px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
[dir="rtl"] .pn-empty .k { letter-spacing: 0; font-size: 18px; }
.pn-empty b { display: block; margin-top: 6px; font-size: 46px; font-weight: 700; letter-spacing: -.03em; line-height: 1.1; }
.pn-empty .s { font-size: 19px; margin-top: 6px; }
.pn-empty .chips { margin-top: 18px; }
.pn-empty .chips span { display: inline-block; height: 36px; line-height: 36px; padding: 0 14px; margin: 4px; border-radius: 999px; font-size: 15px; font-weight: 600; }
.pn-side.open-day #pn-cap, .pn-side.open-day #pn-eq { display: none; }

.pn-tl .tl { position: relative; height: 10px; border-radius: 5px; direction: ltr; }
.pn-tl .tl .blk { position: absolute; top: 0; bottom: 0; border-radius: 5px; opacity: .9; }
.pn-tl .tl .now { position: absolute; width: 3px; top: -5px; bottom: -5px; border-radius: 2px; }
.pn-tl .tl-scale { display: flex; justify-content: space-between; margin-top: 8px; font-size: 13px; direction: ltr; }

.pn-foot { display: flex; align-items: center; justify-content: space-between; }
.pn-qr { display: flex; align-items: center; min-width: 0; }
.pn-qr img { background: #fff; border-radius: 14px; padding: 6px; flex: none; -webkit-margin-end: 14px; }
.pn-qr .t-head { font-size: 16px; } .pn-qr .t-cap { font-size: 13px; }
.pn-issue { background: none; border: 0; font-size: 15px; font-weight: 500; padding: 8px 0; text-decoration: underline; white-space: nowrap; }
.pn-notice { padding: 14px 16px; border-radius: 18px; }
.pn-notice .t { font-weight: 700; font-size: 17px; } .pn-notice .m { font-size: 15px; margin-top: 3px; }

/* A meeting in the room */
.pn-meet { position: relative; flex: none; margin-top: 26px; max-width: 780px; display: flex; align-items: center; padding: 28px; border-radius: 38px; }
.pn-meet .ring { position: relative; flex: none; width: 176px; height: 176px; -webkit-margin-end: 34px; }
.pn-meet .ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.pn-meet .c { position: absolute; left: 0; top: 0; right: 0; bottom: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.pn-meet .c b { font-size: 58px; font-weight: 900; letter-spacing: -.04em; line-height: 1; }
.pn-meet .c b.long { font-size: 28px; letter-spacing: -.02em; }
.pn-meet .c span { margin-top: 5px; font-size: 15px; font-weight: 500; }
.pn-meet .info { flex: 1; min-width: 0; }
.pn-meet .info > * + * { margin-top: 12px; }
.pn-meet .kick { display: flex; align-items: center; font-size: 14px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
[dir="rtl"] .pn-meet .kick { letter-spacing: 0; font-size: 16px; }
.pn-meet .kick i { width: 9px; height: 9px; border-radius: 50%; -webkit-margin-end: 9px; }
.pn-meet .ttl { font-size: 38px; font-weight: 700; letter-spacing: -.025em; line-height: 1.12; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
[dir="rtl"] .pn-meet .ttl { letter-spacing: 0; line-height: 1.3; }
.pn-meet .who { display: flex; align-items: center; font-size: 19px; font-weight: 500; min-width: 0; }
.pn-meet .who > :last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pn-meet .av { flex: none; width: 38px; height: 38px; line-height: 38px; text-align: center; border-radius: 50%; font-size: 14px; font-weight: 700; -webkit-margin-end: 11px; }
.pn-meet .prog { display: flex; align-items: center; font-size: 15px; font-weight: 600; }
.pn-meet .prog .trk { flex: 1; height: 8px; border-radius: 99px; overflow: hidden; margin: 0 12px; }
.pn-meet .prog i { display: block; height: 100%; width: 0; min-width: 8px; border-radius: 99px; }
.pn-meet .nx { padding-top: 12px; font-size: 16px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* Sheets */
.pn-sheet { position: fixed; left: 0; top: 0; right: 0; bottom: 0; background: rgba(8,14,13,.72); display: flex; align-items: center; justify-content: center; z-index: 50; animation: lg-fade .2s ease-out both; }
.pn-sheet.out { opacity: 0; transition: opacity .18s ease-in; }
@keyframes lg-fade { from { opacity: 0; } }
.pn-sheet > div { background: #F6F0E4; color: #1C1715; border-radius: 40px; padding: 36px 36px 22px; width: 640px; max-width: 92vw; box-shadow: 0 30px 60px rgba(0,0,0,.4); }
.pn-sheet h2 { margin: 0; font-size: 34px; font-weight: 700; letter-spacing: -.03em; line-height: 1.1; }
.pn-sheet .sub { margin: 6px 0 0; font-size: 19px; font-weight: 500; color: rgba(28,23,21,.6); }
.pn-sheet .grid { display: flex; flex-wrap: wrap; margin: 18px -6px 0; }
.pn-sheet .grid > button { width: calc(33.333% - 12px); margin: 6px; }
.pn-sheet .grid.few > button { flex: 1; width: auto; }
.pn-sheet button { height: 68px; border-radius: 22px; border: 0; background: #fff; color: #1C1715; font-size: 21px; font-weight: 600; box-shadow: 0 1px 2px rgba(0,0,0,.08), 0 8px 20px rgba(0,0,0,.06); }
.pn-sheet button.pri { background: #0F4D36; background: linear-gradient(180deg, #14614A, #0F4D36); color: #F6F0E4; }
.pn-sheet button.opt { height: 168px; border-radius: 28px; text-align: center; }
.pn-sheet button.opt b { display: block; font-size: 60px; font-weight: 700; letter-spacing: -.04em; line-height: 1; }
.pn-sheet button.opt span { display: block; margin-top: 2px; font-size: 18px; font-weight: 500; opacity: .85; }
.pn-sheet button.opt small { display: inline-block; margin-top: 10px; padding: 4px 12px; border-radius: 999px; background: rgba(255,255,255,.18); font-size: 15px; font-weight: 500; }
.pn-sheet button.cancel { width: 100%; margin-top: 12px; background: transparent; box-shadow: none; color: rgba(28,23,21,.62); font-weight: 500; }
.pn-pin { text-align: center; margin: 14px 0 6px; min-height: 16px; }
.pn-pin i { display: inline-block; width: 16px; height: 16px; margin: 0 7px; border-radius: 50%; background: #1C1715; }

.toast { position: fixed; left: 50%; bottom: 40px; z-index: 99; transform: translate(-50%, 30px); opacity: 0; background: rgba(20,20,20,.94); color: #fff; padding: 14px 22px; border-radius: 999px; font-size: 18px; font-weight: 500; white-space: nowrap; transition: transform .3s ease, opacity .3s ease; pointer-events: none; }
.toast.show { transform: translate(-50%, 0); opacity: 1; }
.toast .dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: #D4A443; -webkit-margin-end: 10px; }
.toast.err .dot { background: #e5484d; }

/* After a booking action */
.pn-done { position: absolute; left: 0; top: 0; right: 0; bottom: 0; z-index: 28; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; pointer-events: none; animation: lg-done 1.95s ease both; }
@keyframes lg-done { 0% { opacity: 0; } 10%, 80% { opacity: 1; } 100% { opacity: 0; } }
.pn-done svg { width: 140px; height: 140px; margin-bottom: 20px; }
.pn-done circle, .pn-done path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.pn-done circle { stroke-width: 5; } .pn-done path { stroke-width: 8; }
.pn-done b { font-size: 54px; font-weight: 900; letter-spacing: -.03em; line-height: 1.1; }
.pn-done span { margin-top: 12px; font-size: 24px; font-weight: 500; }

/* Screen saver */
.pn-amb { position: absolute; left: 0; top: 0; right: 0; bottom: 0; z-index: 20; display: flex; background: #0d1312; opacity: 0; visibility: hidden; pointer-events: none; overflow: hidden;
  transform: scale(1.5); transform-origin: 50% 62%; transition: opacity .6s ease .1s, transform .8s cubic-bezier(.5,0,.75,.2), visibility 0s linear .8s; }
.pn.asleep .pn-amb { opacity: 1; visibility: visible; pointer-events: auto; transform: none; transition: opacity 1s ease, transform 1s cubic-bezier(.32,.72,0,1), visibility 0s; }
.pn > .pn-status, .pn > .pn-side { transition: transform .9s cubic-bezier(.32,.72,0,1) .15s, opacity .7s ease .15s; }
.pn.asleep > .pn-status, .pn.asleep > .pn-side { transform: scale(.9); opacity: .4; }
.pn[data-enter] .pn-amb { transition: opacity .3s ease, visibility 0s linear .3s; }
.pn.boot .pn-amb { transition: none; }
.pn-amb-light { position: absolute; left: 0; top: 0; right: 0; bottom: 0; }
.pn-amb-in { position: relative; z-index: 1; flex: 1; min-width: 0; display: flex; flex-direction: column; padding: 40px 48px 36px; pointer-events: none; }
.pn-amb-top { display: flex; justify-content: space-between; align-items: baseline; font-size: 24px; font-weight: 500; }
.pn-amb-top .num { font-size: 38px; font-weight: 600; letter-spacing: -.01em; }
.pn-amb-mid { flex: 1; display: flex; align-items: center; padding: 0 2vw; }
.pn-amb-ring { position: relative; flex: none; width: 24vw; height: 24vw; -webkit-margin-end: 5vw; }
.pn-amb-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.pn-amb-ring-c { position: absolute; left: 0; top: 0; right: 0; bottom: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.pn-amb-ring-c b { font-size: 4.2vw; font-weight: 700; letter-spacing: -.03em; line-height: 1.05; }
.pn-amb-ring-c span { font-size: 18px; margin-top: 6px; }
.pn-amb-text { flex: 1; min-width: 0; }
.pn-amb-kicker { display: inline-flex; align-items: center; height: 52px; padding: 0 24px 0 18px; border-radius: 999px; font-size: 24px; font-weight: 600; }
.pn-amb-kicker::before { content: ""; width: 13px; height: 13px; border-radius: 50%; -webkit-margin-end: 10px; }
.pn-amb-title { margin-top: 22px; font-size: 13.5vw; font-weight: 700; letter-spacing: -.04em; line-height: .95; word-wrap: break-word; }
[dir="rtl"] .pn-amb-title { letter-spacing: 0; line-height: 1.25; }
.pn-amb-ring:not([hidden]) + .pn-amb-text .pn-amb-title { font-size: 7.4vw; line-height: 1.02; }
.pn-amb-sub { margin-top: 20px; font-size: 3.1vw; font-weight: 500; line-height: 1.3; opacity: .9; }
.pn-amb-hint { align-self: flex-start; display: inline-flex; align-items: center; font-size: 20px; -webkit-margin-start: 2vw; }
.pn-amb-hint::before { content: ""; width: 26px; height: 26px; border-radius: 50%; -webkit-margin-end: 10px; }

/* A shorter screen (the stock browser with its bars showing) */
@media (max-height: 720px) {
  .pn { padding: 26px; }
  .pn-room { font-size: 6.6vw; }
  .pn-meet { margin-top: 16px; padding: 18px 22px; border-radius: 28px; } .pn-meet .ring { width: 128px; height: 128px; } .pn-meet .c b { font-size: 40px; }
  .pn-meet .ttl { font-size: 28px; -webkit-line-clamp: 1; } .pn-meet .info > * + * { margin-top: 8px; }
  .pn-actions button { height: 64px; }
  .pn-amb-title { font-size: 11.5vw; } .pn-amb-ring { width: 21vw; height: 21vw; }
}

/* ---- Motion ---- */
@keyframes lg-in { from { opacity: 0; } }
@keyframes lg-out { to { opacity: 0; } }
@keyframes lg-breathe { 50% { opacity: .35; } }
@keyframes lg-rise { from { transform: translateY(18px) scale(.94); opacity: 0; } }
.pn.st-busy .pn-state::before, .pn.st-checkin .pn-state::before, .pn-amb-kicker::before { animation: lg-breathe 2.4s ease-in-out infinite; }
.pn-amb-hint { animation: lg-breathe 3.2s ease-in-out infinite; }
.pn .arc { transition: stroke-dasharray .9s cubic-bezier(.32,.72,0,1); }
.pn-meet .prog i { transition: width 1s cubic-bezier(.32,.72,0,1); }
/* a change of state: the old colour fades away over the new one, and the room's name turns over */
.pn-wipe { position: absolute; left: 0; top: 0; right: 0; bottom: 0; z-index: 0; pointer-events: none; animation: lg-out .7s ease forwards; }
.pn-room.flip { animation: lg-flip .6s cubic-bezier(.2,.9,.3,1.1) both; transform-origin: 50% 60%; -webkit-backface-visibility: hidden; }
@keyframes lg-flip { from { transform: perspective(800px) rotateX(-80deg); opacity: 0; } to { transform: perspective(800px) rotateX(0); opacity: 1; } }
/* buttons give under the finger, and the main one catches the light now and then */
.pn-actions button, .pn-nearby button, .pn-sheet button { transition: transform .45s cubic-bezier(.34,1.56,.64,1); }
.pn-actions button:active, .pn-nearby button:active, .pn-sheet button:active { transform: scale(.95); transition-duration: .08s; }
.pn-actions button:not(.ghost) { position: relative; overflow: hidden; }
.pn-actions button:not(.ghost)::after { content: ""; position: absolute; left: 0; top: 0; right: 0; bottom: 0; pointer-events: none;
  background: linear-gradient(105deg, transparent 35%, rgba(255,255,255,.55) 50%, transparent 65%); background-size: 250% 100%; background-position: 130% 0;
  mix-blend-mode: soft-light; animation: lg-sheen 5s ease-in-out infinite; }
@keyframes lg-sheen { 0%, 60% { background-position: 130% 0; } 100% { background-position: -60% 0; } }
/* sheets grow out of the spot that was pressed */
.pn-sheet > div { animation: lg-pop .4s cubic-bezier(.32,.72,0,1) both; }
@keyframes lg-pop { from { transform: scale(.4); opacity: 0; } }
.pn-sheet.out > div { transform: scale(.7); opacity: 0; transition: transform .18s ease-in, opacity .18s ease-in; }
.pn-sheet .grid > button { animation: lg-rise .45s cubic-bezier(.32,.72,0,1) both; }
.pn-sheet .grid > button:nth-child(1) { animation-delay: .06s; } .pn-sheet .grid > button:nth-child(2) { animation-delay: .11s; }
.pn-sheet .grid > button:nth-child(3) { animation-delay: .16s; } .pn-sheet .grid > button:nth-child(n+4) { animation-delay: .2s; }
/* the tick draws itself (a circle of radius 44 is 277 units round, the tick is 61 long) */
.pn-done svg { animation: lg-done-pop .7s cubic-bezier(.2,1.4,.4,1) both; }
@keyframes lg-done-pop { from { transform: scale(.6); opacity: 0; } }
.pn-done circle { stroke-dasharray: 277; stroke-dashoffset: 277; animation: lg-draw .65s cubic-bezier(.65,0,.35,1) .08s forwards; }
.pn-done path { stroke-dasharray: 61; stroke-dashoffset: 61; animation: lg-draw .4s cubic-bezier(.65,0,.35,1) .55s forwards; }
@keyframes lg-draw { to { stroke-dashoffset: 0; } }
.pn-done b { animation: lg-rise .55s cubic-bezier(.32,.72,0,1) .4s both; } .pn-done span { animation: lg-rise .55s cubic-bezier(.32,.72,0,1) .5s both; }
/* the meeting card arrives, and its parts follow one after another */
.pn-meet { animation: lg-meet-in .9s cubic-bezier(.32,.72,0,1) both; }
@keyframes lg-meet-in { from { opacity: 0; transform: perspective(900px) rotateX(14deg) translateY(34px) scale(.94); } }
.pn-meet .info > * { animation: lg-rise .6s cubic-bezier(.32,.72,0,1) both; }
.pn-meet .info > :nth-child(1) { animation-delay: .18s; } .pn-meet .info > :nth-child(2) { animation-delay: .25s; }
.pn-meet .info > :nth-child(3) { animation-delay: .32s; } .pn-meet .info > :nth-child(4) { animation-delay: .39s; } .pn-meet .info > :nth-child(5) { animation-delay: .46s; }
.pn-meet .kick i { animation: lg-live 2s ease-out infinite; }
@keyframes lg-live { from { box-shadow: 0 0 0 0 rgba(255,255,255,.6); } to { box-shadow: 0 0 0 12px rgba(255,255,255,0); } }
/* a long day list turns like a drum (the script leans the rows) */
.pn-list { -webkit-perspective: 800px; perspective: 800px; } .pn-item { transform-origin: 50% 50%; }

/* Walking in: a door of light stands in the land, the view moves through it, and the panel's parts come out one after another.
   This engine cannot cut the doorway out of the picture, so the door is a lit opening drawn over it. */
.pn-gate { position: absolute; left: 0; top: 0; right: 0; bottom: 0; z-index: 30; overflow: hidden; pointer-events: none; will-change: opacity; animation: lg-gate 1.9s linear both; }
.pn-gate .view { position: absolute; left: 0; top: 0; right: 0; bottom: 0; transform-origin: 50% 53%;
  /* will-change keeps the scene as one picture that the chip only stretches; redrawing it at every size leaves gaps */
  will-change: transform; -webkit-backface-visibility: hidden; animation: lg-view 1.8s linear both; }
.pn-gate .land { position: absolute; left: 0; top: 0; right: 0; bottom: 0; background: transparent center / cover no-repeat; }
.pn-gate .door { position: absolute; left: 50%; top: 53%; width: 20vh; height: 34vh; margin: -17vh 0 0 -10vh; border: .9vh solid #fff; border-radius: 2vh; overflow: hidden;
  background-image: radial-gradient(ellipse 60% 45% at 50% 50%, rgba(255,244,214,.96), rgba(236,200,128,.5) 55%, rgba(0,0,0,.5) 100%);
  box-shadow: 0 0 2.4vh #fff, 0 0 10vh rgba(255,226,160,.85); }
.pn-gate .pool { position: absolute; left: 50%; top: 53%; width: 64vh; height: 13vh; margin: 11.5vh 0 0 -32vh; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(255,250,232,.9), rgba(255,226,160,.45) 50%, rgba(255,226,160,0)); }
/* One animation for each element: this engine stalls when an element carries two in a row. It also starts them
   most of a second late on a slow chip, so the scene is shorter than on the main panel and still ends before the
   script clears it away. */
@keyframes lg-gate { 0% { opacity: 0; } 15% { opacity: 1; } 86% { opacity: 1; } 100% { opacity: 0; } }
@keyframes lg-view { 0% { transform: scale(1.1); animation-timing-function: cubic-bezier(.32,.72,0,1); } 36% { transform: scale(1); animation-timing-function: cubic-bezier(.7,0,.2,1); } 100% { transform: scale(10); } }
.pn[data-enter] .come { animation: lg-come 1.1s cubic-bezier(.7,0,.2,1) 1.2s both; }
@keyframes lg-come { 0% { transform: scale(.06); opacity: 0; } 45% { opacity: 1; } 100% { transform: none; opacity: 1; } }

/* The host and the fort stand on the screen saver when the pictures are off (?scene=0), as on the main panel. */
.pn.scene .pn-amb-art, .pn.scene .pn-host, .pn.scene .pn-amb-light i { display: none; }
.pn-amb-light i { position: absolute; width: 70vmax; height: 70vmax; border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,.2), rgba(255,255,255,0) 62%); }
.pn-amb-light i:nth-child(1) { top: -10%; left: -10%; animation: lg-drift-a 46s ease-in-out infinite alternate; }
.pn-amb-light i:nth-child(2) { bottom: -20%; right: -15%; background: radial-gradient(circle, rgba(0,0,0,.24), rgba(0,0,0,0) 60%); animation: lg-drift-b 58s ease-in-out infinite alternate; }
.pn-amb-light i:nth-child(3) { top: 30%; left: 40%; width: 45vmax; height: 45vmax; background: radial-gradient(circle, rgba(208,178,108,.2), rgba(208,178,108,0) 60%); }
@keyframes lg-drift-a { to { transform: translate(28vw, 18vh) scale(1.15); } }
@keyframes lg-drift-b { to { transform: translate(-30vw, -14vh) scale(.9); } }
.pn-amb-art { position: absolute; bottom: 0; right: 0; height: 58%; width: auto; max-width: 52%; pointer-events: none; }
[dir="rtl"] .pn-amb-art { right: auto; left: 0; transform: scaleX(-1); }
.pn-host { position: absolute; bottom: 0; right: 5vw; height: 80%; pointer-events: none; transform-origin: 50% 100%; animation: lg-host 7s ease-in-out infinite; }
[dir="rtl"] .pn-host { right: auto; left: 5vw; }
@keyframes lg-host { 50% { transform: translateY(-1.2%) scale(1.012); } }
.pn-host img { display: block; height: 100%; width: auto; }
.pn-host .pose { transition: opacity .9s ease; }
.pn-host .pose-wave { height: 100%; position: relative; }
.pn-host .pose-soon, .pn-host .pose-quiet { position: absolute; bottom: 0; left: 50%; opacity: 0; transform: translateX(-50%); transform-origin: 0 100%; }
.pn-host .pose-soon { animation: lg-nod 5s ease-in-out infinite; }
.pn-host .pose-quiet { animation: lg-sway 6s ease-in-out infinite; }
@keyframes lg-nod { 0%, 60%, 100% { transform: translateX(-50%) rotate(0); } 70% { transform: translateX(-50%) rotate(1.4deg); } 85% { transform: translateX(-50%) rotate(-.6deg); } }
@keyframes lg-sway { 0%, 100% { transform: translateX(-50%) rotate(0); } 50% { transform: translateX(-50%) rotate(-1.2deg); } }
.pn.st-soon .pose-wave, .pn.st-checkin .pose-wave, .pn.st-busy .pose-wave { opacity: 0; }
.pn.st-soon .pose-soon, .pn.st-checkin .pose-soon, .pn.st-busy .pose-quiet { opacity: 1; }
.pn-host .hand { position: absolute; left: 0; top: 0; transform-origin: 84.9% 37.2%; animation: lg-wave 6s ease-in-out infinite; }
.pn-host .body { position: relative; }
@keyframes lg-wave { 0%, 46%, 100% { transform: rotate(0); } 8%, 24%, 40% { transform: rotate(-11deg); } 16%, 32% { transform: rotate(6deg); } }
/* with the host on the screen the words keep to their side */
.pn:not(.scene) .pn-amb-text { flex: none; max-width: 32vw; }
.pn:not(.scene) .pn-amb-title, .pn:not(.scene) .pn-amb-ring:not([hidden]) + .pn-amb-text .pn-amb-title { font-size: 5.6vw; line-height: 1; }
.pn:not(.scene) .pn-amb-sub { font-size: 2.2vw; }
.pn:not(.scene) .pn-amb-ring { width: 22vw; height: 22vw; }
.pn:not(.scene) .pn-amb-ring-c b { font-size: 3.1vw; }

/*==TONE==*/
& { color: $ink; background-color: $st; }
& #lg-tint { background: $st@.9; background: linear-gradient(100deg, $st@.95 0%, $st@.88 46%, $st@.64 100%); }
[dir="rtl"] & #lg-tint { background: linear-gradient(260deg, $st@.95 0%, $st@.88 46%, $st@.64 100%); }
& .pn-top { color: $ink2; }
& .pn-clock { color: $ink; -webkit-border-end: 1px solid $hair; }
& .pn-state, & .pn-back, & .pn-nearby button, & .pn-item.now, & .pn-notice, & .pn-empty .chips span, & .pn-amb-kicker { background: $glass; box-shadow: inset 0 0 0 1px $edge; color: $ink; }
& .pn-state::before, & .pn-amb-kicker::before, & .pn-tl .tl .now { background: $gold; }
& .pn-detail, & .pn-count .small, & .pn-nearby, & .pn-actions span, & .pn-side-h .num, & .pn-item .tm span, & .pn-item .m, & .pn-empty, & .pn-tl .tl-scale,
& .pn-qr .t-cap, & .pn-issue, & .pn-notice .m, & .pn-meet .c span, & .pn-meet .kick, & .pn-meet .prog, & .pn-meet .nx, & .pn-done span { color: $ink2; }
& .pn-empty b, & .pn-empty .k { color: $ink; }
& .pn-empty .k { color: $ink2; }
& .trk { stroke: $hair; }
& .arc { stroke: $ink; }
& .pn-actions button { background: $btn; color: $btnink; }
& .pn-actions button.ghost { background: $glass; color: $ink; box-shadow: inset 0 0 0 1px $edge; }
& .pn-side { background: $card; box-shadow: inset 0 0 0 1px $edge, 0 30px 60px rgba(0,0,0,.16); }
& .pn-item + .pn-item::before { border-top: 1px solid $hair; }
& .pn-item .ev { -webkit-border-start: 3px solid $ink; }
& .pn-item.past .ev { border-color: $hair; }
& .pn-tl .tl, & .pn-meet .prog .trk { background: $hair; }
& .pn-tl .tl .blk, & .pn-meet .prog i, & .pn-meet .kick i { background: $ink; }
& .pn-tl .tl .now { box-shadow: 0 0 0 3px $st; }
& .pn-meet { background: $card; box-shadow: inset 0 1px 0 rgba(255,255,255,.4), inset 0 0 0 1px $edge, 0 24px 50px -20px rgba(0,0,0,.5); }
& .pn-meet .av { background: $btn; color: $btnink; }
& .pn-meet .nx { border-top: 1px solid $hair; }
& .pn-done { color: $ink; background: $st@.94; }
& .pn-done circle, & .pn-done path { stroke: $ink; }
& .pn-amb { color: $ink; }
& .pn-amb-light { background: $st@.86; background: linear-gradient(180deg, $st@.78, $st@.93); }
&:not(.scene) .pn-amb-light { background: $st; }
& .pn-gate .door { background-color: $st; }
& .pn-amb-top, & .pn-amb-ring-c span, & .pn-amb-hint { color: $ink2amb; }
& .pn-amb-top .num, & .pn-amb-sub { color: $ink; }
& .pn-amb-hint::before { box-shadow: inset 0 0 0 2px $gold; }
