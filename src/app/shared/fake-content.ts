import { Component } from '@angular/core';

/** Contenu factice et assez long pour vérifier que l'intérieur de la sheet scrolle. */
@Component({
  selector: 'app-fake-content',
  template: `
    <ul>
      @for (item of items; track item) {
        <li>
          <strong>Élément {{ item }}</strong>
          <span>Une ligne de contenu pour remplir la bottom sheet.</span>
        </li>
      }
    </ul>
  `,
  styles: `
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      flex-direction: column;
      padding: 0.75rem 0;
      border-bottom: 1px solid #f3f4f6;
    }
    span {
      color: #6b7280;
      font-size: 0.9rem;
    }
  `,
})
export class FakeContent {
  protected readonly items = Array.from({ length: 30 }, (_, i) => i + 1);
}
