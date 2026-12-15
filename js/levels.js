/* Level data. Edit the numbers to change difficulty. Distances are in metres.
   keeper: speed = dive speed, pace = side-to-side travel, react = seconds before he dives.
   obs: obstacles floating in the goal. x,y = centre, r = size,
        ax/ay = how far it moves sideways/up-down, sp = how fast, kind = 'drone' or 'rift'. */
(function (root) {
  const LEVELS = [
    { name: 'Cracked Ground', goals: 2, kicks: 5,
      keeper: { speed: 1.4, pace: 0.8, react: .45 }, obs: [] },
    { name: 'Shield Drones',  goals: 3, kicks: 5,
      keeper: { speed: 1.8, pace: 1.2, react: .40 },
      obs: [ { kind: 'drone', x: -1.7, y: 1.5, r: .55, ay: .12, sp: 1.5 },
             { kind: 'drone', x:  1.6, y: 0.9, r: .55, ay: .12, sp: 1.5, ph: 2 } ] },
    { name: 'Rift Goal',      goals: 3, kicks: 5,
      keeper: { speed: 2.0, pace: 1.4, react: .38 },
      obs: [ { kind: 'rift', x: 0, y: 1.2, r: .95, ax: 1.9, sp: .9 } ] },
    { name: 'Storm Strike',   goals: 3, kicks: 5, wind: 1.0,
      keeper: { speed: 2.2, pace: 1.6, react: .34 },
      obs: [ { kind: 'drone', x: -1.5, y: 1.3, r: .55, ay: .6, sp: 1.3 },
             { kind: 'drone', x:  1.5, y: 1.3, r: .55, ay: .6, sp: 1.3, ph: 3 } ] },
    { name: 'Final Doom',     goals: 4, kicks: 6, wind: 1.2,
      keeper: { speed: 2.5, pace: 1.8, react: .30 },
      obs: [ { kind: 'rift',  x: 0,    y: 1.2, r: .8,  ax: 1.8, sp: .9 },
             { kind: 'drone', x: -2.2, y: 1.9, r: .5,  ay: .3,  sp: 1.6 },
             { kind: 'drone', x:  2.2, y: 0.8, r: .5,  ay: .3,  sp: 1.6, ph: 2 } ] }
  ];
  root.LEVELS = LEVELS;
  if (typeof module !== 'undefined') module.exports = { LEVELS };
})(typeof window !== 'undefined' ? window : globalThis);
