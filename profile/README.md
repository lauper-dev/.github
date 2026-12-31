<p>
<picture>
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/hero-mobile.svg">
  <img src="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/hero.svg" width="100%" alt="lauper-dev. Des applications, de l’écran au serveur, et une passion pour le sport automobile. Le L du logo est un circuit de nuit, tracé par les feux des voitures.">
</picture>
</p>

Je m’appelle Simon Lauper et je termine ma formation d’informaticien CFC au CEFF, dans le canton de Berne. Je conçois l’écran, j’écris l’API et je mets le tout en ligne moi-même. Le code public est ici.

**[lauper-dev.ch](https://lauper-dev.ch)** &nbsp;·&nbsp; **[Ouvrir Ticketing](https://ticket.lauper-dev.ch)** &nbsp;·&nbsp; **[Ouvrir le Pokédex](https://lauper-dev.ch/pokemon)** &nbsp;·&nbsp; **[M’écrire](mailto:simon.lauper@lauper-dev.ch)**

## Une requête, c’est un tour de circuit

Elle part de l’écran, passe par l’API, va chercher les données et franchit la ligne quand la réponse s’affiche. Le circuit, c’est le L de mon logo. Choisissez un secteur.

<details name="tour" open>
<summary><b>Secteur 1 : l’interface</b></summary>
<br>

<p>
<picture>
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/secteur-1-mobile.svg">
  <img src="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/secteur-1.svg" width="100%" alt="Plan du circuit, premier secteur allumé, et courbe de vitesse simulée sur le tour.">
</picture>
</p>

**Flutter, Dart, Bloc, Riverpod**, mais aussi C# avec Avalonia. Des écrans clairs, du téléphone à l’ordinateur.

Dans le code : [le Bloc qui pilote la liste du Pokédex](https://github.com/lauper-dev/pokemon-client/blob/master/lib/src/features/pokemon/presentation/bloc/pokemon_bloc.dart)

</details>

<details name="tour">
<summary><b>Secteur 2 : l’API</b></summary>
<br>

<p>
<picture>
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/secteur-2-mobile.svg">
  <img src="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/secteur-2.svg" width="100%" alt="Plan du circuit, deuxième secteur allumé, et courbe de vitesse simulée sur le tour.">
</picture>
</p>

**Node.js, Express, Zod, Jest**, mais aussi C# avec .NET. Des routes validées, testées et protégées.

Celle du Pokédex est en ligne. Lancez une requête, elle fera le tour complet :

```sh
curl https://lauper-dev.ch/api/pokemons/25
```

Dans le code : [les règles de validation des requêtes](https://github.com/lauper-dev/pokemon_api/blob/main/src/validators/pokemon.validators.js)

</details>

<details name="tour">
<summary><b>Secteur 3 : les données</b></summary>
<br>

<p>
<picture>
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/secteur-3-mobile.svg">
  <img src="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/secteur-3.svg" width="100%" alt="Plan du circuit, troisième secteur allumé, et courbe de vitesse simulée sur le tour.">
</picture>
</p>

**MongoDB, Mongoose, MongoDB Atlas.** Des modèles simples et des requêtes lisibles.

Dans le code : [le modèle d’un Pokémon](https://github.com/lauper-dev/pokemon_api/blob/main/src/models/pokemon.js)

</details>

<details name="tour">
<summary><b>Les stands : la mise en ligne</b></summary>
<br>

<p>
<picture>
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/stands-mobile.svg">
  <img src="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/stands.svg" width="100%" alt="Cinq feux s’allument l’un après l’autre : tests, audit npm, image Docker, scan Trivy, déploiement. Quand ils s’éteignent, la version est en ligne.">
</picture>
</p>

**Docker, GitHub Actions, Linux, Cloudflare Tunnel.** Du commit au serveur, sans étape manuelle.

Dans le code : [les workflows de l’API du Pokédex](https://github.com/lauper-dev/pokemon_api/tree/main/.github/workflows)

En ce moment, pour l’API puis pour le client :
[![Build de l’API](https://github.com/lauper-dev/pokemon_api/actions/workflows/build.yml/badge.svg)](https://github.com/lauper-dev/pokemon_api/actions/workflows/build.yml)
[![Release du client](https://github.com/lauper-dev/pokemon-client/actions/workflows/build.yml/badge.svg)](https://github.com/lauper-dev/pokemon-client/actions/workflows/build.yml)

</details>

## Deux applications en piste

### [Ticketing](https://ticket.lauper-dev.ch)

Une application de support : on ouvre un ticket, on suit son statut en temps réel et on retrouve tout l’historique. La double authentification est obligatoire et les mots de passe sont hachés avec argon2id. Un compte est nécessaire pour y entrer.

<details>
<summary>Voir l’écran de connexion</summary>
<br>

<a href="https://ticket.lauper-dev.ch"><img src="https://raw.githubusercontent.com/lauper-dev/.github/main/profile/images/ticketing.webp" width="100%" alt="Ticketing : l’écran de connexion, avec l’aperçu d’un ticket en cours de traitement."></a>

</details>

### [Pokédex](https://lauper-dev.ch/pokemon)

1025 Pokémon à parcourir, un filtre par type et une fiche détaillée pour chacun, servis par ma propre API REST.

Code public : [client Flutter](https://github.com/lauper-dev/pokemon-client) et [API Node.js](https://github.com/lauper-dev/pokemon_api)

<details>
<summary>Voir les écrans</summary>
<br>

| La liste | Le filtre par type | La fiche |
| :---: | :---: | :---: |
| <img src="https://raw.githubusercontent.com/lauper-dev/pokemon-client/master/assets/screenshot/pokemon_list_screen.png" width="250" alt="La liste des Pokémon, colorée selon leur type."> | <img src="https://raw.githubusercontent.com/lauper-dev/pokemon-client/master/assets/screenshot/pokemon_filter_screen.png" width="250" alt="La liste filtrée sur le type Feu."> | <img src="https://raw.githubusercontent.com/lauper-dev/pokemon-client/master/assets/screenshot/pokemon_detail_screen.png" width="250" alt="La fiche de Dracaufeu, avec ses statistiques."> |

</details>

## Comprendre pourquoi ça va vite

Ce qui m’intéresse, ce n’est pas seulement que le code marche, c’est de comprendre pourquoi il marche. Le sport automobile demande la même chose : le chrono dit si le tour était bon, la télémétrie dit pourquoi.

Le circuit de cette page est donc calculé. Un programme part du L, cherche la trajectoire, simule le freinage et l’accélération d’une voiture type GT, puis en tire les courbes et le mouvement des voitures.

<details>
<summary><b>Prendre le volant</b></summary>
<br>

Changez la puissance du moteur, en kW, ou l’adhérence des pneus : le tour est recalculé et toutes les images sont refaites. Il suffit de Node.js 22, sans rien installer d’autre.

```sh
git clone https://github.com/lauper-dev/.github.git circuit-lauper
cd circuit-lauper
node circuit/generate.mjs --puissance 250 --adherence 1.2
```

Le modèle reste simple : la voiture est un point, sans suspension ni usure des pneus. Tout se passe dans [`simulation.mjs`](https://github.com/lauper-dev/.github/blob/main/circuit/simulation.mjs).

</details>
