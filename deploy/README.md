# Deploying NPIP to a VPS

One server runs four containers with Docker Compose:

| Service | What it does | Exposed |
|---|---|---|
| `caddy` | HTTPS (automatic Let's Encrypt certificates), forwards to `web` | ports 80, 443 |
| `web` | The Next.js portal | internal |
| `api` | Local portal API for operator data the production NPIP API doesn't offer yet | internal |
| `db` | PostgreSQL for the local portal data | internal |

Admin and insurer sign-in, operator registration and vehicle registration use the production NPIP API (`API_URL`). Operator portal accounts and the operator-side ticket and vehicle data live in the local database.

## 1. Server requirements

- Ubuntu 22.04 or 24.04 (any Linux with Docker works), 2 GB RAM or more. The web build needs about 2 GB, so add swap on smaller servers.
- A domain or subdomain whose DNS **A record points at the server's IP**.
- Ports 80 and 443 open.

Install Docker:

```sh
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER   # then log out and back in
```

Optional swap for 1–2 GB servers:

```sh
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Firewall, if `ufw` is used:

```sh
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443/tcp && sudo ufw allow 443/udp && sudo ufw enable
```

## 2. Get the code onto the server

With git:

```sh
git clone <your repository URL> /opt/npip
```

Or copy from your machine, leaving out build output and local secrets:

```sh
rsync -az --exclude node_modules --exclude .next --exclude dist --exclude '.env*' \
  ./ user@SERVER_IP:/opt/npip/
```

## 3. Configure

```sh
cd /opt/npip
cp deploy/prod.env.example deploy/prod.env
nano deploy/prod.env
```

Set:
- `DOMAIN`: for example `npip.example.co.tz`, without `https://`.
- `NEXTAUTH_SECRET`: run `openssl rand -base64 48`.
- `POSTGRES_PASSWORD`: run `openssl rand -hex 24`.

Keep `deploy/prod.env` private. It is in `.gitignore`.

## 4. Start

```sh
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env up -d --build
```

The first build takes a few minutes. Once Caddy has a certificate, the site is live at `https://DOMAIN`.

Check on it:

```sh
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env ps
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env logs -f web api caddy
```

## 5. First use

1. Sign in at `https://DOMAIN/login` with your **production NPIP admin account**.
2. Register each transport operator under **Operators → Register operator**, including a portal password. Their account is created in the production API and in the portal.
3. Insurers register themselves at `/register` using their TIN.

## Updating

```sh
cd /opt/npip
git pull            # or rsync again
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env up -d --build
```

The API applies database schema changes on start. It refuses any change that would delete data, and then the API logs explain what is needed.

## Backups

```sh
# Back up
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env exec -T db \
  pg_dump -U npip npip | gzip > npip-$(date +%F).sql.gz

# Restore into an empty database
gunzip -c npip-YYYY-MM-DD.sql.gz | docker compose -f docker-compose.prod.yml --env-file deploy/prod.env exec -T db psql -U npip npip
```

Example cron job for a nightly backup at 02:00:

```
0 2 * * * cd /opt/npip && docker compose -f docker-compose.prod.yml --env-file deploy/prod.env exec -T db pg_dump -U npip npip | gzip > /var/backups/npip-$(date +\%F).sql.gz
```

## Troubleshooting

- **No certificate or the site doesn't load:** check that DNS points at the server (`dig +short DOMAIN`), that ports 80 and 443 are open, and `docker compose ... logs caddy`.
- **Sign-in fails for admins or insurers:** the production NPIP API must be reachable from the server (`curl -I https://niipapi.akiliapp.co.tz`).
- **The web build is killed during `--build`:** the server ran out of memory. Add swap (step 1).
