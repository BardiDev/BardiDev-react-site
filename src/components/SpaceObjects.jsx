import { useEffect, useId, useRef } from 'react';
import { skyOffset } from '../../shared/sky-motion.js';
import './space-objects.css';

function RingedPlanet() {
  const id = 'planet-' + useId().replace(/:/g, '');
  return <svg viewBox="7 12 138 84" focusable="false">
    <defs>
      <clipPath id={id + '-disc'}><circle cx="76" cy="54" r="37" /></clipPath>
      <radialGradient id={id + '-shade'} cx="30%" cy="24%" r="80%">
        <stop stopColor="#f4d0a6" stopOpacity=".23" /><stop offset=".49" stopColor="#433838" stopOpacity=".14" />
        <stop offset=".82" stopColor="#121e29" stopOpacity=".72" /><stop offset="1" stopColor="#101a22" stopOpacity=".97" />
      </radialGradient>
    </defs>
    <g transform="rotate(-18 76 54)">
      <ellipse cx="76" cy="54" rx="68" ry="15" fill="none" stroke="#a8866e" strokeWidth="3" />
      <ellipse cx="76" cy="54" rx="62" ry="12" fill="none" stroke="#8a7768" />
      <g clipPath={'url(#' + id + '-disc)'}>
        <circle cx="76" cy="54" r="37" fill="#b59072" />
        <path d="M37 33Q72 41 114 33M37 52Q79 61 114 50M40 77Q78 83 113 73" fill="none" stroke="#8b6a58" strokeWidth="8" />
        <path d="M37 45Q79 50 114 41M40 71Q78 76 114 65" fill="none" stroke="#d7b595" strokeWidth="4" />
        <circle cx="76" cy="54" r="37" fill={'url(#' + id + '-shade)'} />
      </g>
      <path d="M8 54a68 15 0 0 0 136 0" fill="none" stroke="#ccac8f" strokeWidth="3" />
      <path d="M14 54a62 12 0 0 0 124 0" fill="none" stroke="#aa8e76" />
    </g>
  </svg>;
}

function SpaceRock() {
  return <svg viewBox="0 0 52 42" focusable="false">
      <path fill="#77695b" d="m4 16 12-9 15-4 13 8 5 13-11 12-21 3L5 29Z" />
      <path fill="#b09577" d="m4 16 12-9 15-4-6 10-12 8Z"/><path fill="#393d3e" d="m13 21 12-8 10 8-5 8-13 10-12-10Z"/>
      <path fill="#565150" d="m35 21 9-10 5 13-11 12-8-7Z"/><path fill="#202b30" d="m12 29 7-5 4 3-3 5Z"/>
    </svg>;
}

function usePointerGravity(ref) {
  useEffect(() => {
    const sky = ref.current;
    if (!sky || sky.closest('.editor-preview-canvas')) return;
    const preference = window.matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
    let stop;
    function setup() {
      stop?.(); stop = undefined;
      if (!preference.matches) return;
      const bodies = Array.from(sky.querySelectorAll('.sky-body'), el => ({ el, x:0, y:0 }));
      let pointer = null, frame = 0, last = 0, viewHeight = 0;
      function measure() {
        viewHeight = sky.clientHeight;
        for (const body of bodies) {
          body.lane = body.el.parentNode.getBoundingClientRect();
          body.width = body.el.offsetWidth;
          body.height = body.el.offsetHeight;
        }
        pointer = null;
        paint();
      }
      function draw(now) {
        frame = 0;
        const mix = 1 - Math.exp(-Math.min(50, last ? now-last : 16) / 78);
        last = now;
        let moving = false;
        // Each anchor is fixed between viewport or language-direction changes.
        const offsets = bodies.map(b => skyOffset(b.lane, b.width, b.height, pointer, viewHeight));
        bodies.forEach((body, index) => {
          if (body.x === offsets[index].x && body.y === offsets[index].y) return;
          for (const axis of ['x', 'y']) {
            const diff = offsets[index][axis] - body[axis];
            body[axis] += Math.abs(diff) < .14 ? diff : diff * mix;
            if (Math.abs(diff) >= .14) moving = true;
          }
          body.el.style.transform = 'translate3d(' + body.x.toFixed(2) + 'px,' + body.y.toFixed(2) + 'px,0)';
        });
        if (moving) frame = requestAnimationFrame(draw);
        else last = 0;
      }
      function paint() { if (!frame) frame = requestAnimationFrame(draw); }
      function move(e) { if (e.pointerType === 'touch') return; pointer = {x:e.clientX, y:e.clientY}; paint(); }
      function reset() { pointer = null; paint(); }
      function leave(e) { if (!e.relatedTarget) reset(); }
      measure();
      const direction = new MutationObserver(measure);
      direction.observe(document.documentElement, {attributes:true, attributeFilter:['dir']});
      window.addEventListener('pointermove', move, {passive:true});
      window.addEventListener('pointerout', leave);
      window.addEventListener('resize', measure);
      window.addEventListener('blur', reset);
      stop = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerout', leave);
        window.removeEventListener('resize', measure);
        direction.disconnect();
        window.removeEventListener('blur', reset);
        cancelAnimationFrame(frame);
        bodies.forEach(({el}) => el.style.removeProperty('transform'));
      };
    }
    setup();
    if (preference.addEventListener) preference.addEventListener('change', setup);
    else preference.addListener(setup);
    return () => {
      stop?.(); stop = undefined;
      if (preference.removeEventListener) preference.removeEventListener('change', setup);
      else preference.removeListener(setup);
    };
  }, [ref]);
}

export default function SpaceObjects() {
  const ref = useRef(null);
  usePointerGravity(ref);
  return <div className="space-sky" aria-hidden="true" ref={ref}>
    <span className="sky-lane lane-giant"><span className="sky-body sky-giant"><RingedPlanet /></span></span>
    <span className="sky-lane lane-galaxy"><span className="sky-body sky-galaxy"><i /></span></span>
    <span className="sky-lane lane-rock"><span className="sky-body sky-rock"><SpaceRock /></span></span>
    <span className="sky-lane lane-rock-far"><span className="sky-body sky-rock"><SpaceRock /></span></span>
    <span className="sky-lane lane-meteor"><i className="sky-meteor" /></span>
    <span className="sky-lane lane-moon"><span className="sky-body sky-moon"><i /></span></span>
  </div>;
}
