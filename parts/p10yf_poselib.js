/* ---------- 3D pose library (3.14, 3D panel › Poses) ----------
   22 more ready poses for the 3D model, in groups (Everyday, Action, Sitting & low, Manga), added to POSES (same
   format: joint → [x, y, z] degrees, 'YXZ'; _y = body height change; _hands = hand pose of HAND_POSES, or _handL /
   _handR for one hand). The panel's pose row becomes grouped buttons, plus ⇋ Mirror (left ↔ right: poseMirror, pure)
   and ＋ Save my pose (the current pose read back from the joints, kept in prefs 'poses.v1', ✕ to delete). */
const POSE_LIB = [
  ['Everyday', {
    Wave: { armR: [0, 0, -150], forearmR: [0, 0, -35], handR: [0, 0, -10], armL: [0, 0, 6], forearmL: [-8, 0, 0], head: [0, -8, 4], _handR: 'Open' },
    'Hands on hips': { armL: [20, 0, 35], armR: [20, 0, -35], forearmL: [-100, 0, 0], forearmR: [-100, 0, 0], _hands: 'Grip' },
    'Arms crossed': { armL: [-35, -40, 10], armR: [-35, 40, -10], forearmL: [-110, 0, 0], forearmR: [-110, 0, 0], head: [4, 0, 0] },
    Thinking: { armR: [-40, 0, -10], forearmR: [-130, 0, 0], handR: [20, 0, 0], armL: [-20, -10, 12], forearmL: [0, 85, 0], head: [8, 0, -8], _handR: 'Point' },
    'Look at phone': { head: [22, 0, 0], neck: [10, 0, 0], armL: [-20, 0, 10], forearmL: [-95, 0, 0], armR: [-20, 0, -10], forearmR: [-95, 0, 0], _hands: 'Grip' },
    Shrug: { armL: [0, 0, 25], armR: [0, 0, -25], forearmL: [-80, 0, 0], forearmR: [-80, 0, 0], head: [0, 0, 8], _hands: 'Open' },
    'Point ahead': { armR: [-85, 0, -5], forearmR: [0, 0, 0], armL: [0, 0, 6], forearmL: [-8, 0, 0], spine: [0, -10, 0], _handR: 'Point' }
  }],
  ['Action', {
    Jump: { armL: [0, 0, 150], armR: [0, 0, -150], legL: [-40, 0, 0], shinL: [70, 0, 0], legR: [-20, 0, 0], shinR: [80, 0, 0], spine: [8, 0, 0], _y: 0.12, _hands: 'Open' },
    Kick: { legR: [-85, 0, 0], shinR: [0, 0, 0], legL: [5, 0, 0], armL: [-30, 0, 30], armR: [40, 0, -30], forearmL: [-60, 0, 0], spine: [12, 0, 0], _hands: 'Fist' },
    Punch: { armR: [-88, 0, 0], forearmR: [0, 0, 0], armL: [-40, 0, 15], forearmL: [-120, 0, 0], spine: [0, -25, 0], legL: [-20, 0, 0], legR: [15, 0, 0], shinR: [10, 0, 0], _hands: 'Fist' },
    'Fighting stance': { legL: [-25, 0, 8], shinL: [25, 0, 0], legR: [20, 0, -8], shinR: [30, 0, 0], armL: [-45, 0, 25], forearmL: [-110, 0, 0], armR: [-30, 0, -25], forearmR: [-120, 0, 0], spine: [0, -20, 0], _y: -0.04, _hands: 'Fist' },
    'Sword swing': { armL: [-150, 0, 10], armR: [-150, 0, -10], forearmL: [-20, 0, 0], forearmR: [-20, 0, 0], spine: [-10, 0, 0], legL: [-25, 0, 0], legR: [15, 0, 0], _hands: 'Grip' },
    Throw: { armR: [50, 0, -70], forearmR: [-80, 0, 0], armL: [-70, 0, 10], spine: [-5, -30, 0], legL: [-25, 0, 0], legR: [15, 0, 0], _handR: 'Grip' },
    Crouch: { legL: [-100, 0, 8], shinL: [130, 0, 0], legR: [-100, 0, -8], shinR: [130, 0, 0], footL: [-30, 0, 0], footR: [-30, 0, 0], spine: [25, 0, 0], armL: [-40, 0, 10], armR: [-40, 0, -10], forearmL: [-40, 0, 0], forearmR: [-40, 0, 0], _y: -0.36 }
  }],
  ['Sitting & low', {
    'Sit cross-legged': { legL: [-90, -45, 0], shinL: [140, 0, 0], legR: [-90, 45, 0], shinR: [140, 0, 0], armL: [-30, 0, 15], armR: [-30, 0, -15], forearmL: [-40, 0, 0], forearmR: [-40, 0, 0], _y: -0.82 },
    'Hug knees': { legL: [-125, 0, 0], shinL: [140, 0, 0], legR: [-125, 0, 0], shinR: [140, 0, 0], spine: [25, 0, 0], head: [10, 0, 0], armL: [-70, 0, 10], armR: [-70, 0, -10], forearmL: [0, 60, 0], forearmR: [0, -60, 0], _y: -0.72 },
    'Kneel (both)': { legL: [0, 0, 0], shinL: [95, 0, 0], legR: [0, 0, 0], shinR: [95, 0, 0], armL: [-10, 0, 8], armR: [-10, 0, -8], _y: -0.43 },
    'Sit, lean back': { legL: [-90, 0, 0], legR: [-90, 0, 0], shinL: [90, 0, 0], shinR: [90, 0, 0], spine: [-15, 0, 0], armL: [30, 0, 15], armR: [30, 0, -15], _y: -0.43 }
  }],
  ['Manga', {
    'Peace sign': { armR: [-30, 0, -60], forearmR: [-110, 0, 0], armL: [0, 0, 6], head: [0, 0, -10], spine: [0, 0, 5], _handR: 'Peace' },
    'Hero landing': { legL: [-110, 0, 10], shinL: [130, 0, 0], legR: [20, 0, -10], shinR: [110, 0, 0], armR: [-60, 0, -5], forearmR: [-10, 0, 0], armL: [40, 0, 50], spine: [40, 0, 0], head: [-30, 0, 0], _y: -0.5, _handR: 'Fist', _handL: 'Open' },
    'Dramatic point': { armR: [-70, 0, -40], forearmR: [0, 0, 0], armL: [0, 0, 20], spine: [-8, -15, 0], head: [-6, -10, 0], legL: [-15, 0, 5], _handR: 'Point' },
    'Ninja run': { legL: [-60, 0, 0], shinL: [80, 0, 0], legR: [35, 0, 0], shinR: [70, 0, 0], armL: [60, 0, 15], armR: [60, 0, -15], spine: [30, 0, 0], head: [-25, 0, 0], _hands: 'Open' }
  }]
];
for (const [, poses] of POSE_LIB) Object.assign(POSES, poses);
/* pure: a pose with left and right swapped (y and z angles change sign, so it is a true mirror) */
function poseMirror(p) {
  const out = {};
  for (const k in p) {
    if (k === '_handL') out._handR = p[k]; else if (k === '_handR') out._handL = p[k];
    else if (k[0] === '_') out[k] = p[k];
    else { const m = k.endsWith('L') ? k.slice(0, -1) + 'R' : k.endsWith('R') ? k.slice(0, -1) + 'L' : k; out[m] = [p[k][0], -p[k][1], -p[k][2]]; }
  }
  return out;
}
/* the pose the model has now, in POSES format */
function poseRead() {
  const p = {}, E = new M3.T.Euler(), r = v => Math.round(v / DEG * 10) / 10;
  for (const k of JOINT_NAMES.map(j => j[0])) { const j = M3.joints[k]; if (!j) continue; E.setFromQuaternion(j.quaternion, 'YXZ'); if (Math.abs(E.x) + Math.abs(E.y) + Math.abs(E.z) > 1e-3) p[k] = [r(E.x), r(E.y), r(E.z)]; }
  if (M3.root && M3.root.position.y) p._y = M3.root.position.y / (M3.heightScale || 1);
  return p;
}
const myPoses = () => prefs.json('poses.v1', {}) || {};
function poseApplyObj(p, name) { POSES['__tmp'] = p; applyPose('__tmp'); delete POSES['__tmp']; if (name) M3.poseName = name; }
function poseRender() {
  const box = $('#m3dPoses'); if (!box) return;
  const btn = (label, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = fn; if (cls) b.className = cls; return b; };
  box.innerHTML = '';
  const head = t => { const h = document.createElement('div'); h.className = 'posegrp'; h.textContent = t; box.appendChild(h); };
  head('Basic');
  ['Stand', 'T-pose', 'A-pose', 'Sit', 'Walk', 'Run', 'Reach up', 'Kneel'].forEach(n => box.appendChild(btn(n, () => { applyPose(n); M3.poseName = n; })));
  for (const [g, poses] of POSE_LIB) { head(g); for (const n in poses) box.appendChild(btn(n, () => { applyPose(n); M3.poseName = n; })); }
  const mine = myPoses();
  if (Object.keys(mine).length) { head('My poses'); for (const n in mine) { box.appendChild(btn(n, () => poseApplyObj(mine[n], n))); box.appendChild(btn('✕', () => { const m = myPoses(); delete m[n]; prefs.setJson('poses.v1', m); poseRender(); }, 'posedel')); } }
  const tools = document.createElement('div'); tools.className = 'posetools';
  tools.appendChild(btn('⇋ Mirror pose', () => { if (M3.root) poseApplyObj(poseMirror(poseRead())); }));
  tools.appendChild(btn('＋ Save my pose', () => {
    if (!M3.root) return;
    const name = (prompt('Name of this pose:', 'My pose ' + (Object.keys(myPoses()).length + 1)) || '').trim(); if (!name) return;
    const m = myPoses(); m[name] = poseRead(); prefs.setJson('poses.v1', m); poseRender(); toast('Pose saved: "' + name + '"');
  }));
  box.appendChild(tools);
}
function installPoseLib() {
  // one hand at a time: _handL / _handR (applyPose itself only knows _hands, for both)
  const a0 = applyPose; applyPose = function (name) {
    const out = a0.apply(this, arguments), p = POSES[name];
    if (p && typeof hasFingers === 'function' && hasFingers()) for (const [k, s] of [['_handL', 'L'], ['_handR', 'R']]) { const hp = HAND_POSES[p[k]]; if (hp) { for (const f in hp) setCurl(f, s, hp[f]); render3D(); } }
    return out;
  };
  const b0 = build3DPanel; build3DPanel = function () { const out = b0.apply(this, arguments); poseRender(); return out; };
}
