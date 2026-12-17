import { Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { FakeContent } from '../../shared/fake-content';

/** Vitesse (px/ms) au-delà de laquelle un geste est considéré comme un "flick". */
const FLING_VELOCITY = 0.5;
/** Part de la hauteur à parcourir (sans flick) pour valider l'ouverture / la fermeture. */
const SNAP_THRESHOLD = 0.25;
/** En dessous de ce déplacement (px), un pointerdown + pointerup est un simple tap. */
const TAP_SLOP = 6;
/** Durée max de l'animation de "snap" (ms). */
const MAX_DURATION = 350;

interface DragState {
  pointerId: number;
  mode: 'open' | 'close';
  startY: number;
  startOffset: number;
  lastY: number;
  lastTime: number;
  velocity: number;
}

/**
 * Solution 2 : la même <dialog> native, avec en plus les gestes au doigt.
 *
 * - Tirer la poignée en bas de l'écran vers le haut ouvre la sheet.
 * - Tirer l'en-tête de la sheet vers le bas la referme.
 * - Un "flick" rapide suffit, sinon il faut dépasser 25 % de la hauteur.
 *
 * Toujours zéro dépendance : Pointer Events + Web Animations API.
 * Pendant le glissement, on modifie le style directement (pas de signal) pour ne pas
 * déclencher la détection de changements d'Angular à chaque pointermove.
 */
@Component({
  selector: 'app-swipe-sheet-page',
  imports: [FakeContent],
  template: `
    <h1>2. &lt;dialog&gt; + swipe</h1>
    <p>
      Même <code>&lt;dialog&gt;</code> native, mais pilotée au doigt (ou à la souris) avec les
      Pointer Events : tirez la poignée en bas de l'écran vers le haut pour ouvrir, tirez l'en-tête
      de la sheet vers le bas pour fermer. Le bouton et la touche Échap marchent toujours.
    </p>

    <button type="button" class="btn" (click)="open()">Ouvrir la bottom sheet</button>

    <!-- Poignée toujours visible en bas de l'écran quand la sheet est fermée -->
    <div class="peek" (pointerdown)="startDrag($event, 'open')">
      <span class="peek-grabber"></span>
      Tirer vers le haut
    </div>

    <dialog
      #sheet
      class="sheet"
      aria-labelledby="swipe-sheet-title"
      (cancel)="onCancel($event)"
      (close)="onClosed()"
    >
      <header class="sheet-header drag-zone" (pointerdown)="startDrag($event, 'close')">
        <span class="sheet-grabber"></span>
        <h2 id="swipe-sheet-title">Bottom sheet "swipable"</h2>
        <button type="button" class="sheet-close" aria-label="Fermer" (click)="close()">✕</button>
      </header>
      <div class="sheet-body">
        <app-fake-content />
      </div>
    </dialog>
  `,
  styles: `
    .sheet {
      margin: 0;
      padding: 0;
      border: 0;
      inset: auto 0 0 0;
      width: 100%;
      max-width: 100%;
      height: 100dvh;
      max-height: 100dvh;
      background: #fff;
      /* La position est pilotée en JS (transform) */
      transform: translateY(100%);
      will-change: transform;
    }

    .sheet[open] {
      display: flex;
      flex-direction: column;
    }

    .sheet::backdrop {
      background: rgb(0 0 0 / 0.4);
    }

    /* Zones de glissement : on empêche le navigateur de scroller / zoomer pendant le geste */
    .drag-zone,
    .peek {
      touch-action: none;
      user-select: none;
      cursor: grab;
    }

    .peek {
      position: fixed;
      inset: auto 0 0 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.4rem;
      padding: 0.6rem 1rem calc(1rem + env(safe-area-inset-bottom));
      border-radius: 1rem 1rem 0 0;
      background: #fff;
      box-shadow: 0 -4px 16px rgb(0 0 0 / 0.12);
      color: #6b7280;
      font-size: 0.9rem;
    }

    .peek-grabber {
      width: 2.5rem;
      height: 0.3rem;
      border-radius: 999px;
      background: #d1d5db;
    }
  `,
})
export default class SwipeSheetPage {
  private readonly sheetRef = viewChild.required<ElementRef<HTMLDialogElement>>('sheet');
  private drag: DragState | null = null;
  private animation: Animation | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopListening());
  }

  private get sheet(): HTMLDialogElement {
    return this.sheetRef().nativeElement;
  }

  open(): void {
    if (!this.sheet.open) {
      this.sheet.showModal();
      this.setOffset(this.sheet.offsetHeight);
    }
    this.snapTo(0);
  }

  async close(): Promise<void> {
    if (!this.sheet.open) return;
    const finished = await this.snapTo(this.sheet.offsetHeight);
    // Si l'animation a été interrompue (nouveau geste), on ne ferme pas.
    if (finished) this.sheet.close();
  }

  /** Échap : on remplace la fermeture instantanée du navigateur par notre animation. */
  onCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  /** Appelé quelle que soit la façon dont la dialog a été fermée. */
  onClosed(): void {
    this.animation?.cancel();
    this.animation = null;
    this.stopListening();
    this.drag = null;
    this.sheet.style.transform = '';
  }

  startDrag(event: PointerEvent, mode: DragState['mode']): void {
    if (!event.isPrimary || event.button !== 0) return;
    // Le bouton ✕ de l'en-tête doit rester cliquable.
    const target = event.target as Element;
    if (target.closest('button')) return;

    // Sur écran tactile le pointeur est "capturé" par l'élément touché ; on le libère
    // pour que les événements suivants arrivent normalement (et remontent jusqu'à window).
    if (target.hasPointerCapture(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
    }

    if (mode === 'open' && !this.sheet.open) {
      this.sheet.showModal();
      this.setOffset(this.sheet.offsetHeight);
    }

    // On reprend la sheet là où elle est, même en pleine animation.
    const current = this.readOffset();
    this.animation?.cancel();
    this.animation = null;
    this.setOffset(current);

    this.drag = {
      pointerId: event.pointerId,
      mode,
      startY: event.clientY,
      startOffset: current,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
    };

    // Écoute sur window : après showModal() la poignée est "inert" et ne reçoit plus rien.
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;

    const dt = event.timeStamp - drag.lastTime;
    if (dt > 0) {
      // Vitesse lissée pour éviter les à-coups
      const instant = (event.clientY - drag.lastY) / dt;
      drag.velocity = 0.8 * instant + 0.2 * drag.velocity;
    }
    drag.lastY = event.clientY;
    drag.lastTime = event.timeStamp;

    const offset = drag.startOffset + (event.clientY - drag.startY);
    this.setOffset(clamp(offset, 0, this.sheet.offsetHeight));
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    this.stopListening();
    this.drag = null;

    const height = this.sheet.offsetHeight;
    const offset = this.readOffset();
    const moved = Math.abs(event.clientY - drag.startY);
    // Si le doigt s'est arrêté avant d'être levé, ce n'est plus un flick.
    const velocity = event.timeStamp - drag.lastTime > 100 ? 0 : drag.velocity;

    let shouldOpen: boolean;
    if (event.type === 'pointercancel') {
      shouldOpen = drag.mode === 'close';
    } else if (moved < TAP_SLOP) {
      shouldOpen = true; // tap sur la poignée => ouvre ; tap sur l'en-tête => reste ouverte
    } else if (Math.abs(velocity) > FLING_VELOCITY) {
      shouldOpen = velocity < 0; // flick vers le haut => ouvre
    } else if (drag.mode === 'open') {
      shouldOpen = offset < height * (1 - SNAP_THRESHOLD);
    } else {
      shouldOpen = offset < height * SNAP_THRESHOLD;
    }

    if (shouldOpen) {
      this.snapTo(0);
    } else {
      this.close();
    }
  };

  /** Anime la sheet jusqu'à `target` (px). Résout `true` si l'animation est allée au bout. */
  private snapTo(target: number): Promise<boolean> {
    const from = this.readOffset();
    this.animation?.cancel();

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const distance = Math.abs(target - from);
    const duration = reduceMotion ? 0 : Math.min(MAX_DURATION, 120 + distance * 0.4);

    // On fixe l'état final tout de suite ; l'animation le "survole" pendant sa durée.
    this.setOffset(target);
    const animation = this.sheet.animate(
      [{ transform: `translateY(${from}px)` }, { transform: `translateY(${target}px)` }],
      { duration, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
    );
    this.animation = animation;

    return animation.finished.then(
      () => {
        if (this.animation === animation) this.animation = null;
        return true;
      },
      () => false, // annulée
    );
  }

  private setOffset(px: number): void {
    this.sheet.style.transform = `translateY(${px}px)`;
  }

  /** Position réelle à l'écran, y compris au milieu d'une animation. */
  private readOffset(): number {
    return new DOMMatrixReadOnly(getComputedStyle(this.sheet).transform).m42;
  }

  private stopListening(): void {
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
