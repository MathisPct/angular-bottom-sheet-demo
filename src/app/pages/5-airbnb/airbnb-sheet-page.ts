import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { FakeContent } from '../../shared/fake-content';

type Snap = 'collapsed' | 'half' | 'expanded';

/** Hauteur visible (px) quand la sheet est repliée : la poignée + le titre. */
const PEEK = 76;
/** En dessous de ce déplacement (px), le geste est un simple tap. */
const TAP_SLOP = 6;
/** On projette la position avec l'élan du doigt sur cette durée (ms) pour choisir le cran. */
const PROJECTION_MS = 200;

interface Gesture {
  pointerId: number;
  startY: number;
  startOffset: number;
  lastY: number;
  lastTime: number;
  velocity: number;
  fromHeader: boolean;
  dragging: boolean;
}

/**
 * Solution 5 : une sheet glissante "à la Airbnb".
 *
 * Une seule surface, toujours présente : repliée, seul son en-tête dépasse en bas de l'écran.
 * On la tire vers le haut ou le bas et elle se cale sur l'un des 3 crans :
 * repliée, à moitié ou ouverte en grand.
 *
 * - Les positions de repos sont en CSS (attribut data-snap + transition).
 * - Le TS ne gère que le glissement : pendant le geste on suit le doigt, au relâchement on
 *   choisit le cran le plus proche de la position "projetée" (position + vitesse × 200 ms),
 *   ce qui gère aussi les gestes rapides sans cas particulier.
 */
@Component({
  selector: 'app-airbnb-sheet-page',
  imports: [FakeContent],
  host: {
    '(document:keydown.escape)': 'snap.set("collapsed")',
  },
  template: `
    <h1>5. Sheet à la Airbnb</h1>
    <p>Une seule surface : tirez-la, elle se cale repliée, à moitié ou en grand.</p>

    <button type="button" class="btn" (click)="snap.set('expanded')">Ouvrir en grand</button>

    <!-- Fausse carte, pour voir ce qu'il y a derrière la sheet -->
    <div class="map" aria-hidden="true">
      <span class="pin" style="top: 18%; left: 12%">85 €</span>
      <span class="pin" style="top: 35%; left: 58%">120 €</span>
      <span class="pin" style="top: 62%; left: 30%">64 €</span>
      <span class="pin" style="top: 74%; left: 70%">210 €</span>
    </div>

    <section
      #sheet
      class="sheet"
      aria-labelledby="airbnb-sheet-title"
      [attr.data-snap]="snap()"
      [class.dragging]="dragOffset() !== null"
      [style.--peek.px]="peek"
      [style.translate]="dragOffset() === null ? null : '0 ' + dragOffset() + 'px'"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerUp($event)"
    >
      <header class="sheet-header">
        <span class="sheet-grabber"></span>
        <h2 id="airbnb-sheet-title">30 logements</h2>
        <button
          type="button"
          class="sheet-close"
          [attr.aria-expanded]="snap() !== 'collapsed'"
          [attr.aria-label]="snap() === 'expanded' ? 'Réduire' : 'Agrandir'"
          (click)="toggle()"
        >
          <svg class="chevron" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.5" />
          </svg>
        </button>
      </header>
      <div class="sheet-body">
        <app-fake-content />
      </div>
    </section>
  `,
  styles: `
    .sheet {
      position: fixed;
      inset: 0;
      z-index: 10;
      display: flex;
      flex-direction: column;
      background: #fff;
      border-radius: 1rem 1rem 0 0;
      box-shadow: 0 -4px 24px rgb(0 0 0 / 0.15);
      transition: translate 0.35s cubic-bezier(0.2, 0, 0, 1);
    }

    /* Les 3 crans */
    .sheet[data-snap='collapsed'] {
      translate: 0 calc(100% - var(--peek));
    }
    .sheet[data-snap='half'] {
      translate: 0 50%;
    }
    .sheet[data-snap='expanded'] {
      translate: 0 0;
    }

    /* Pendant le glissement, la sheet suit le doigt sans transition */
    .sheet.dragging {
      transition: none;
    }

    /* Zones attrapables : le navigateur ne doit ni scroller ni sélectionner du texte */
    .sheet:not([data-snap='expanded']),
    .sheet-header {
      touch-action: none;
      user-select: none;
    }

    /* Tant qu'elle n'est pas en grand, le bas de la liste est hors écran : pas de scroll */
    .sheet:not([data-snap='expanded']) .sheet-body {
      overflow: hidden;
    }

    .sheet-header {
      cursor: grab;
    }

    .chevron {
      display: block;
      margin: auto;
      transition: rotate 0.35s;
    }
    .sheet[data-snap='expanded'] .chevron {
      rotate: 180deg;
    }

    .map {
      position: relative;
      height: 55vh;
      margin-top: 1rem;
      border-radius: 1rem;
      background:
        linear-gradient(90deg, rgb(255 255 255 / 0.6) 2px, transparent 2px) 0 0 / 48px 48px,
        linear-gradient(rgb(255 255 255 / 0.6) 2px, transparent 2px) 0 0 / 48px 48px,
        #cfe8d5;
    }

    .pin {
      position: absolute;
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      background: #fff;
      box-shadow: 0 2px 6px rgb(0 0 0 / 0.2);
      font-size: 0.85rem;
      font-weight: 600;
    }

    @media (prefers-reduced-motion: reduce) {
      .sheet,
      .chevron {
        transition: none;
      }
    }
  `,
})
export default class AirbnbSheetPage {
  protected readonly peek = PEEK;
  protected readonly snap = signal<Snap>('collapsed');
  /** Position de la sheet (px depuis le haut de l'écran) pendant un glissement, sinon null. */
  protected readonly dragOffset = signal<number | null>(null);

