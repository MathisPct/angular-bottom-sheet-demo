import { Component } from '@angular/core';
import { FakeContent } from '../../shared/fake-content';

/**
 * Solution 1 : la plus simple possible.
 *
 * - Un élément <dialog> natif ouvert avec showModal() :
 *   le navigateur gère le top layer, le focus trap, la touche Échap et l'inertie
 *   du reste de la page. Aucune dépendance, aucun code TypeScript.
 * - L'animation de glissement vers le haut est 100 % CSS (@starting-style +
 *   transition-behavior: allow-discrete).
 */
@Component({
  selector: 'app-native-sheet-page',
  imports: [FakeContent],
  template: `
    <h1>1. &lt;dialog&gt; natif</h1>
    <p>
      Un simple élément <code>&lt;dialog&gt;</code> ouvert avec <code>showModal()</code>. Il prend
      100&nbsp;% de l'écran et glisse depuis le bas grâce à une transition CSS. Fermeture avec le
      bouton ✕ ou la touche Échap.
    </p>

    <button type="button" class="btn" (click)="sheet.showModal()">Ouvrir la bottom sheet</button>

    <dialog #sheet class="sheet" aria-labelledby="native-sheet-title">
      <header class="sheet-header">
        <h2 id="native-sheet-title">Bottom sheet native</h2>
        <button type="button" class="sheet-close" aria-label="Fermer" (click)="sheet.close()">
          ✕
        </button>
      </header>
      <div class="sheet-body">
        <app-fake-content />
      </div>
    </dialog>
  `,
  styles: `
    .sheet {
      /* On neutralise les styles par défaut de <dialog> (marges, bordure, max-width...) */
      margin: 0;
      padding: 0;
      border: 0;
      inset: auto 0 0 0; /* collée en bas de l'écran */
      width: 100%;
      max-width: 100%;
      height: 100dvh;
      max-height: 100dvh;
      background: #fff;

      /* État fermé : sous l'écran */
      transform: translateY(100%);
      /* "display" et "overlay" en allow-discrete permettent d'animer aussi la fermeture
         (sinon le navigateur passe la dialog en display:none instantanément). */
      transition:
        transform 0.3s cubic-bezier(0.2, 0, 0, 1),
        display 0.3s allow-discrete,
        overlay 0.3s allow-discrete;
    }

    .sheet[open] {
      display: flex;
      flex-direction: column;
      transform: translateY(0);
    }

    /* Point de départ de l'animation d'ouverture */
    @starting-style {
      .sheet[open] {
        transform: translateY(100%);
      }
    }

    .sheet::backdrop {
      background: rgb(0 0 0 / 0.4);
    }

    @media (prefers-reduced-motion: reduce) {
      .sheet {
        transition: none;
      }
    }
  `,
})
export default class NativeSheetPage {}
