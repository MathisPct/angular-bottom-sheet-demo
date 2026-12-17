import { Component } from '@angular/core';

/** Fausse carte façon Airbnb, pour voir ce qu'il y a derrière la sheet. */
@Component({
  selector: 'app-fake-map',
  host: { 'aria-hidden': 'true' },
  template: `
    <span class="pin" style="top: 18%; left: 12%">85 €</span>
    <span class="pin" style="top: 35%; left: 58%">120 €</span>
    <span class="pin" style="top: 62%; left: 30%">64 €</span>
    <span class="pin" style="top: 74%; left: 70%">210 €</span>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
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
  `,
})
export class FakeMap {}
