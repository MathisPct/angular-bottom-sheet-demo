import { Component, ElementRef, viewChild } from '@angular/core';
import { FakeContent } from '../../shared/fake-content';
import { FakeMap } from '../../shared/fake-map';

/**
 * Solution 6 : la même sheet à crans "à la Airbnb", mais c'est le navigateur qui fait tout.
 *
 * La sheet est le contenu d'un conteneur scrollable plein écran. Faire glisser la sheet,
 * c'est scroller ce conteneur : le suivi du doigt, l'élan et le calage sur les crans
 * (CSS scroll-snap) sont natifs. Aucun pointer event, aucun calcul de vitesse.
 *
 * Comme la liste fait partie du même scroll, tirer la liste vers le bas quand elle est
 * en haut referme la sheet, comme dans l'app Airbnb.
 */
@Component({
  selector: 'app-airbnb-css-sheet-page',
  imports: [FakeContent, FakeMap],
  host: {
    '(document:keydown.escape)': 'scrollTo(0)',
  },
  template: `
    <h1>6. Airbnb en CSS</h1>
    <p>La même sheet, mais le glissement est un simple scroll natif calé par CSS.</p>

    <button type="button" class="btn" (click)="expand()">Ouvrir en grand</button>

    <app-fake-map />

    <div #scroller class="scroller">
      <!-- Les crans "repliée" et "à moitié". Le cran "en grand" est le haut de la sheet. -->
      <span class="snap snap-collapsed"></span>
      <span class="snap snap-half"></span>

      <section #sheet class="sheet" aria-label="30 logements">
        <button type="button" class="handle" (click)="toggle()">
          <span class="sheet-grabber"></span>
          30 logements
        </button>
        <div class="content">
          <app-fake-content />
        </div>
      </section>
    </div>
  `,
  styles: `
    .scroller {
      --peek: 76px; /* hauteur visible quand la sheet est repliée */
      position: fixed;
      inset: 0;
      z-index: 10;
      overflow-y: auto;
      scroll-snap-type: y mandatory;
      overscroll-behavior: contain;
      scrollbar-width: none;
      /* La zone vide au-dessus de la sheet laisse passer les clics et le scroll vers la page */
      pointer-events: none;
    }

    .snap {
      position: absolute;
      height: 1px;
      scroll-snap-align: start;
    }
    .snap-collapsed {
      top: 0;
    }
    .snap-half {
      top: calc(50dvh - var(--peek));
    }

    .sheet {
      /* Repliée (scroll à 0), seule la hauteur --peek dépasse en bas de l'écran */
      margin-top: calc(100dvh - var(--peek));
      min-height: 100dvh;
      scroll-snap-align: start;
      pointer-events: auto;
      background: #fff;
      border-radius: 1rem 1rem 0 0;
      box-shadow: 0 -4px 24px rgb(0 0 0 / 0.15);
    }

    /* L'en-tête reste collé en haut quand on scrolle la liste */
    .handle {
      position: sticky;
      top: 0;
      z-index: 1;
      display: block;
      width: 100%;
      height: var(--peek);
      padding: 1rem 1rem 0;
      border: 0;
      border-bottom: 1px solid #e5e7eb;
      border-radius: 1rem 1rem 0 0;
      background: #fff;
      font: inherit;
      font-size: 1.15rem;
      font-weight: 700;
      text-align: left;
      color: inherit;
      cursor: pointer;
    }

    .content {
      padding: 0 1rem calc(1rem + env(safe-area-inset-bottom));
    }
  `,
})
export default class AirbnbCssSheetPage {
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  private readonly sheet = viewChild.required<ElementRef<HTMLElement>>('sheet');

  expand(): void {
    this.scrollTo(this.sheet().nativeElement.offsetTop);
  }

  /** Tap sur l'en-tête : repliée -> en grand, sinon -> repliée. */
  toggle(): void {
    if (this.scroller().nativeElement.scrollTop > 0) this.scrollTo(0);
    else this.expand();
  }

  scrollTo(top: number): void {
    this.scroller().nativeElement.scrollTo({ top, behavior: 'smooth' });
  }
}
