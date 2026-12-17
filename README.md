# Bottom sheet plein écran avec Angular : 6 approches

**Démo en ligne : https://mathispct.github.io/angular-bottom-sheet-demo/** (à ouvrir sur un
téléphone pour tester le swipe).

Angular 22, composants standalone, zoneless. Chaque approche est sur sa propre route
(chargée en lazy-loading) :

| Route         | Approche                                   | Dépendances                          | Fichier                                                  |
| ------------- | ------------------------------------------ | ------------------------------------ | -------------------------------------------------------- |
| `/natif`      | `<dialog>` + `showModal()`                 | aucune                               | `src/app/pages/1-native/native-sheet-page.ts`            |
| `/swipe`      | `<dialog>` + gestes au doigt               | aucune                               | `src/app/pages/2-swipe/swipe-sheet-page.ts`              |
| `/cdk`        | `Dialog` du CDK                            | `@angular/cdk`                       | `src/app/pages/3-cdk/cdk-sheet-page.ts` + `cdk-sheet.ts` |
| `/material`   | `MatBottomSheet`                           | `@angular/cdk` + `@angular/material` | `src/app/pages/4-material/material-sheet-page.ts`        |
| `/airbnb`     | Sheet glissante à crans (à la Airbnb)      | aucune                               | `src/app/pages/5-airbnb/airbnb-sheet-page.ts`            |
| `/airbnb-css` | La même, en scroll natif + CSS scroll-snap | aucune                               | `src/app/pages/6-airbnb-css/airbnb-css-sheet-page.ts`    |

Le CDK n'a **pas** de composant bottom sheet. Le composant prêt à l'emploi est
`MatBottomSheet` dans Angular Material (construit sur le CDK). La route `/cdk` montre comment
en faire une soi-même avec les briques du CDK (`Dialog` + `Overlay`).

La route `/airbnb` est une seule surface toujours présente : repliée, seul son en-tête dépasse
en bas de l'écran. On la tire et elle se cale sur 3 crans (repliée, à moitié, en grand). Les
positions de repos sont en CSS ; le TS suit le doigt puis choisit le cran le plus proche de la
position projetée avec l'élan du geste.

La route `/airbnb-css` fait la même chose sans gérer le geste : la sheet est le contenu d'un
conteneur scrollable plein écran, et les crans sont des points de `scroll-snap`. Le suivi du
doigt, l'élan et le calage sont natifs ; le TS se résume à 3 méthodes pour les boutons. Comme
la liste fait partie du même scroll, la tirer vers le bas quand elle est en haut referme la
sheet. En contrepartie, on ne peut pas la traîner à la souris sur ordinateur (la molette et
le clic sur l'en-tête marchent), et le ressenti dépend du moteur de scroll de chaque navigateur.

## Lancer

```bash
npm install
npm start            # http://localhost:4200
npm start -- --host 0.0.0.0   # pour tester le swipe depuis un téléphone sur le même réseau
```

## Déploiement

Chaque push sur `main` construit l'app et la publie sur GitHub Pages
(`.github/workflows/deploy-pages.yml`). Le `index.html` est aussi copié en `404.html` pour que
les liens directs vers une route (`/swipe`, `/cdk`…) fonctionnent.

## Poids ajouté au bundle (build de production)

Mesure : la même app compilée 7 fois, avec la sheet importée directement (pas de lazy-loading),
comparée à l'app sans sheet. Chaque solution inclut le même contenu factice (~1 kB brut).

| Solution          | JS brut (minifié) | gzip     | brotli   |
| ----------------- | ----------------- | -------- | -------- |
| 1. natif          | +3,3 kB           | +1,2 kB  | +1,1 kB  |
| 2. swipe          | +7,3 kB           | +2,5 kB  | +2,2 kB  |
| 3. CDK Dialog     | +70,2 kB          | +19,6 kB | +17,0 kB |
| 4. MatBottomSheet | +81,2 kB          | +21,9 kB | +19,1 kB |
| 5. Airbnb         | +12,1 kB          | +4,3 kB  | +3,7 kB  |
| 6. Airbnb CSS     | +5,6 kB           | +1,9 kB  | +1,7 kB  |

Détail de la solution CDK : ~54 kB de `@angular/cdk` (overlay, dialog, portal, focus trap,
scroll…), ~10 kB de fonctions de `@angular/core` que l'app n'utilisait pas encore, ~3 kB de
rxjs. Material ajoute ~8 kB par-dessus. La route 5 inclut ~6 kB de `@angular/core` (bindings de
style, requêtes signal) que les routes 1 et 2 n'utilisent pas.

Dans cette app (routes en lazy-loading), le bundle initial ne bouge pas : le CDK est un chunk
partagé de 54,7 kB (13,5 kB brotli), téléchargé une seule fois à la première visite de `/cdk`
ou `/material`.
