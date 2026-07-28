# Workout Coach — Live

PWA d'entraînement live : suivi série par série, timer de repos automatique, et synchronisation Airtable.

## Utilisation

1. Ouvrir l'URL GitHub Pages sur le téléphone.
2. Coller le Personal Access Token Airtable (stocké en `localStorage`, envoyé uniquement à l'API Airtable).
3. Chrome → menu ⋮ → **Installer l'application** · Safari → Partager → **Sur l'écran d'accueil**.

Le programme est rechargé depuis Airtable à chaque ouverture : changer un poids dans la table
**Weekly Program** suffit, il n'y a rien à redéployer.

## Airtable

Base `appOkpaNdhmmEVcwp`.

| Table | ID | Rôle |
|---|---|---|
| Weekly Program | `tblKrrw6sqznjwHch` | Source de vérité : exercices, séries, poids suggérés, reps cibles, repos, cues |
| Workout Sessions | `tbluItqBVLzslnKv2` | Une ligne par série réalisée (poids, reps, RPE, durée) |

- L'app lit et écrit **par field ID**, pas par nom de colonne : renommer une colonne ne casse rien.
- L'ordre des exercices suit la **Grid view** (`viwRJ3368TGg7ahmI`) de Weekly Program.
  Réordonner les lignes dans cette vue réordonne la séance. Si la vue est supprimée,
  repli automatique sur l'ordre alphabétique du champ `ID`.
- Le jour A/B alterne automatiquement à la fin de chaque séance.

## Hors ligne

Le service worker met les fichiers statiques en cache (`cache-first`) et laisse toujours passer
les appels Airtable par le réseau (`network-first`). Une série loggée sans réseau est mise en
file d'attente dans `localStorage` et repart automatiquement au retour de la connexion —
l'écran de fin indique combien de séries restent à synchroniser.

Une séance interrompue (app fermée, téléphone verrouillé) est reprise à la série exacte
au redémarrage.

## Sécurité

Aucun secret n'est présent dans ce dépôt. Le token vit uniquement sur l'appareil.
En cas de fuite du token : le révoquer sur https://airtable.com/create/tokens et en générer
un nouveau — l'app le redemandera via **Changer de token**.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Toute l'application (UI + logique + styles) |
| `manifest.json` | Configuration PWA (chemins relatifs → fonctionne sous un sous-répertoire) |
| `service-worker.js` | Cache et support hors ligne |
| `icon-*.png` | Icônes 192 / 512 / maskable |
