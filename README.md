# DevOps-project – Zelfgehoste infrastructuur

## 1. Projectoverzicht

Dit project realiseert een zelfgehoste infrastructuur met Docker Compose op een Windows-computer met WSL2.

De infrastructuur bestaat uit verschillende diensten die in afzonderlijke Docker-containers draaien.

De belangrijkste onderdelen zijn:

- **Traefik** – Reverse proxy die inkomend verkeer naar de juiste diensten doorstuurt.
- **Tailscale Funnel** – Zorgt voor publieke HTTPS-toegang tot de infrastructuur.
- **Authentik** – Verzorgt authenticatie en toegangscontrole via ForwardAuth.
- **Task Manager** – Zelfontwikkelde applicatie met een React-frontend, Node.js-backend en PostgreSQL-database.
- **Piwigo** – Fotogalerij met een MariaDB-database.
- **Glance** – Dashboard waarop informatie en diensten worden weergegeven.
- **Beszel** – Monitoring van de infrastructuur.
- **GitHub Actions** – Automatiseert deployment en back-ups.

De verschillende diensten worden beheerd met Docker Compose. Persistente Docker-volumes zorgen ervoor dat gegevens behouden blijven wanneer containers opnieuw worden gestart.

## 2. Publieke toegang

De infrastructuur is publiek toegankelijk via Tailscale Funnel.

**Hoofd-URL:**

https://loeyb.tail3add92.ts.net

### Beschikbare diensten

| Dienst | URL |
|---|---|
| Hoofdpagina | https://loeyb.tail3add92.ts.net/ |
| Setup-pagina | https://loeyb.tail3add92.ts.net/setup/ |
| Task Manager | https://loeyb.tail3add92.ts.net/tasks/ |
| Task Manager API | https://loeyb.tail3add92.ts.net/api/ |
| Glance | https://loeyb.tail3add92.ts.net/dashboard/ |
| Piwigo | https://loeyb.tail3add92.ts.net/photos/ |
| Beszel | https://loeyb.tail3add92.ts.net/monitoring/ |
| Authentik | https://loeyb.tail3add92.ts.net:8443 |

Sommige diensten zijn beveiligd met Authentik en vereisen authenticatie voordat ze toegankelijk zijn.

De hostcomputer moet ingeschakeld blijven en Docker en Tailscale Funnel moeten actief zijn om de diensten publiek bereikbaar te houden.

## 3. Benodigdheden

Om het project uit te voeren, zijn de volgende software en configuraties nodig:

- Windows-besturingssysteem.
- WSL2 met Ubuntu.
- Docker Desktop.
- Docker Compose.
- Git.
- Tailscale met Funnel ingeschakeld.
- Een GitHub-repository.
- Een geconfigureerde GitHub Actions self-hosted runner voor automatische deployment.

## 4. Omgevingsvariabelen configureren

Omgevingsvariabelen worden gebruikt voor de configuratie van databasegegevens, authenticatiegeheimen en service-instellingen.

Om veiligheidsredenen worden de echte omgevingsbestanden niet opgenomen in de GitHub-repository.

Er zijn twee voorbeeldbestanden voorzien:

- `.env.example`
- `auth/.env.example`

### 4.1 Hoofdbestand voor omgevingsvariabelen

Maak in de hoofdmap van het project een `.env`-bestand aan op basis van `.env.example`.

Dit bestand bevat de volgende variabelen:

| Variabele | Beschrijving |
|---|---|
| `TASK_MANAGER_DB_PASSWORD` | Wachtwoord voor de PostgreSQL-database van Task Manager |
| `PIWIGO_DB_PASSWORD` | Wachtwoord voor de MariaDB-database van Piwigo |
| `PIWIGO_TIMEZONE` | Tijdzone die door Piwigo wordt gebruikt |
| `PIWIGO_UID` | Gebruikers-ID die door Piwigo wordt gebruikt |
| `PIWIGO_GID` | Groeps-ID die door Piwigo wordt gebruikt |
| `BESZEL_AGENT_KEY` | Sleutel voor de Beszel-agent |
| `BESZEL_AGENT_TOKEN` | Authenticatietoken voor de Beszel-agent |

### 4.2 Authentik-omgevingsbestand

Maak in de map `auth/` een `.env`-bestand aan op basis van `auth/.env.example`.

Dit bestand bevat:

| Variabele | Beschrijving |
|---|---|
| `PG_DB` | Naam van de Authentik PostgreSQL-database |
| `PG_USER` | Gebruikersnaam voor PostgreSQL |
| `PG_PASS` | Wachtwoord voor PostgreSQL |
| `AUTHENTIK_SECRET_KEY` | Geheime sleutel die door Authentik wordt gebruikt |
| `AUTHENTIK_IMAGE` | Docker-image van Authentik |
| `AUTHENTIK_TAG` | Versie van de Authentik-image |

Vervang alle voorbeeldwaarden door de correcte configuratie.

**Belangrijk:** Commit nooit echte wachtwoorden, tokens of geheime sleutels naar GitHub.

## 5. De infrastructuur starten

Open een terminal in de hoofdmap van het project.

### 5.1 De hoofdservices starten

Voer het volgende commando uit:

```bash
docker compose up -d
```

### 5.2 Authentik starten

Voer het volgende commando uit:

```bash
docker compose -p auth \
  --project-directory auth \
  --env-file auth/.env \
  -f auth/compose.yml up -d
```

### 5.3 Controleren of de containers actief zijn

Controleer de hoofdservices:

```bash
docker compose ps
```

Controleer Authentik:

```bash
docker compose -p auth ps
```

### 5.4 De services stoppen

Stop de hoofdservices:

```bash
docker compose down
```

Stop Authentik:

