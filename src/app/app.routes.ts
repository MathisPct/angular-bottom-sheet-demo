import { Routes } from '@angular/router';

/**
 * Chaque solution est chargée en lazy-loading : son code (et celui du CDK /
 * de Material pour les routes 3 et 4) n'est téléchargé qu'en visitant la route.
 * Ça permet aussi de mesurer précisément le poids de chaque approche.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'natif' },
  {
    path: 'natif',
    title: '1. <dialog> natif',
    loadComponent: () => import('./pages/1-native/native-sheet-page'),
  },
  {
    path: 'swipe',
    title: '2. <dialog> + swipe',
    loadComponent: () => import('./pages/2-swipe/swipe-sheet-page'),
  },
  {
    path: 'cdk',
    title: '3. CDK Dialog',
    loadComponent: () => import('./pages/3-cdk/cdk-sheet-page'),
  },
  {
    path: 'material',
    title: '4. MatBottomSheet',
    loadComponent: () => import('./pages/4-material/material-sheet-page'),
  },
  {
    path: 'airbnb',
    title: '5. Sheet à la Airbnb',
    loadComponent: () => import('./pages/5-airbnb/airbnb-sheet-page'),
  },
  {
    path: 'airbnb-css',
    title: '6. Airbnb en CSS',
    loadComponent: () => import('./pages/6-airbnb-css/airbnb-css-sheet-page'),
  },
  { path: '**', redirectTo: 'natif' },
];
