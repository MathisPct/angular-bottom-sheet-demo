import { Component, inject, ViewEncapsulation } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MaterialSheet } from './material-sheet';

/**
 * Solution 4 : le composant tout prêt, MatBottomSheet d'Angular Material
 * (@angular/material/bottom-sheet, construit au-dessus du CDK Dialog/Overlay).
 *
 * Animation, backdrop, Échap, focus trap, ARIA et blocage du scroll sont fournis.
 * Par défaut elle fait au maximum 80vh de haut : on la force en plein écran via panelClass.
 * Pas de swipe pour fermer non plus.
 */
@Component({
  selector: 'app-material-sheet-page',
  template: `
    <h1>4. MatBottomSheet (Angular Material)</h1>
    <p>
      Le composant prêt à l'emploi est dans Angular Material :
      <code>MatBottomSheet</code> (<code>&#64;angular/material/bottom-sheet</code>), qui repose sur
      le CDK. On le passe en plein écran avec une <code>panelClass</code>. Pas de geste de swipe
      fourni.
    </p>

    <button type="button" class="btn" (click)="open()">Ouvrir la bottom sheet</button>
  `,
  // Styles non encapsulés car ils ciblent le conteneur créé par Material dans l'overlay.
  // Ils ne sont injectés qu'au chargement de cette route.
  encapsulation: ViewEncapsulation.None,
  styles: `
    .full-screen-bottom-sheet .mat-bottom-sheet-container {
      display: flex;
      flex-direction: column;
      height: 100dvh;
      max-height: 100dvh;
      min-width: 100vw;
      max-width: 100vw;
      padding: 0;
      border-radius: 0;
      overflow: hidden;
      /* Pas de thème Material dans cette démo : on renseigne juste les tokens utiles */
      --mat-bottom-sheet-container-background-color: #fff;
      --mat-bottom-sheet-container-text-color: inherit;
    }
  `,
})
export default class MaterialSheetPage {
  private readonly bottomSheet = inject(MatBottomSheet);

  open(): void {
    this.bottomSheet.open(MaterialSheet, {
      panelClass: 'full-screen-bottom-sheet',
      ariaLabel: 'Bottom sheet Material',
    });
  }
}
