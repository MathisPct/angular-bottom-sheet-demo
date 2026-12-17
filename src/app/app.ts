import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly links = [
    { path: '/natif', label: '1. Natif' },
    { path: '/swipe', label: '2. Swipe' },
    { path: '/cdk', label: '3. CDK' },
    { path: '/material', label: '4. Material' },
    { path: '/airbnb', label: '5. Airbnb' },
    { path: '/airbnb-css', label: '6. Airbnb CSS' },
  ];
}
