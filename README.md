# Application EBank en microservices

EBank est une application bancaire de démonstration qui comprend une interface Angular en français et cinq microservices Spring Boot. Elle permet de consulter les clients et les comptes, de créer un client, d’ouvrir un compte courant ou d’épargne et d’interroger un assistant bancaire sur les données de démonstration.

## Tests des API dans Swagger UI

Ces captures montrent des réponses HTTP 200 des services clients, comptes et chatbot. Une fois les services démarrés, accédez à leurs interfaces Swagger via les liens [Clients](http://localhost:8056/swagger-ui/index.html), [Comptes](http://localhost:8057/swagger-ui/index.html) et [Chatbot](http://localhost:8058/swagger-ui/index.html).

### Service clients

| `GET /customers` | `GET /customers/{id}` |
| --- | --- |
| ![Liste des clients et réponse HTTP 200 dans Swagger UI](assets/Screenshot%202026-10-12%20124944.png) | ![Recherche d’un client par identifiant et réponse HTTP 200 dans Swagger UI](assets/Screenshot%202026-10-12%20125003.png) |

### Service comptes

| `GET /accounts` | `GET /accounts/{id}` |
| --- | --- |
| ![Liste des comptes bancaires et réponse HTTP 200 dans Swagger UI](assets/Screenshot%202026-10-13%20214126.png) | ![Recherche d’un compte par identifiant et réponse HTTP 200 dans Swagger UI](assets/Screenshot%202026-10-13%20214201.png) |

### Service chatbot

Les deux exemples appellent `GET /chat` avec un paramètre `query`.

| Demander la liste des clients | Demander la liste des clients et de leurs comptes |
| --- | --- |
| ![Le chatbot renvoie la liste des clients dans Swagger UI](assets/Screenshot%202026-10-14%20205213.png) | ![Le chatbot renvoie la liste des clients et de leurs comptes bancaires dans Swagger UI](assets/Screenshot%202026-10-14%20214707.png) |

## Architecture

```mermaid
flowchart LR
    UI[Interface Angular] --> Gateway[Spring Cloud Gateway]
    Gateway --> Customers[Service clients]
    Gateway --> Accounts[Service comptes]
    Gateway --> Bot[Service chatbot]
    Gateway -. découverte des services .-> Eureka[Registre Eureka]
    Accounts -->|OpenFeign| Customers
    Bot -->|MCP| Customers
    Bot -->|MCP| Accounts
    Bot -->|Spring AI| Groq[API Groq]
```

Le backend utilise Java 21, Spring Boot 4.1.1 et Spring Cloud 2025.1.3. Eureka enregistre les services du backend pour que la passerelle puisse acheminer chaque requête d’après le nom du service. Les services clients et comptes utilisent chacun une base de données H2 en mémoire. Au démarrage, ils créent trois clients et quinze comptes. Les données créées pendant une démonstration sont effacées au redémarrage du service correspondant.

L’interface utilise Angular 21, Bootstrap 5 et Angular Signal Forms. Le chatbot peut renvoyer une réponse complète ou du texte en continu. L’interface affiche ces réponses au format Markdown. Le service chatbot comprend aussi des adaptateurs Discord et Telegram.

| Composant | Port local | Rôle |
| --- | ---: | --- |
| `discovery-service` | 8761 | Registre de services Eureka |
| `customer-service` | 8056 | API REST des clients et outils MCP |
| `ebank-service` | 8057 | API REST des comptes et outils MCP |
| `gateway-service` | 9999 | Point d’entrée HTTP de l’interface |
| `ebankbot-service` | 8058 | Points d’accès du chatbot et adaptateurs de messagerie |
| `angular-front` | 4200 | Application bancaire web |

## Démarrage en local

Installez le JDK 21 et Node.js 24 avec npm 11. Chaque module du backend peut être démarré avec le Maven Wrapper fourni. Les commandes ci-dessous utilisent Windows PowerShell. Sous macOS ou Linux, utilisez `./mvnw` et définissez les variables d’environnement du shell avec `export`.

Depuis la racine du dépôt, exécutez chaque commande dans un terminal distinct, dans l’ordre indiqué. Attendez le démarrage d’Eureka avant de lancer le service clients. Lancez le service comptes une fois le service clients enregistré dans Eureka. Le service comptes appelle l’API clients lors de la création des comptes de démonstration.

```powershell
.\mvnw.cmd -f discovery-service/pom.xml spring-boot:run
.\mvnw.cmd -f customer-service/pom.xml spring-boot:run
.\mvnw.cmd -f ebank-service/pom.xml spring-boot:run
.\mvnw.cmd -f gateway-service/pom.xml spring-boot:run
```

Consultez le registre des services à l’adresse [localhost:8761](http://localhost:8761/). La passerelle peut avoir besoin d’un court délai pour actualiser son registre avant que les routes des clients et des comptes répondent.

Pour obtenir des réponses du chatbot en direct, démarrez son service une fois les services clients et comptes opérationnels. Définissez des identifiants valides pour Groq, Discord et Telegram dans le terminal qui lance le bot. Les écrans bancaires fonctionnent avec les quatre services ci-dessus pendant la configuration du chatbot.

```powershell
$env:GROQ_API_KEY = '<your Groq API key>'
$env:DISCORD_TOKEN = '<your Discord bot token>'
$env:TELEGRAM_TOKEN = '<your Telegram bot token>'
.\mvnw.cmd -f ebankbot-service/pom.xml spring-boot:run
```

Démarrez Angular dans un autre terminal depuis la racine du dépôt.

```powershell
cd angular-front
npm ci
npm start
```

Ouvrez l’application bancaire à l’adresse [localhost:4200](http://localhost:4200/). Par défaut, Angular envoie les requêtes API à `http://localhost:9999`. La passerelle accepte les requêtes du navigateur provenant de `http://localhost:4200` et de `http://127.0.0.1:4200`.

## API de la passerelle

Tous les chemins sont relatifs à `http://localhost:9999`.

| Méthode | Chemin | Description |
| --- | --- | --- |
| `GET`, `POST` | `/CUSTOMER-SERVICE/customers` | Lister ou créer des clients |
| `GET` | `/CUSTOMER-SERVICE/customers/{id}` | Récupérer un client |
| `GET`, `POST` | `/EBANK-SERVICE/accounts` | Lister ou créer des comptes |
| `GET` | `/EBANK-SERVICE/accounts/{id}` | Récupérer un compte et le client associé |
| `GET` | `/EBANKBOT-SERVICE/chat?query=Bonjour` | Demander une réponse textuelle |
| `GET` | `/EBANKBOT-SERVICE/chatStream?query=Bonjour` | Demander une réponse textuelle en continu |

## Captures d’écran de l’interface

### Comptes

La liste des comptes affiche le solde, le type, la date de création et l’identifiant du client pour chaque compte. Elle comprend le compte d’épargne créé lors des tests dans le navigateur.

![Liste des comptes bancaires avec les comptes de démonstration et le nouveau compte d’épargne](assets/ebank-accounts.png)

### Créer un client

Le formulaire valide le nom et l’adresse e-mail du client avant d’activer le bouton **Enregistrer**.

![Formulaire de création rempli avec le nom et l’adresse e-mail du client de démonstration](assets/ebank-new-customer.png)

### Clients

Après l’enregistrement, le nouveau client apparaît aux côtés des clients de démonstration.

![Liste des clients avec le nouveau client de démonstration](assets/ebank-customers.png)

### Ouvrir un compte

Choisissez le client et le type de compte, puis saisissez un solde initial d’au moins 1 000.

![Formulaire d’ouverture de compte avec un solde de 2 500 et le nouveau client sélectionné](assets/ebank-new-account.png)

### Confirmation de la création du compte

Une fois la requête acceptée par la passerelle, le formulaire affiche l’identifiant du nouveau compte.

![Formulaire affichant la confirmation de création et l’identifiant du compte](assets/ebank-account-created.png)

### Chatbot

Le test dans le navigateur a utilisé un modèle de test local pour le chatbot. Ce modèle a demandé au service chatbot de récupérer les données des comptes via MCP, puis a utilisé les résultats pour indiquer le nombre de comptes.

![Le chatbot EBank affiche une réponse en continu indiquant le nombre de comptes](assets/ebank-chatbot.png)

## Intégrations Discord et Telegram

### Discord

Discord confirme que le bot `ebank` a été autorisé et ajouté au serveur `Ebank`.

![Confirmation Discord de l’ajout du bot EBank au serveur](assets/Screenshot%202026-10-15%20120904.png)

### Telegram

La conversation Telegram montre le bot qui liste les clients, puis indique les comptes et le solde total du client d’identifiant `1`.

| Liste des clients | Comptes du client d’identifiant `1` |
| --- | --- |
| ![Le bot EBank renvoie la liste des clients dans une conversation Telegram](assets/Screenshot%202026-10-15%20124127.png) | ![La conversation Telegram affiche les comptes et le solde total du client d’identifiant 1](assets/Screenshot%202026-10-15%20124158.png) |

