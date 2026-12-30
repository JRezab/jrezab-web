# Nasazení na VPS

Web běží na `https://jrezab.cz` jako kontejner s Node (kvůli formuláři), na serveru v `/srv/jrezab-web`.
DNS pro `jrezab.cz` i `*.jrezab.cz` už míří na VPS.

## První nasazení

1. **Složka a nastavení.** `.env` má stejné dvě hodnoty jako tady: `NUXT_RESEND_API_KEY` a `NUXT_CONTACT_TO`.
   ```powershell
   ssh ovh-vps 'mkdir -p /srv/jrezab-web'
   scp .env ovh-vps:/srv/jrezab-web/.env
   ssh ovh-vps 'chmod 600 /srv/jrezab-web/.env'
   .\deploy\deploy.ps1
   ```
2. **Sdílený Caddy:** zálohovat `/srv/caddy/Caddyfile`, přidat bloky a
   `cd /srv/caddy && docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile`:
   ```
   jrezab.cz {
   	encode zstd gzip
   	header {
   		Strict-Transport-Security "max-age=31536000"
   		X-Content-Type-Options nosniff
   		Referrer-Policy strict-origin-when-cross-origin
   		-Server
   	}
   	reverse_proxy jrezab-web:3000
   }

   www.jrezab.cz {
   	redir https://jrezab.cz{uri} 301
   }
   ```
3. **Vyzkoušet:** obě jazykové verze a odeslání zprávy z formuláře.

## Další verze

Commit a `.\deploy\deploy.ps1`. Když build selže, dál běží předchozí verze; její kód zůstává v `src.old`.
Po změně `.env`: `docker compose -p jrezab-web -f src/deploy/docker-compose.yml --env-file .env up -d`.
Log formuláře: stejný příkaz s `logs app`.
