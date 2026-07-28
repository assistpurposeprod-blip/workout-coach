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

## Cartes mentales pendant les repos

Au démarrage d'une séance, un écran propose les thèmes actifs, plus `🎲 Mix` (toutes
les cartes mélangées) et `Sans cartes`. Le choix vaut pour toute la séance et le dernier
choix est présélectionné la fois suivante. Pendant chaque repos, une carte s'affiche
sous le timer : accroche, dépliage de la version longue, consigne, et vote 👍/👎.

| Table | ID | Rôle |
|---|---|---|
| Mental Card Themes | `tbl41kzJ4QeYh5e1X` | Thèmes proposés (seuls les `Actif` sont chargés) |
| Mental Cards | `tblxM1XvHLHioVXHB` | Cartes (seules les `Publiée` sont chargées) |
| Mental Card Feedback | `tblnCGMYCfsRxyend` | Votes et ouvertures de version longue |

- **Affichage passif.** Les cartes ne touchent ni aux durées de repos, ni au déclenchement,
  ni à la fin du repos, ni à l'enchaînement des exercices. `▾ Creuser le sujet · +40 s de lecture`
  indique un temps de lecture — il n'ajoute **rien** au timer. Seul le bouton `+30 s` rallonge
  réellement le repos.
- **Jamais un prérequis.** Si Airtable est injoignable et qu'aucun cache n'existe, l'écran de
  choix est sauté et la séance se déroule normalement, sans cartes.
- **Un record de feedback par carte réellement utilisée** (vote ou version longue ouverte),
  envoyé en file d'attente séparée de celle des séries. Un échec d'envoi n'affiche jamais
  d'erreur pendant la séance.
- L'ordre suit le champ `Ordre` ; une carte déjà vue ne réapparaît pas dans la séance, et
  quand le thème est épuisé la liste reboucle.
- Le texte des cartes accepte `**gras**`, `*italique*` et des paragraphes séparés par une
  ligne vide. Il est échappé avant toute mise en forme : aucun contenu Airtable n'est injecté
  en HTML brut.

## Hors ligne

Le service worker met les fichiers statiques en cache (`cache-first`) et laisse toujours passer
les appels Airtable par le réseau (`network-first`). Une série loggée sans réseau est mise en
file d'attente dans `localStorage` et repart automatiquement au retour de la connexion —
l'écran de fin indique combien de séries restent à synchroniser.

Thèmes et cartes sont mis en cache au même endroit : sans réseau, la séance tourne sur le
dernier contenu connu.

Une séance interrompue (app fermée, téléphone verrouillé) est reprise à la série exacte
au redémarrage.

## Terminer ou supprimer une séance

**Terminer la séance** propose trois issues :

- **Terminer et garder** — résumé de la séance, le jour bascule A ⇄ B.
- **Supprimer la séance** — les séries déjà envoyées sont effacées d'Airtable (l'app retient
  l'ID de chaque ligne créée), celles restées en file d'attente sont abandonnées sans être envoyées.
  Le jour A/B **n'avance pas** : la séance est considérée comme n'ayant pas eu lieu.
  Une confirmation est demandée, et l'action est définitive.
- **Continuer la séance** — retour à la série en cours, rien n'est touché.

Une séance sans aucune série loggée est simplement abandonnée : ni résumé, ni bascule du jour.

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
