# SKTYYY — STORE + SKTYYY EVENTS

Site statique (HTML/CSS/JS), mobile-first, noir et blanc.

```
sktyyy/
├── index.html
├── style.css
├── script.js
├── supabase-config.js
├── netlify.toml
├── README.md
└── assets/logo.jpg
```

## Mode démo (sans Supabase)
Ouvrez `index.html` via un petit serveur (ex. `npx serve`). Les données restent dans le navigateur.
Admin : `/#admin` en local, `/admin` sur Netlify.

## Supabase
1. Créez un projet gratuit sur supabase.com, ouvrez **SQL Editor** et exécutez :

```sql
do $$ declare t text; begin
foreach t in array array['products','events','orders','tickets','users','logs'] loop
  execute format('create table if not exists %I(id text primary key, data jsonb not null)',t);
  execute format('alter table %I enable row level security',t);
  execute format('create policy "anon_all" on %I for all using (true) with check (true)',t);
end loop; end $$;
```
2. Remplissez `SUPABASE_URL` et `SUPABASE_ANON_KEY` dans `supabase-config.js`.
3. Changez `ADMIN_SETUP_CODE`, vérifiez les numéros Moov/Airtel et les frais de livraison (`FEES`).

## Déploiement
Push sur GitHub, puis Netlify > Add new site > Import from Git (publish directory `.`, pas de build).
**Créez le compte PATRON dès la mise en ligne** (premier accès à `/admin`).

## Flux
- Client : panier → paiement Moov/Airtel → déclaration (nom, téléphone, n° de transaction, montant, adresse/GPS) → `EN COURS DE CONFIRMATION`. Stock et recettes inchangés.
- Patron : **CONFIRMER LE PAIEMENT** → stock mis à jour, recettes comptées, billets QR générés, WhatsApp ouvert avec le détail (bouton de renvoi en secours). **REFUSER** → rien n'est compté.
- Billet : photo en grand, infos, petit QR, bouton « Télécharger l'image ». Scan : VALIDE puis DÉJÀ UTILISÉ.

## Limites de sécurité (à lire)
Cette version est 100 % côté navigateur. Avec la clé `anon` et la politique ci-dessus, **n'importe qui pouvant lire le code peut techniquement lire/écrire la base**, et `ADMIN_SETUP_CODE` est visible dans `supabase-config.js`. Les rôles, la déconnexion immédiate et l'anti-fraude sont donc appliqués par l'interface, pas par un serveur. Pour un usage réel avec de l'argent :
1. Passer les écritures sensibles (confirmation, stock, billets, admin) par des **Netlify Functions** avec la clé `service_role` (variable d'environnement) et vérifier les sessions côté serveur.
2. Remplacer la politique `anon_all` par des règles RLS strictes (lecture publique `products`/`events` uniquement).
3. Envoi WhatsApp automatique serveur : WhatsApp Business Cloud API (ici : ouverture du lien WhatsApp depuis le téléphone du Patron).
