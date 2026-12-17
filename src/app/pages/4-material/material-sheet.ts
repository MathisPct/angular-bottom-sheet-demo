import { Component, inject } from '@angular/core';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { FakeContent } from '../../shared/fake-content';

/** Contenu affiché dans la MatBottomSheet. */
@Component({
  selector: 'app-material-sheet',
  imports: [FakeContent],
  host: { class: 'material-sheet' },
  template: `
    <header class="sheet-header">
      <h2>Bottom sheet Material</h2>
      <button type="button" class="sheet-close" aria-label="Fermer" (click)="close()">✕</button>
    </header>
    <div class="sheet-body">
      <app-fake-content />
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
    }
  `,
})
export class MaterialSheet {
  private readonly sheetRef = inject(MatBottomSheetRef<MaterialSheet>);

  close(): void {
    this.sheetRef.dismiss();
  }
}
