# Deploying NPIP to a VPS

One server runs four containers with Docker Compose:

| Service | What it does | Exposed |
|---|---|---|
| `caddy` | Optional. HTTPS (automatic Let's Encrypt certificates), forwards to `web` | ports 80, 443 |
| `web` | The Next.js portal | `127.0.0.1:3100` (this server only) |
| `api` | Local portal API for operator data the production NPIP API doesn't offer yet | internal |
| `db` | PostgreSQL for the local portal data | internal |

Everything is created under the project name `npip` (containers `npip-web-1` and so on, network `npip_default`, volumes `npip_db-data` and so on), so other Docker projects on the same server are not affected. The only shared resources are ports: 80 and 443 if you include Caddy, and `127.0.0.1:3100` for the web app (set `WEB_PORT` to change it).

Admin and insurer sign-in, operator registration and vehicle registration use the production NPIP API (`API_URL`). Operator portal accounts and the operator-side ticket and vehicle data live in the local database.

## 1. Server requirements

- Ubuntu 22.04 or 24.04 (any Linux with Docker works), 2 GB RAM or more. The web build needs about 2 GB, so add swap on smaller servers.
- A domain or subdomain whose DNS **A record points at the server's IP**.
- Ports 80 and 443 reachable from the internet.

### Is something already using ports 80 and 443?

```sh
docker ps --format 'table {{.Names}}\t{{.Ports}}'
ss -ltnp | grep -E ':(80|443|3100) '
```

- **Nothing on 80 or 443:** use **option A** in step 4, which includes Caddy.
- **nginx, Traefik, Caddy or another container already on 80/443:** use **option B** in step 4, which leaves Caddy out and adds a site to the proxy you already have.
- **Something on 3100:** set `WEB_PORT` to a free port in `deploy/prod.env`.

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

Firewall: if `ufw` is **already enabled**, allow the web ports. Don't turn on a firewall that isn't already running, because it can block services the server already provides.

```sh
sudo ufw status            # only if it says "active":
sudo ufw allow 80 && sudo ufw allow 443/tcp && sudo ufw allow 443/udp
```

## 2. Get the code onto the server

With git:

```sh
git clone <your repository URL> ~/npip
```

Or copy from your machine, leaving out build output and local secrets:

```sh
rsync -az --exclude node_modules --exclude .next --exclude dist --exclude '.env*' \
  ./ user@SERVER_IP:~/npip/
```

## 3. Configure

```sh
cd ~/npip
cp deploy/prod.env.example deploy/prod.env
nano deploy/prod.env
```

Set:
- `DOMAIN`: for example `npip.example.co.tz`, without `https://`.
- `NEXTAUTH_SECRET`: run `openssl rand -base64 48`.
- `POSTGRES_PASSWORD`: run `openssl rand -hex 24`.

Keep `deploy/prod.env` private. It is in `.gitignore`.

## 4. Start

The first build takes a few minutes.

### Option A: ports 80 and 443 are free (Caddy handles HTTPS)

```sh
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env --profile caddy up -d --build
```

Once Caddy has a certificate, the site is live at `https://DOMAIN`. Keep `--profile caddy` on later `up` commands too.

### Option B: an existing proxy owns ports 80 and 443

```sh
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env up -d --build
```

The portal now answers on `http://127.0.0.1:3100`, reachable from this server only. Add a site for `DOMAIN` to your existing proxy that forwards to it. For host nginx, for example:

```nginx
# /etc/nginx/sites-available/npip
server {
    listen 80;
    server_name npip-web.akiliapp.co.tz;

    client_max_body_size 20m;

    location / {
        proxy_pass http://127.0.0.1:3100;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```sh
sudo ln -s /etc/nginx/sites-available/npip /etc/nginx/sites-enabled/npip
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d npip-web.akiliapp.co.tz    # adds HTTPS
```

If the existing proxy runs in a container, it can't reach `127.0.0.1` on the host. Either run it with host networking, or join it to this stack's network (`docker network connect npip_default <proxy-container>`) and forward to `http://web:3000` instead.

### Check on it

```sh
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env ps
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env logs -f web api
```

## 5. First use

1. Sign in at `https://DOMAIN/login` with your **production NPIP admin account**.
2. Register each transport operator under **Operators → Register operator**, including a portal password. Their account is created in the production API and in the portal.
3. Insurers register themselves at `/register` using their TIN.

## Showcase mode (temporary)

For a demo before real production accounts are available, the portal can let seeded local accounts sign in.

```sh
# 1. In deploy/prod.env
ENABLE_LOCAL_ACCOUNTS=true

# 2. Apply it, add the demo data and accounts, then replace their published passwords
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env up -d web
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env exec api pnpm --filter @tiips/db seed
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env exec api pnpm --filter @tiips/db showcase-accounts
```

The last command prints new random passwords for `admin@npip.co.tz`, `insurer@npip.co.tz` and `vendor@npip.co.tz` once. Save them. It also locks the other seeded accounts. **Always run it after the seed**, because the seed resets every seeded account to the password published in this repository.

A local admin has no production token, so production-only pages (such as the operators list) show an error in showcase mode. To leave showcase mode, set `ENABLE_LOCAL_ACCOUNTS=false` and run the `up -d web` command again.

## Updating

```sh
cd ~/npip
git pull            # or rsync again
docker compose -f docker-compose.prod.yml --env-file deploy/prod.env up -d --build   # add --profile caddy for option A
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
0 2 * * * cd ~/npip && docker compose -f docker-compose.prod.yml --env-file deploy/prod.env exec -T db pg_dump -U npip npip | gzip > /var/backups/npip-$(date +\%F).sql.gz
```

## Troubleshooting

- **No certificate or the site doesn't load:** check that DNS points at the server (`dig +short DOMAIN`), that ports 80 and 443 are open, and `docker compose ... logs caddy`.
- **Sign-in fails for admins or insurers:** the production NPIP API must be reachable from the server (`curl -I https://niipapi.akiliapp.co.tz`).
- **The web build is killed during `--build`:** the server ran out of memory. Add swap (step 1).
