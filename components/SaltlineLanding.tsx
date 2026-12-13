'use client';

import React, { useEffect, useRef } from 'react';

const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const H = (file: string, w: number) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(CDN + file)}&w=${w}&q=85`;

const ASSETS = {
  plate: H('hf_20261211_091429_cd32b187-b886-487e-a3bd-445c4f4c09cf.png', 2560),
  gallery: H('hf_20261211_091400_d96c2f2d-88e6-4e09-8dca-34af356060e3.png', 1600),
  process: H('hf_20261211_091403_907c1310-d2e2-4d83-9f67-623cd096170e.png', 1600),
  band: H('hf_20261211_091407_3a5e19ff-1859-45a5-9215-a92b39bdf22b.png', 2560),
  clip: CDN + 'hf_20261211_103652_486a9bb0-be56-46eb-802b-06dc5a156977.mp4',
};

const PROJECTS = [
  {
    t1: 'Cliff',
    t2: 'House',
    val: 2140000,
    txt: 'A modern coastal villa with panoramic sea views, natural textures and seamless indoor-outdoor living on a dramatic clifftop site.',
    cell: [0, 0] as const,
  },
  {
    t1: 'Sun',
    t2: 'Terrace',
    val: 3480000,
    txt: 'A low limestone house stepping down the headland, built around an infinity pool that faces the evening sun.',
    cell: [1, 0] as const,
  },
  {
    t1: 'Olive',
    t2: 'Steps',
    val: 1760000,
    txt: 'Two stacked whitewashed floors with deep shaded balconies, set among old olive trees and dry-stone terraces.',
    cell: [0, 1] as const,
  },
  {
    t1: 'Cypress',
    t2: 'Court',
    val: 1290000,
    txt: 'A quiet courtyard villa with blue-grey shutters and hand-laid stone walls, restored and extended for a family.',
    cell: [1, 1] as const,
  },
];

const STAGES = [
  {
    badge: '01',
    label: 'Stage / Design',
    h1: 'It starts on paper,',
    h2: 'not on the cliff.',
    p: 'Surveys, structure and permits come first. We draw the house around the rock, the wind and the view before a single stake goes in.',
    list: ['Site survey', 'Design & permits', 'Fixed price'],
    cell: [0, 0] as const,
    cap: ['Cliff House', 'Site survey 2022'] as const,
  },
  {
    badge: '02',
    label: 'Stage / Structure',
    h1: 'We get the bones',
    h2: 'right first.',
    p: 'Foundations anchored into the limestone, a concrete frame poured in stages and inspected at every floor.',
    list: ['Foundations', 'Concrete frame', 'Roof & shell'],
    cell: [1, 0] as const,
    cap: ['Cliff House', 'Shell complete 2023'] as const,
  },
  {
    badge: '03',
    label: 'Stage / Build',
    h1: 'From foundation',
    h2: 'to final detail.',
    p: 'We manage every stage with precision and care — from site preparation and structural work to finishes that bring your home to life.',
    list: ['Structure & shell', 'Interiors & finishes', 'Final handover'],
    cell: [0, 1] as const,
    cap: ['Cliff House', 'Completed 2024'] as const,
  },
  {
    badge: '04',
    label: 'Stage / Handover',
    h1: 'Done means',
    h2: 'signed off.',
    p: 'Snagging closed, certificates filed, keys handed over — and a ten-year structural warranty that starts the day you move in.',
    list: ['Snagging & sign-off', 'Certificates & docs', 'Warranty & aftercare'],
    cell: [1, 1] as const,
    cap: ['Cliff House', 'Handed over 2024'] as const,
  },
];

const SCRAMBLE_CHARS = '!<>-_\\/[]{}*=+?^#ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const CELL = 0.494;
const PITCH = 0.506;

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smoothstep = (x: number) => x * x * (3 - 2 * x);
const easeIO = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const isSmallViewport = () =>
  window.innerWidth <= 820 || window.innerHeight > window.innerWidth;

function applyCrop(el: HTMLElement, sheetUrl: string, col: number, row: number) {
  const w = el.clientWidth;
  const h = el.clientHeight;
  if (!w || !h) return;
  const S = Math.max(w, h) / CELL;
  el.style.backgroundImage = `url("${sheetUrl}")`;
  el.style.backgroundSize = `${S}px ${S}px`;
  el.style.backgroundPosition = `${-(col * PITCH * S) - (S * CELL - w) / 2}px ${-(row * PITCH * S) - (S * CELL - h) / 2}px`;
  el.style.backgroundRepeat = 'no-repeat';
}

function SplitText({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, idx) => (
        <span key={idx} className="ch">
          {ch}
        </span>
      ))}
    </>
  );
}

declare global {
  interface Window {
    Lenis?: new (opts: { lerp?: number; wheelMultiplier?: number }) => {
      raf: (now: number) => void;
      scrollTo: (target: number | HTMLElement, opts?: { duration?: number }) => void;
      destroy?: () => void;
    };
  }
}

export default function SaltlineLanding() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    const onBeforeUnload = () => window.scrollTo(0, 0);
    window.addEventListener('beforeunload', onBeforeUnload);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let destroyed = false;

    const heroEl = root.querySelector('#hero') as HTMLElement;
    const heroPlate = root.querySelector('#heroPlate') as HTMLImageElement;
    const heroCv = root.querySelector('#heroCv') as HTMLCanvasElement;
    const heroCtx = heroCv.getContext('2d')!;
    const scrimL = root.querySelector('.scrimL') as HTMLElement;
    const copyA = root.querySelector('.copyA') as HTMLElement;
    const copyB = root.querySelector('.copyB') as HTMLElement;
    const cells = root.querySelector('#cells') as HTMLCanvasElement;
    const cellsCtx = cells.getContext('2d')!;

    const galleryEl = root.querySelector('#gallery') as HTMLElement;
    const gProg = root.querySelector('#gProg') as HTMLElement;
    const gPrev = root.querySelector('#gPrev') as HTMLButtonElement;
    const gNext = root.querySelector('#gNext') as HTMLButtonElement;

    const processEl = root.querySelector('#process') as HTMLElement;
    const pCard = root.querySelector('#pCard') as HTMLElement;
    const pCap = root.querySelector('#pCap') as HTMLElement;

    const bandEl = root.querySelector('#band') as HTMLElement;
    const bandImg = root.querySelector('#bandImg') as HTMLElement;
    const bandWash = root.querySelector('#bandWash') as HTMLElement;

    bandImg.style.backgroundImage = `url("${ASSETS.band}")`;

    const slideNodes = Array.from(root.querySelectorAll('#gTrack .slide')).map(
      (slide, i) => ({
        slide: slide as HTMLElement,
        txt: slide.querySelector('.txt') as HTMLElement,
        h3: slide.querySelector('h3') as HTMLElement,
        ln1: slide.querySelector('.ln1') as HTMLElement,
        ln2: slide.querySelector('.ln2') as HTMLElement,
        valEl: slide.querySelector('.val') as HTMLElement,
        card: slide.querySelector('.card') as HTMLElement,
        cell: PROJECTS[i].cell,
        t1: PROJECTS[i].t1.toUpperCase(),
        t2: PROJECTS[i].t2.toUpperCase(),
        valTarget: '€' + PROJECTS[i].val.toLocaleString('en-US'),
      })
    );

    const pStageEls = Array.from(root.querySelectorAll('#pStages .stage')) as HTMLElement[];

    // Ensure initial base layer exists in process card
    pCard.querySelectorAll('.lay').forEach((n) => n.remove());
    const initLayer = document.createElement('div');
    initLayer.className = 'lay';
    initLayer.dataset.col = '0';
    initLayer.dataset.row = '0';
    pCard.insertBefore(initLayer, pCap);

    function layoutSheets() {
      slideNodes.forEach((s) => applyCrop(s.card, ASSETS.gallery, s.cell[0], s.cell[1]));
      pCard.querySelectorAll('.lay').forEach((lay) => {
        const el = lay as HTMLElement;
        applyCrop(el, ASSETS.process, Number(el.dataset.col), Number(el.dataset.row));
      });
    }
    layoutSheets();

    // Character blur timers
    const blockTimers = new WeakMap<HTMLElement, number[]>();
    const allTimeouts: number[] = [];
    const safeTimeout = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!destroyed) fn();
      }, ms);
      allTimeouts.push(id);
      return id;
    };

    function charsIn(block: HTMLElement, on: boolean) {
      const prev = blockTimers.get(block);
      if (prev) prev.forEach((id) => clearTimeout(id));
      if (!on) {
        blockTimers.set(block, []);
        block.querySelectorAll('.ch, .fadeup').forEach((el) => el.classList.remove('in'));
        return;
      }
      const timers: number[] = [];
      const lines = block.querySelectorAll('.l1, .l2');
      lines.forEach((line, li) => {
        const chs = line.querySelectorAll('.ch');
        chs.forEach((el, i) => {
          timers.push(safeTimeout(() => el.classList.add('in'), li * 30 + i * 8));
        });
      });
      block.querySelectorAll('.fadeup').forEach((el, k) => {
        timers.push(safeTimeout(() => el.classList.add('in'), 120 + k * 120));
      });
      blockTimers.set(block, timers);
    }

    // Proof, Process & Band reveal observer
    root
      .querySelectorAll('#proof .fadeup, #process .fadeup, #band .fadeup')
      .forEach((el) => {
        const htmlEl = el as HTMLElement;
        if (htmlEl.closest('.stats') && htmlEl.parentElement) {
          const idx = Array.prototype.indexOf.call(htmlEl.parentElement.children, htmlEl);
          htmlEl.style.transitionDelay = idx * 0.08 + 0.15 + 's';
        } else {
          htmlEl.style.transitionDelay = '0.1s';
        }
      });

    let io: IntersectionObserver | null = null;
    if (!reduced) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              io?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      root
        .querySelectorAll(
          '#proof .rv, #proof .fadeup, #process .rv, #process .fadeup, #band .rv, #band .fadeup'
        )
        .forEach((el) => io?.observe(el));
    } else {
      root.querySelectorAll('.rv, .fadeup, .ch').forEach((el) => el.classList.add('in'));
    }

    // Vertical bar load reveal
    let introDone = reduced;
    let cellsStarted = false;
    let cellsRaf = 0;

    function drawCells(ms: number) {
      const W = window.innerWidth;
      const Hh = window.innerHeight;
      if (cells.width !== W || cells.height !== Hh) {
        cells.width = W;
        cells.height = Hh;
      }
      const GC = isSmallViewport() ? 5 : 10;
      const STAG = isSmallViewport() ? 90 : 52;
      const BAR = 280;
      cellsCtx.clearRect(0, 0, W, Hh);
      cellsCtx.fillStyle = '#F4EDE4';
      for (let c = 0; c < GC; c++) {
        const p = easeIO(clamp((ms - c * STAG) / BAR));
        if (p < 1) {
          const x0 = Math.round((c * W) / GC);
          const x1 = Math.round(((c + 1) * W) / GC);
          const y0 = Math.round(p * Hh);
          cellsCtx.fillRect(x0, y0, x1 - x0, Hh - y0);
        }
      }
    }

    if (reduced) {
      cells.style.display = 'none';
    } else {
      drawCells(0);
      const startIntro = () => {
        if (cellsStarted || destroyed) return;
        cellsStarted = true;
        const GC = isSmallViewport() ? 5 : 10;
        const STAG = isSmallViewport() ? 90 : 52;
        const BAR = 280;
        const DUR = (GC - 1) * STAG + BAR;
        safeTimeout(() => {
          const t0 = performance.now();
          function step(now: number) {
            if (destroyed) return;
            const ms = now - t0;
            drawCells(ms);
            if (ms < DUR) cellsRaf = requestAnimationFrame(step);
          }
          cellsRaf = requestAnimationFrame(step);
        }, 150);
        safeTimeout(() => {
          introDone = true;
        }, 150 + DUR - 250);
        safeTimeout(() => {
          cells.style.display = 'none';
        }, 150 + DUR + 100);
      };
      if (heroPlate.complete && heroPlate.naturalWidth > 0) startIntro();
      else {
        heroPlate.addEventListener('load', startIntro, { once: true });
        heroPlate.addEventListener('error', startIntro, { once: true });
        safeTimeout(startIntro, 2500);
      }
    }

    // Worker decode pipeline + LRU ImageBitmap cache
    const build = {
      slots: [] as Blob[],
      avail: 0,
      ready: false,
      done: false,
    };

    const bmpCache = new Map<number, ImageBitmap>();
    const inFlightBmps = new Set<number>();
    const wantQueue: number[] = [];
    let onScreenIndices = new Set<number>();

    const maxCache = () => (isSmallViewport() ? 48 : 96);

    function touchBmp(idx: number): ImageBitmap | null {
      const v = bmpCache.get(idx);
      if (!v) return null;
      bmpCache.delete(idx);
      bmpCache.set(idx, v);
      return v;
    }

    function evictCache() {
      const cap = maxCache();
      while (bmpCache.size > cap) {
        const oldestKey = bmpCache.keys().next().value as number;
        if (onScreenIndices.has(oldestKey)) {
          const val = bmpCache.get(oldestKey)!;
          bmpCache.delete(oldestKey);
          bmpCache.set(oldestKey, val);
          if (bmpCache.size <= onScreenIndices.size + 2) break;
          continue;
        }
        const bmp = bmpCache.get(oldestKey)!;
        bmpCache.delete(oldestKey);
        try {
          bmp.close();
        } catch (_) {}
      }
    }

    function queueDecodeBitmap(idx: number) {
      if (destroyed || idx < 0 || idx >= build.avail) return;
      if (bmpCache.has(idx) || inFlightBmps.has(idx)) return;
      if (inFlightBmps.size >= 6) {
        if (!wantQueue.includes(idx)) wantQueue.push(idx);
        return;
      }
      const blob = build.slots[idx];
      if (!blob) return;
      inFlightBmps.add(idx);
      createImageBitmap(blob)
        .then((bmp) => {
          inFlightBmps.delete(idx);
          if (destroyed) {
            try {
              bmp.close();
            } catch (_) {}
            return;
          }
          bmpCache.set(idx, bmp);
          evictCache();
          while (inFlightBmps.size < 6 && wantQueue.length > 0) {
            queueDecodeBitmap(wantQueue.shift()!);
          }
        })
        .catch(() => {
          inFlightBmps.delete(idx);
          while (inFlightBmps.size < 6 && wantQueue.length > 0) {
            queueDecodeBitmap(wantQueue.shift()!);
          }
        });
    }

    function maintainPrefetch(shownFrame: number, targetFrame: number) {
      const ahead = isSmallViewport() ? 16 : 30;
      const wants: number[] = [shownFrame];
      const dir = targetFrame >= shownFrame ? 1 : -1;
      for (
        let f = shownFrame + dir;
        dir > 0 ? f <= targetFrame : f >= targetFrame;
        f += dir
      ) {
        wants.push(f);
      }
      for (let k = 1; k <= ahead; k++) wants.push(targetFrame + dir * k);
      for (let b = 1; b <= 3; b++) wants.push(shownFrame - b);
      wantQueue.length = 0;
      for (const idx of wants) {
        if (idx >= 0 && idx < build.avail && !bmpCache.has(idx) && !inFlightBmps.has(idx)) {
          queueDecodeBitmap(idx);
        }
      }
    }

    let worker: Worker | null = null;
    let encBlobUrl = '';
    let decBlobUrl = '';

    if ('VideoDecoder' in window) {
      const encCode = `
        let cvs, ctx;
        self.onmessage = async (e) => {
          const { idx, bmp, w, h } = e.data;
          try {
            if (!cvs || cvs.width !== w || cvs.height !== h) {
              cvs = new OffscreenCanvas(w, h);
              ctx = cvs.getContext('2d');
            }
            ctx.drawImage(bmp, 0, 0, w, h);
            bmp.close();
            const blob = await cvs.convertToBlob({ type: 'image/jpeg', quality: 0.88 });
            self.postMessage({ idx, blob });
          } catch (err) {
            self.postMessage({ idx, err: String(err) });
          }
        };
      `;
      encBlobUrl = URL.createObjectURL(new Blob([encCode], { type: 'application/javascript' }));

      const decCode = `
        importScripts('https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js');
        let encW = 1600, encH = 900;
        const encoders = [];
        let inFlight = 0;
        let outIdx = 0;
        let nextFeed = 0;
        let sampleQueue = [];
        let decodingDone = false;
        let streamEnded = false;
        let decoder = null;

        function tryPostDone() {
          if (decodingDone && inFlight === 0) {
            self.postMessage({ done: true, total: outIdx });
          }
        }

        self.onmessage = async (e) => {
          const { clipUrl, encBlobUrl, w, h } = e.data;
          encW = w;
          encH = h;
          for (let i = 0; i < 4; i++) {
            const ew = new Worker(encBlobUrl);
            ew.onmessage = (ev) => {
              inFlight--;
              if (ev.data.blob) self.postMessage({ idx: ev.data.idx, blob: ev.data.blob });
              pump();
              tryPostDone();
            };
            encoders.push(ew);
          }

          const mp4 = MP4Box.createFile();
          let trackId = null;

          function pump() {
            if (!decoder) return;
            while (nextFeed < sampleQueue.length && inFlight < 16 && decoder.decodeQueueSize <= 6) {
              const s = sampleQueue[nextFeed++];
              const chunk = new EncodedVideoChunk({
                type: s.is_sync ? 'key' : 'delta',
                timestamp: (s.cts * 1e6) / s.timescale,
                duration: (s.duration * 1e6) / s.timescale,
                data: s.data
              });
              decoder.decode(chunk);
            }
            if (streamEnded && nextFeed >= sampleQueue.length && !decodingDone) {
              decodingDone = true;
              decoder.flush().then(() => tryPostDone()).catch(() => tryPostDone());
            }
          }

          mp4.onReady = (info) => {
            const track = info.videoTracks[0];
            if (!track) {
              self.postMessage({ err: 'No video track' });
              return;
            }
            trackId = track.id;
            let description;
            const trak = mp4.getTrackById(trackId);
            for (const entry of trak.mdia.minf.stbl.stsd.entries) {
              const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
              if (box) {
                const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
                box.write(stream);
                description = new Uint8Array(stream.buffer, 8);
                break;
              }
            }
            decoder = new VideoDecoder({
              output: async (frame) => {
                const idx = outIdx++;
                inFlight++;
                try {
                  const bmp = await createImageBitmap(frame);
                  frame.close();
                  encoders[idx % 4].postMessage({ idx, bmp, w: encW, h: encH }, [bmp]);
                } catch (err) {
                  try { frame.close(); } catch (_) {}
                  inFlight--;
                  pump();
                  tryPostDone();
                }
              },
              error: (err) => self.postMessage({ err: String(err) })
            });
            decoder.ondequeue = () => pump();
            decoder.configure({
              codec: track.codec,
              codedWidth: track.video.width,
              codedHeight: track.video.height,
              description
            });
            mp4.setExtractionOptions(trackId, null, { nbSamples: 300 });
            mp4.start();
          };

          mp4.onSamples = (id, user, samples) => {
            for (let i = 0; i < samples.length; i++) sampleQueue.push(samples[i]);
            pump();
          };

          mp4.onError = (err) => self.postMessage({ err: String(err) });

          try {
            const res = await fetch(clipUrl, { mode: 'cors' });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const reader = res.body.getReader();
            let offset = 0;
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              const buf = value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
              buf.fileStart = offset;
              offset += buf.byteLength;
              mp4.appendBuffer(buf);
            }
            mp4.flush();
            streamEnded = true;
            pump();
          } catch (err) {
            self.postMessage({ err: String(err) });
          }
        };
      `;
      decBlobUrl = URL.createObjectURL(new Blob([decCode], { type: 'application/javascript' }));
      worker = new Worker(decBlobUrl);
      let warmed60 = false;
      worker.onmessage = (e) => {
        if (destroyed) return;
        const d = e.data;
        if (d.err || d.done) {
          build.done = true;
          return;
        }
        build.slots[d.idx] = d.blob;
        while (build.slots[build.avail]) build.avail++;
        if (build.avail > 4) build.ready = true;
        if (!warmed60 && build.avail >= 60) {
          warmed60 = true;
          for (let i = 0; i < 60; i++) queueDecodeBitmap(i);
        }
      };
      worker.postMessage({
        clipUrl: ASSETS.clip,
        encBlobUrl,
        w: isSmallViewport() ? 1280 : 1600,
        h: isSmallViewport() ? 720 : 900,
      });
    } else {
      build.done = true;
    }

    // Hero scrub loop
    let tShow = 0;
    let lastNow = performance.now();
    let lastDrawSig = '';
    let copyAState: boolean | null = null;
    let copyBState = false;
    let canvasShown = false;

    function heroFrame(now: number) {
      const dt = clamp((now - lastNow) / 1000, 0, 0.05);
      lastNow = now;

      const rect = heroEl.getBoundingClientRect();
      const maxScroll = Math.max(1, heroEl.offsetHeight - window.innerHeight);
      const raw = clamp(-rect.top / maxScroll);
      const heroP = clamp(raw / 0.82);

      const aOp = 1 - clamp((heroP - 0.47) / 0.09);
      copyA.style.opacity = String(aOp);
      copyA.style.filter = aOp < 1 ? `blur(${((1 - aOp) * 6).toFixed(2)}px)` : 'none';
      copyA.style.pointerEvents = aOp < 0.05 ? 'none' : 'auto';

      if (!reduced) {
        if (introDone && heroP < 0.44 && copyAState !== true) {
          copyAState = true;
          charsIn(copyA, true);
        } else if (heroP > 0.56 && copyAState !== false) {
          copyAState = false;
          charsIn(copyA, false);
        }

        if (heroP > 0.58 && !copyBState) {
          copyBState = true;
          copyB.classList.add('on');
          charsIn(copyB, true);
        } else if (heroP <= 0.58 && copyBState) {
          copyBState = false;
          copyB.classList.remove('on');
          charsIn(copyB, false);
        }
      } else {
        copyB.classList.toggle('on', heroP > 0.58);
      }

      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const tTarget =
        heroP < 0.42
          ? 6.0 * (heroP / 0.42)
          : 6.0 + 2.6 * ((heroP - 0.42) / 0.58);

      const tAvail = build.done ? 99 : Math.max(0, (build.avail - 2) / 25);
      const tGoal = Math.min(tTarget, tAvail);

      const step = (tGoal - tShow) * (1 - Math.exp(-9 * dt));
      const clampedStep = clamp(step, -4 * dt, 4 * dt);
      tShow = Math.abs(tGoal - tShow) < 0.002 ? tGoal : tShow + clampedStep;

      const scOp = 1 - clamp((tShow - 1.2) / 2);
      scrimL.style.opacity = String(scOp);
      scrimL.style.visibility = scOp <= 0 ? 'hidden' : 'visible';

      if (!build.ready) return;

      const f = clamp(tShow * 25, 0, Math.max(0, build.avail - 1));
      const f0 = Math.floor(f);
      const f1 = Math.min(f0 + 1, build.avail - 1);
      const mix = f - f0;
      const mixBucket = Math.round(mix * 64);

      const travel = smoothstep(clamp((tShow - 6.0) / (8.6 - 6.0 - 0.6)));
      const ax = isSmallViewport() ? 0.76 - 0.5 * travel : 0.72;

      const targetF = Math.round(clamp(tTarget * 25, 0, Math.max(0, build.avail - 1)));
      maintainPrefetch(f0, targetF);

      const cw = heroCv.clientWidth;
      const ch = heroCv.clientHeight;
      if (!cw || !ch) return;
      if (heroCv.width !== cw || heroCv.height !== ch) {
        heroCv.width = cw;
        heroCv.height = ch;
        lastDrawSig = '';
      }

      const sig = `${f0}:${mixBucket}:${ax.toFixed(3)}:${cw}x${ch}`;
      if (sig !== lastDrawSig) {
        const b0 = touchBmp(f0);
        if (b0) {
          const b1 = f1 !== f0 ? touchBmp(f1) : null;
          onScreenIndices = new Set([f0, f1]);

          const sw = b0.width;
          const sh = b0.height;
          const sc = Math.max(cw / sw, ch / sh);
          const dw = sw * sc;
          const dh = sh * sc;
          const dx = (cw - dw) * ax;
          const dy = (ch - dh) * 0.5;

          heroCtx.globalAlpha = 1;
          heroCtx.drawImage(b0, dx, dy, dw, dh);
          if (b1 && mix > 0.001) {
            heroCtx.globalAlpha = mix;
            heroCtx.drawImage(b1, dx, dy, dw, dh);
            heroCtx.globalAlpha = 1;
          }
          lastDrawSig = sig;
          if (!canvasShown && tShow > 0.02) {
            canvasShown = true;
            heroCv.style.opacity = '1';
            heroPlate.style.visibility = 'hidden';
          }
        }
      }
      if (canvasShown && tShow <= 0.02) {
        canvasShown = false;
        heroCv.style.opacity = '0';
        heroPlate.style.visibility = 'visible';
      }
    }

    // Gallery frame
    let activeSlide = -1;
    let scrambleRAF = 0;

    function triggerSlideAnim(s: (typeof slideNodes)[number]) {
      if (scrambleRAF) cancelAnimationFrame(scrambleRAF);
      const t0 = performance.now();
      const total1 = s.t1.length;
      const total2 = s.t2.length;
      const valStr = s.valTarget;

      function run(now: number) {
        if (destroyed) return;
        const elapsed = now - t0;
        const kText = clamp(elapsed / 340);
        const kVal = clamp(elapsed / 1000);

        const renderLine = (orig: string, total: number) => {
          let html = '';
          for (let n = 0; n < total; n++) {
            if (n / total < kText * 1.15 - 0.1 || kText >= 1) {
              html += orig[n];
            } else {
              const rnd = SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
              html += `<span style="opacity:.55">${rnd}</span>`;
            }
          }
          return html;
        };

        s.ln1.innerHTML = renderLine(s.t1, total1);
        s.ln2.innerHTML = renderLine(s.t2, total2);
        s.h3.style.textShadow =
          kText < 1
            ? `${((1 - kText) * 3).toFixed(2)}px 0 rgba(242,238,232,.35)`
            : 'none';

        let vOut = '';
        for (let i = 0; i < valStr.length; i++) {
          const ch = valStr[i];
          if (!/\d/.test(ch) || i / 12 < kVal || kVal >= 1) vOut += ch;
          else vOut += Math.floor(Math.random() * 10);
        }
        s.valEl.textContent = vOut;

        if (kText < 1 || kVal < 1) {
          scrambleRAF = requestAnimationFrame(run);
        } else {
          s.ln1.textContent = s.t1;
          s.ln2.textContent = s.t2;
          s.h3.style.textShadow = 'none';
          s.valEl.textContent = valStr;
        }
      }
      scrambleRAF = requestAnimationFrame(run);
    }

    function sizeGallery() {
      const W = window.innerWidth;
      const Hh = window.innerHeight;
      const pitch = isSmallViewport() ? W : W * 0.8;
      const travel = pitch * 3;
      const totalH = isSmallViewport()
        ? Math.round((Hh + travel) * 1.1)
        : Math.round(Hh + travel);
      galleryEl.style.height = totalH + 'px';
      return { W, Hh, pitch, travel, totalH };
    }
    let gGeom = sizeGallery();

    function galleryFrame() {
      const rect = galleryEl.getBoundingClientRect();
      const { W, Hh, pitch, travel, totalH } = gGeom;
      if (rect.bottom < 0 || rect.top > Hh) return;

      const denom = Math.max(1, totalH - Hh);
      const p = clamp(-rect.top / denom);
      const x = -p * travel;
      gProg.style.width = (p * 100).toFixed(2) + '%';

      const rest = isSmallViewport() ? W * 0.5 : W * 0.63;
      slideNodes.forEach((s, i) => {
        const sx = i * pitch + x;
        s.slide.style.transform = `translate3d(${sx.toFixed(2)}px, 0, 0)`;

        const cr = s.card.getBoundingClientRect();
        const cl = cr.left + cr.width * 0.5;
        const d = (cl - rest) / W;
        const rot = clamp(d < 0 ? d * 120 : d * 70, -62, 32);
        s.card.style.transformOrigin = d < 0 ? '100% 50%' : '0% 50%';
        s.card.style.transform = `perspective(${(W * 0.9).toFixed(1)}px) rotateY(${rot.toFixed(2)}deg)`;

        const txtOp = clamp(1 - Math.abs(sx / pitch) * 1.1, 0.12, 1);
        s.txt.style.opacity = txtOp.toFixed(3);
      });

      if (rect.top <= Hh * 0.5 && rect.bottom >= Hh * 0.5) {
        const idx = Math.round(p * 3);
        if (idx !== activeSlide) {
          activeSlide = idx;
          if (!reduced) triggerSlideAnim(slideNodes[idx]);
        }
      }
    }

    // Lenis
    let lenis: InstanceType<NonNullable<Window['Lenis']>> | null = null;
    let lenisScript: HTMLScriptElement | null = null;
    if (!reduced) {
      if (window.Lenis) {
        lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1 });
      } else {
        lenisScript = document.createElement('script');
        lenisScript.src = 'https://unpkg.com/lenis@1.1.13/dist/lenis.min.js';
        lenisScript.onload = () => {
          if (!destroyed && window.Lenis) {
            lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1 });
          }
        };
        document.head.appendChild(lenisScript);
      }
    }

    function scrollToSlide(targetIdx: number) {
      const idx = clamp(targetIdx, 0, 3);
      const topDoc = galleryEl.getBoundingClientRect().top + window.scrollY;
      const denom = Math.max(1, gGeom.totalH - window.innerHeight);
      const y = topDoc + denom * (idx / 3);
      if (lenis && !reduced) lenis.scrollTo(y, { duration: 1.1 });
      else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    }
    const onPrev = () => scrollToSlide((activeSlide >= 0 ? activeSlide : 0) - 1);
    const onNext = () => scrollToSlide((activeSlide >= 0 ? activeSlide : 0) + 1);
    gPrev.addEventListener('click', onPrev);
    gNext.addEventListener('click', onNext);

    // Process wipe
    let activeStage = 0;
    function switchProcessStage(idx: number) {
      const st = STAGES[idx];
      pCap.innerHTML = `${st.cap[0]}<br>${st.cap[1]}`;
      const wipe = document.createElement('div');
      wipe.className = 'lay wipe';
      wipe.dataset.col = String(st.cell[0]);
      wipe.dataset.row = String(st.cell[1]);
      pCard.insertBefore(wipe, pCap);
      applyCrop(wipe, ASSETS.process, st.cell[0], st.cell[1]);

      requestAnimationFrame(() => {
        if (destroyed) return;
        requestAnimationFrame(() => {
          if (!destroyed) wipe.classList.add('go');
        });
      });

      safeTimeout(() => {
        const lays = pCard.querySelectorAll('.lay');
        for (let i = 0; i < lays.length - 1; i++) {
          if (lays[i] !== wipe) lays[i].remove();
        }
      }, 420);
    }

    function processFrame() {
      const rect = processEl.getBoundingClientRect();
      const Hh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > Hh) return;

      const ref = Hh * 0.5;
      let best = 0;
      let bestDist = Infinity;
      const isMob = isSmallViewport();
      pStageEls.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const center = isMob ? r.top + 0.7 * Hh : r.top + r.height * 0.5;
        const dist = Math.abs(center - ref);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      if (best !== activeStage) {
        activeStage = best;
        switchProcessStage(best);
      }
    }

    function bandFrame() {
      const rect = bandEl.getBoundingClientRect();
      const Hh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > Hh) return;
      bandImg.style.transform = `translate3d(0, ${(rect.top * 0.05).toFixed(2)}px, 0)`;
      const wOp = 0.55 * (1 - clamp((Hh - rect.top) / (Hh * 0.75)));
      bandWash.style.opacity = wOp.toFixed(3);
    }

    // Hash links
    const anchorCleanups: Array<() => void> = [];
    root.querySelectorAll('a[href^="#"]').forEach((a) => {
      const handler = (e: Event) => {
        const href = a.getAttribute('href');
        if (!href) return;
        const target = root.querySelector(href) as HTMLElement | null;
        if (!target) return;
        e.preventDefault();
        if (lenis && !reduced) lenis.scrollTo(target, { duration: 1.1 });
        else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      };
      a.addEventListener('click', handler);
      anchorCleanups.push(() => a.removeEventListener('click', handler));
    });

    const onResize = () => {
      gGeom = sizeGallery();
      layoutSheets();
      lastDrawSig = '';
      if (!reduced && !cellsStarted && cells.style.display !== 'none') drawCells(0);
    };
    window.addEventListener('resize', onResize);

    // Master loop
    let masterRaf = 0;
    function tick(now: number) {
      if (destroyed) return;
      try {
        if (lenis) lenis.raf(now);
      } catch (_) {}
      try {
        heroFrame(now);
      } catch (_) {}
      try {
        galleryFrame();
      } catch (_) {}
      try {
        processFrame();
      } catch (_) {}
      try {
        bandFrame();
      } catch (_) {}
      masterRaf = requestAnimationFrame(tick);
    }
    masterRaf = requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      cancelAnimationFrame(masterRaf);
      cancelAnimationFrame(cellsRaf);
      cancelAnimationFrame(scrambleRAF);
      allTimeouts.forEach((id) => clearTimeout(id));
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('resize', onResize);
      gPrev.removeEventListener('click', onPrev);
      gNext.removeEventListener('click', onNext);
      anchorCleanups.forEach((fn) => fn());
      io?.disconnect();
      worker?.terminate();
      if (encBlobUrl) URL.revokeObjectURL(encBlobUrl);
      if (decBlobUrl) URL.revokeObjectURL(decBlobUrl);
      bmpCache.forEach((bmp) => {
        try {
          bmp.close();
        } catch (_) {}
      });
      bmpCache.clear();
      lenis?.destroy?.();
      if (lenisScript && lenisScript.parentNode) {
        lenisScript.parentNode.removeChild(lenisScript);
      }
    };
  }, []);

  return (
    <div ref={rootRef}>
      <nav className="nav" aria-label="Primary">
        <svg width="26" height="14" viewBox="0 0 26 14" fill="none" aria-hidden="true">
          <path
            d="M1 9c3-5 5-5 8 0s5 5 8 0 5-5 8 0"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <a href="#process" className="nl">
          Process
        </a>
        <a href="#proof" className="nl">
          Services
        </a>
        <a href="#gallery" className="nl">
          Projects
        </a>
        <a href="#band" className="nl">
          FAQ
        </a>
        <a href="#band" className="nq">
          Get a quote
        </a>
      </nav>

      <main>
        <section id="hero">
          <div className="stick">
            <div className="media">
              <img
                id="heroPlate"
                src={ASSETS.plate}
                alt="Cliff House sketch and coastal villa"
                crossOrigin="anonymous"
              />
              <canvas id="heroCv" />
            </div>
            <div className="scrimL" />
            <div className="scrim" />

            <div className="copy copyA">
              <p className="s fadeup">
                Custom homes, built for coastal living. Timeless design, natural materials, and a commitment to lasting quality.
              </p>
              <h1 className="split">
                <span className="l1">
                  <SplitText text="Walls of stone" />
                </span>
                <span className="l2">
                  <SplitText text="and open sea —" />
                </span>
              </h1>
            </div>

            <div className="copy copyB">
              <p className="s fadeup">
                From first survey to final handover, one team builds your home on the cliff edge and stands behind it for decades.
              </p>
              <h1 className="split">
                <span className="l1">
                  <SplitText text="— and a home" />
                </span>
                <span className="l2">
                  <SplitText text="that's built to stay." />
                </span>
              </h1>
              <div className="cta fadeup">
                <a href="#band" className="btn">
                  Request a quote
                </a>
                <a href="#gallery" className="lk">
                  See our work
                </a>
              </div>
            </div>

            <canvas id="cells" />
          </div>
        </section>

        <section id="proof">
          <div className="top">
            <h2 className="rv">
              <span className="ln">
                <span>Built, signed off,</span>
              </span>
              <span className="ln dim">
                <span>
                  and standing <em>today.</em>
                </span>
              </span>
            </h2>
            <p className="fadeup">
              A cross-section of recent work on the coast — private villas, terraced retreats and restorations. Every project is real, every figure is the contract value as signed.
            </p>
          </div>
          <div className="stats">
            <div className="stat fadeup">
              <b>€24,000,000+</b>
              <span>Value delivered</span>
            </div>
            <div className="stat fadeup">
              <b>140+</b>
              <span>Homes completed</span>
            </div>
            <div className="stat fadeup">
              <b>22 yrs</b>
              <span>On the coast</span>
            </div>
            <div className="stat fadeup">
              <b>98%</b>
              <span>On-time handover</span>
            </div>
          </div>
        </section>

        <section id="gallery">
          <div className="stick">
            <div className="track" id="gTrack">
              {PROJECTS.map((p, idx) => (
                <div key={p.t1} className="slide">
                  <div className="txt">
                    <div className="eyebrow">Project 0{idx + 1} / 04</div>
                    <h3>
                      <span className="ln1">{p.t1}</span>
                      <br />
                      <span className="ln2">{p.t2}</span>
                    </h3>
                    <hr />
                    <div className="eyebrow">Project value</div>
                    <div className="val">€{p.val.toLocaleString('en-US')}</div>
                    <p>{p.txt}</p>
                    <a href="#band" className="more eyebrow">
                      View project →
                    </a>
                  </div>
                  <div className="cardSlot">
                    <div className="card" />
                  </div>
                </div>
              ))}
            </div>
            <button className="arrow prev" id="gPrev" aria-label="Previous project">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M12.5 4 6.5 10l6 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button className="arrow next" id="gNext" aria-label="Next project">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M7.5 4l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div className="prog">
              <i id="gProg" />
            </div>
          </div>
        </section>

        <section id="process">
          <div className="intro">
            <h2 className="rv">
              <span className="ln">
                <span>A skeleton becomes a home,</span>
              </span>
              <span className="ln dim">
                <span>
                  one careful <em>stage at a time.</em>
                </span>
              </span>
            </h2>
            <p className="fadeup">
              We plan, build and finish in-house, so every stage is handed to the next by the same people who will hand you the keys.
            </p>
          </div>
          <div className="proc">
            <div className="stages" id="pStages">
              {STAGES.map((st) => (
                <div key={st.badge} className="stage">
                  <div className="badge fadeup">
                    <b>{st.badge}</b>
                    <span className="eyebrow">{st.label}</span>
                  </div>
                  <h3 className="rv">
                    <span className="ln">
                      <span>{st.h1}</span>
                    </span>
                    <span className="ln">
                      <span>{st.h2}</span>
                    </span>
                  </h3>
                  <p className="fadeup">{st.p}</p>
                  <ul className="fadeup">
                    {st.list.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="pcol">
              <div className="pcard" id="pCard">
                <div className="cap" id="pCap">
                  Cliff House
                  <br />
                  Completed 2024
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="strip" />

        <section id="band">
          <div className="img" id="bandImg" />
          <div className="shade" />
          <div className="wash" id="bandWash" />
          <h2 className="rv">
            <span className="ln">
              <span>Cliff House</span>
            </span>
            <span className="ln">
              <span>Built for a higher life</span>
            </span>
          </h2>
          <div className="st fadeup">
            <b>140+</b>
            <span>HOMES COMPLETED</span>
          </div>
        </section>
      </main>
    </div>
  );
}