  private readonly sheetRef = viewChild.required<ElementRef<HTMLElement>>('sheet');
  private gesture: Gesture | null = null;

  private get sheet(): HTMLElement {
    return this.sheetRef().nativeElement;
  }

  toggle(): void {
    this.snap.update((snap) => (snap === 'expanded' ? 'collapsed' : 'expanded'));
  }

  onPointerDown(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0) return;
    const target = event.target as Element;
    if (target.closest('button')) return;

    const fromHeader = target.closest('.sheet-header') !== null;
    // Ouverte en grand, le contenu doit pouvoir scroller : on ne l'attrape que par l'en-tête.
    if (this.snap() === 'expanded' && !fromHeader) return;

    this.gesture = {
      pointerId: event.pointerId,
      startY: event.clientY,
      // Position réelle à l'écran, même si la sheet est en pleine transition
      startOffset: this.sheet.getBoundingClientRect().top,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
      fromHeader,
      dragging: false,
    };
  }

  onPointerMove(event: PointerEvent): void {
    const gesture = this.gesture;
    if (!gesture || event.pointerId !== gesture.pointerId) return;

    const dy = event.clientY - gesture.startY;
    if (!gesture.dragging) {
      if (Math.abs(dy) < TAP_SLOP) return;
      // Ça devient un vrai glissement : la sheet reçoit le pointeur même si on sort de l'écran.
      gesture.dragging = true;
      this.sheet.setPointerCapture(event.pointerId);
    }

    const dt = event.timeStamp - gesture.lastTime;
    if (dt > 0) gesture.velocity = (event.clientY - gesture.lastY) / dt;
    gesture.lastY = event.clientY;
    gesture.lastTime = event.timeStamp;

    const maxOffset = this.sheet.offsetHeight - PEEK;
    this.dragOffset.set(Math.min(Math.max(gesture.startOffset + dy, 0), maxOffset));
  }

  onPointerUp(event: PointerEvent): void {
    const gesture = this.gesture;
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    this.gesture = null;

    if (!gesture.dragging) {
      // Simple tap sur l'en-tête : on bascule repliée <-> ouverte
      if (gesture.fromHeader && event.type === 'pointerup') this.toggle();
      return;
    }

    // Doigt immobile avant d'être levé (ou geste annulé) : pas d'élan
    const stale = event.type === 'pointercancel' || event.timeStamp - gesture.lastTime > 100;
    const velocity = stale ? 0 : gesture.velocity;
    const projected = (this.dragOffset() ?? 0) + velocity * PROJECTION_MS;

    this.snap.set(this.nearestSnap(projected));
    // On rend la main au CSS : la transition part de la position actuelle vers le cran.
    this.dragOffset.set(null);
  }

  private nearestSnap(offset: number): Snap {
    const height = this.sheet.offsetHeight;
    const points: [Snap, number][] = [
      ['expanded', 0],
      ['half', height / 2],
      ['collapsed', height - PEEK],
    ];
    return points.reduce((best, point) =>
      Math.abs(point[1] - offset) < Math.abs(best[1] - offset) ? point : best,
    )[0];
  }
}
