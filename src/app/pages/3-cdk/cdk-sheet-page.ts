import { Dialog } from '@angular/cdk/dialog';
import { createGlobalPositionStrategy } from '@angular/cdk/overlay';
import { Component, inject, Injector } from '@angular/core';
import { CdkSheet } from './cdk-sheet';

/**
 * Solution 3 : le CDK Angular (@angular/cdk).
 *
 * Le CDK ne fournit PAS de composant "bottom sheet". Il fournit les briques bas niveau :
 * Overlay (positionnement, backdrop, blocage du scroll) et Dialog (focus trap, Échap,
 * ARIA, restauration du focus). On configure donc un Dialog collé en bas et en plein écran,
 * l'apparence et l'animation restent à notre charge (voir cdk-sheet.ts).
 */
@Component({
  selector: 'app-cdk-sheet-page',
  template: `
    <h1>3. CDK Dialog</h1>
    <p>
      Le CDK n'a pas de bottom sheet toute prête : on utilise son service
      <code>Dialog</code> (<code>&#64;angular/cdk/dialog</code>) positionné en bas de l'écran et en
      plein écran. Le CDK gère le backdrop, le focus trap, Échap, le blocage du scroll et l'ARIA ;
      le style et l'animation sont à faire soi-même.
    </p>

    <button type="button" class="btn" (click)="open()">Ouvrir la bottom sheet</button>
  `,
})
export default class CdkSheetPage {
  private readonly dialog = inject(Dialog);
  private readonly injector = inject(Injector);

  open(): void {
    this.dialog.open(CdkSheet, {
      width: '100%',
      height: '100dvh',
      maxWidth: '100%',
      maxHeight: '100dvh',
      positionStrategy: createGlobalPositionStrategy(this.injector).bottom('0').left('0'),
      ariaLabelledBy: 'cdk-sheet-title',
      // On intercepte nous-mêmes Échap et le clic sur le backdrop pour animer la fermeture.
      disableClose: true,
    });
  }
}