```bash
docker compose -p auth \
  --project-directory auth \
  --env-file auth/.env \
  -f auth/compose.yml down
```

Persistente Docker-volumes blijven behouden wanneer `docker compose down` wordt uitgevoerd, tenzij ze expliciet worden verwijderd.

## 6. Publieke toegang configureren

Traefik fungeert als reverse proxy voor de infrastructuur.

Inkomende verzoeken worden op basis van de geconfigureerde routeringsregels doorgestuurd naar de juiste diensten.

Tailscale Funnel zorgt voor externe HTTPS-toegang via de publieke Tailscale-hostnaam.

De volgende onderdelen moeten actief zijn om publieke toegang mogelijk te maken:

- Docker Desktop.
- Traefik.
- Tailscale.
- Tailscale Funnel.

Wanneer de hostcomputer offline is of Tailscale Funnel niet actief is, zijn de publieke diensten niet meer bereikbaar.

## 7. Authenticatie

Authentik wordt gebruikt voor centrale authenticatie en toegangscontrole.

Traefik gebruikt de ForwardAuth-middleware om te controleren of een gebruiker geauthenticeerd is voordat toegang tot beveiligde diensten wordt toegestaan.

Gebruikers die niet ingelogd zijn, worden doorgestuurd naar de aanmeldpagina van Authentik.

### Demo-account voor evaluatie

Voor de evaluatie wordt een afzonderlijk account voorzien.

- **Gebruikersnaam:** [VUL DEMO-GEBRUIKERSNAAM IN]
- **Wachtwoord:** [VUL DEMO-WACHTWOORD IN]

Deze gegevens zijn uitsluitend bedoeld voor de evaluatie van dit project.

## 8. Back-upstrategie

Het project bevat een back-upscript op de volgende locatie:

`backup/backup.sh`

Dit script maakt back-ups van verschillende onderdelen van de infrastructuur.

### 8.1 Databaseback-ups

De volgende databases worden geback-upt:

- PostgreSQL-database van Task Manager.
- MariaDB-database van Piwigo.
- PostgreSQL-database van Authentik.

### 8.2 Back-ups van persistente volumes

Daarnaast worden de volgende Docker-volumes gearchiveerd:

- Piwigo-configuratie.
- Piwigo-foto's.
- Beszel-monitoringgegevens.

### 8.3 Omgevingsbestanden

Het back-upscript bewaart ook de omgevingsbestanden die nodig zijn om de infrastructuur te herstellen.

### 8.4 Opslaglocatie

Back-ups worden lokaal opgeslagen in de map:

`backups/`

Bij elke uitvoering wordt een nieuwe map aangemaakt met een tijdstempel.

Voorbeeld:

`backups/2026-12-14_23-20-16/`

### 8.5 Automatische back-ups

GitHub Actions is geconfigureerd om het back-upscript automatisch volgens het ingestelde schema uit te voeren.

De back-upworkflow kan ook handmatig gestart worden via GitHub Actions.

### 8.6 Beperkingen van de back-upstrategie

Momenteel worden de back-ups lokaal op de hostcomputer opgeslagen.

Externe opslag en encryptie zijn aanbevolen verbeteringen.

Een volledige herstelprocedure (restore) werd nog niet getest.

## 9. CI/CD

GitHub Actions wordt gebruikt om deployment en back-upactiviteiten te automatiseren.

### 9.1 Deploymentworkflow

De deploymentworkflow bevindt zich in:

`.github/workflows/deploy.yml`

Deze workflow gebruikt een self-hosted Windows runner om deploymentcommando's op de hostcomputer uit te voeren.

De runner moet geïnstalleerd, geconfigureerd en actief zijn voordat de deploymentworkflow kan worden uitgevoerd.

### 9.2 Back-upworkflow

De back-upworkflow bevindt zich in:

`.github/workflows/backup.yml`

Deze workflow voert het back-upscript uit en slaat de gegenereerde back-upbestanden lokaal op de hostcomputer op.

De workflow ondersteunt zowel automatische uitvoering volgens een schema als handmatige uitvoering.

## 10. Manuele stappen voor de evaluator

De volgende stappen kunnen worden gebruikt om de infrastructuur te bekijken en te evalueren.

1. Open de publieke project-URL:

   https://loeyb.tail3add92.ts.net

2. Navigeer naar een beveiligde applicatie, bijvoorbeeld Task Manager.

3. Indien gevraagd, meld je aan via Authentik met de demo-accountgegevens uit deze README.

4. Na een succesvolle aanmelding wordt de applicatie toegankelijk.

5. Via de hoofdpagina kunnen de beschikbare diensten worden verkend.

### Belangrijk

De infrastructuur wordt gehost op een persoonlijke computer.

De hostcomputer moet online blijven en Docker en Tailscale Funnel moeten actief zijn om de applicaties publiek toegankelijk te houden.

## 11. Beveiliging en gekende beperkingen

De volgende beveiligingsmaatregelen zijn geïmplementeerd:

- Echte omgevingsbestanden worden uitgesloten van Git.
- Back-upbestanden worden uitgesloten van Git.
- Authentik verzorgt de centrale authenticatie.
- Traefik ForwardAuth beveiligt de geconfigureerde applicaties.
- Databaseservices zijn niet bedoeld om rechtstreeks publiek toegankelijk te zijn.
- Persistente gegevens worden opgeslagen in Docker-volumes.

### Gekende beperkingen en mogelijke verbeteringen

- Back-ups worden momenteel lokaal opgeslagen en zouden ook naar externe opslag gekopieerd moeten worden.
- Encryptie van back-ups moet nog worden geïmplementeerd.
- Een volledige restore-test moet nog worden uitgevoerd om de herstelprocedure te controleren.
- Verdere verbeteringen op het vlak van monitoring en beveiliging zijn mogelijk.