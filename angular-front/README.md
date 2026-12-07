# Frontend Angular — EBank (part03)

Implémentation du frontend du cours : **Angular 21**, composants standalone, CSS,
Bootstrap 5 et Bootstrap Icons, sans SSR.

## Démarrer

Node.js 22.12+ ou 24 et npm sont nécessaires.

```bash
cd angular-front
npm ci
npm start
```

Ouvrir **http://localhost:4200**.
Sous PowerShell, si l’exécution de `npm.ps1` est bloquée, utiliser `npm.cmd`
(`npm.cmd ci`, `npm.cmd start`) sans modifier la politique de sécurité.

Le backend doit être lancé dans cet ordre :

1. `discovery-service` (Eureka : http://localhost:8761).
2. `customer-service` (8056), puis `ebank-service` (8057).
3. `gateway-service` (9999).
4. `ebankbot-service` (8058), avec sa configuration LLM et MCP existante.

Attendre que les services soient enregistrés dans Eureka. L’interface comptes/clients
peut être utilisée sans démarrer le chatbot.

## Fonctionnalités du cours

| Route | Fonction |
| --- | --- |
| `/accounts` | Tableau des comptes : ID, solde, création, type, ID client |
| `/customers` | Tableau des clients : ID, nom, email |
| `/new-account` | Création d’un compte avec Signal Forms |
| `/new-customer` | Création d’un client avec Signal Forms |
| `/bot` | Question au chatbot, réponse Markdown, mode classique ou streaming |

- Navbar Bootstrap avec menus déroulants, bundle JS et `router-outlet`.
- Injection via `inject()`, modèles TypeScript et états `SUCCESS` / `ERROR`.
- Requêtes de lecture consommées dans les templates avec `AsyncPipe`, `@if` et `@for`.
- Transformations RxJS avec `map`, `catchError` et `of`.
- `LoadingService` basé sur les signals et intercepteur fonctionnel utilisant `finalize`.
  Le spinner est centralisé dans le layout et reste visible jusqu’à la fin de toutes
  les requêtes, y compris lors d’une erreur, d’une annulation ou du streaming.
- Intercepteur enregistré via `provideHttpClient(withInterceptors([loadingInterceptor]))`.
- Chat classique avec `responseType: 'text'` et paramètres encodés par `HttpParams`.
- Streaming avec `observe: 'events'`, `reportProgress: true`,
  `HttpEventType.Sent`, `DownloadProgress.partialText` et `Response.body`.
  Le texte partiel est **cumulatif** : il remplace le contenu affiché, sans concaténation.
- Markdown via `ngx-markdown`, `provideMarkdown()` et `<markdown [data]="...">`.
  La sanitation Angular reste activée.
- Signal Forms (`@angular/forms/signals`, API expérimentale dans Angular 21) :
  `form`, `[formField]`, validateurs et messages d’erreur. Pour le compte :
  solde minimum 1 000, type obligatoire de 4 caractères minimum, choix d’un client.
  Les types de compte reprennent les valeurs du backend : `Current Account` / `Saving Account`.
- Les sauvegardes utilisent `submit()` et `firstValueFrom()` ; aucune souscription
  manuelle à nettoyer dans les composants.

## Communication avec le backend

L’URL de la gateway se configure dans `src/environments/environment.ts`.
Les appels passent tous par la gateway, jamais directement par les microservices :

```text
GET / POST http://localhost:9999/EBANK-SERVICE/accounts
GET / POST http://localhost:9999/CUSTOMER-SERVICE/customers
GET        http://localhost:9999/EBANKBOT-SERVICE/chat?query=...
GET        http://localhost:9999/EBANKBOT-SERVICE/chatStream?query=...
```

Les noms correspondent à ceux du projet actuel et des routes Discovery.
Le commit ajoute les deux adaptations backend présentées dans le cours :

- CORS centralisé dans `gateway-service/src/main/resources/application.yml`.
  Seules les origines locales du frontend et les méthodes utilisées sont autorisées,
  plutôt qu’une ouverture globale `*`.
- `/chatStream` dans le contrôleur du chatbot et `chatStream()` dans l’agent :
  `Flux<String>` obtenu par `.stream().content()`. Le flux est du **texte brut**
  (`text/plain`), pas du SSE : aucun préfixe `data:` à parser dans Angular.

Les fonctions modifier/supprimer ne sont pas ajoutées : ces endpoints n’existent
pas dans ce backend. Les clés LLM et les tokens restent uniquement côté backend.

## Vérifications

```bash
npm test -- --watch=false
npm run build
```

Les tests frontend couvrent les listes, erreurs, formulaires, navigation, Markdown,
événements de streaming et chargements concurrents, avec un backend HTTP simulé.
Les tests backend ciblés s’exécutent depuis la racine du dépôt, sans LLM ni Eureka :

```powershell
.\mvnw.cmd -f ebankbot-service/pom.xml "-Dtest=EbankChatbotControllerTests" test
.\mvnw.cmd -f gateway-service/pom.xml "-Dtest=GatewayCorsConfigurationTests" test
```

Pour un test complet avec les services démarrés :

1. Afficher `/accounts` et `/customers`, vérifier les tableaux.
2. Créer un client, puis un compte associé (tester aussi un solde inférieur à 1 000).
3. Dans `/bot`, demander « Liste des comptes bancaires sous forme de tableau ».
4. Vérifier le spinner et l’affichage progressif, puis désactiver le streaming
   pour tester la réponse classique.
5. Arrêter la gateway et actualiser une liste : un message d’erreur doit s’afficher,
   et le spinner doit disparaître.
