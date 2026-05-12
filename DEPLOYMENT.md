# Complete Deployment Guide (AWS EC2 Ubuntu)

This document provides full instructions and commands to complete the assignment end-to-end.

---

## 1) Prerequisites

- AWS account
- EC2 key pair (`.pem`)
- This project code on your local machine
- Git installed locally (optional but recommended)

---

## 2) Launch EC2 Ubuntu Instance

1. Go to AWS Console -> EC2 -> Launch Instance
2. Name: `fullstack-assignment`
3. AMI: Ubuntu Server (latest LTS)
4. Instance type: `t2.micro` (free-tier) or higher
5. Key pair: select/create key pair
6. Network settings -> Security Group inbound rules:
   - SSH `22` -> Source: My IP
   - HTTP `80` -> Source: Anywhere (`0.0.0.0/0`)
   - Custom TCP `5000` -> Source: Anywhere (`0.0.0.0/0`)
7. Launch instance

After launch, copy:
- Public IPv4 address (example: `13.201.10.25`)

---

## 3) Connect to EC2 via SSH

From your local terminal:

```bash
chmod 400 your-key.pem
ssh -i "your-key.pem" ubuntu@<EC2_PUBLIC_IP>
```

Example:

```bash
ssh -i "fullstack-key.pem" ubuntu@13.201.10.25
```

---

## 4) Update Server and Install Required Software

Run on EC2:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx git curl
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

Verify:

```bash
node -v
npm -v
pm2 -v
nginx -v
```

---

## 5) Upload Project to EC2

Choose one method.

### Method A: Clone from GitHub

```bash
cd /home/ubuntu
git clone <YOUR_GITHUB_REPO_URL> full-stack-application
cd /home/ubuntu/full-stack-application
```

### Method B: Copy from local machine using SCP

Run from local machine:

```bash
scp -i "your-key.pem" -r "full-stack-application" ubuntu@<EC2_PUBLIC_IP>:/home/ubuntu/
```

Then on EC2:

```bash
cd /home/ubuntu/full-stack-application
```

---

## 6) Backend Deployment (Node + Express + PM2)

### 6.1 Install backend dependencies

```bash
cd /home/ubuntu/full-stack-application/backend
npm install
```

### 6.2 Start backend with PM2

```bash
pm2 start ecosystem.config.js
pm2 status
pm2 logs fullstack-backend --lines 50
```

### 6.3 Save process and enable auto-start after reboot

```bash
pm2 save
pm2 startup systemd -u ubuntu --hp /home/ubuntu
```

Run the command shown by `pm2 startup` output (important), then run:

```bash
pm2 save
```

### 6.4 Test backend locally on server

```bash
curl http://localhost:5000/api/message
```

Expected:

```json
{"success":true,"message":"Backend connected successfully"}
```

### 6.5 Test backend publicly

Open in browser or Postman:

```text
http://<EC2_PUBLIC_IP>:5000/api/message
```

---

## 7) Frontend Deployment (React + Vite + Nginx)

### 7.1 Install frontend dependencies

```bash
cd /home/ubuntu/full-stack-application/frontend
npm install
```

### 7.2 Create environment file

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_BASE_URL=http://<EC2_PUBLIC_IP>:5000
```

You can edit using:

```bash
nano .env
```

### 7.3 Build frontend

```bash
npm run build
```

Build output folder: `dist/`

### 7.4 Deploy frontend build to Nginx web root

```bash
sudo rm -rf /var/www/html/*
sudo cp -r /home/ubuntu/full-stack-application/frontend/dist/* /var/www/html/
```

### 7.5 Enable and restart Nginx

```bash
sudo systemctl restart nginx
sudo systemctl enable nginx
sudo systemctl status nginx
```

### 7.6 Test frontend publicly

Open in browser:

```text
http://<EC2_PUBLIC_IP>
```

You should see:
- Heading
- Loading state first
- API response message from backend

---

## 8) Verify Frontend-Backend Integration

1. Open frontend URL:
   - `http://<EC2_PUBLIC_IP>`
2. Confirm UI shows:
   - `Success: true`
   - `Message: Backend connected successfully`
3. Stop backend temporarily to test error state:

```bash
pm2 stop fullstack-backend
```

Refresh frontend -> should show error message.

Start backend again:

```bash
pm2 start fullstack-backend
```

Refresh frontend -> success response should return.

---

## 9) Restart Persistence Test (Assignment Requirement)

Run:

```bash
sudo reboot
```

Reconnect SSH after 1-2 minutes:

```bash
ssh -i "your-key.pem" ubuntu@<EC2_PUBLIC_IP>
```

Verify backend:

```bash
pm2 status
curl http://localhost:5000/api/message
```

Verify frontend:

```bash
sudo systemctl status nginx
```

Open browser:
- `http://<EC2_PUBLIC_IP>`

If both work after reboot, restart requirement is completed.

---

## 10) Commands Cheat Sheet

### Backend PM2 commands

```bash
pm2 status
pm2 logs fullstack-backend
pm2 restart fullstack-backend
pm2 stop fullstack-backend
pm2 delete fullstack-backend
pm2 save
```

### Nginx commands

```bash
sudo systemctl status nginx
sudo systemctl restart nginx
sudo systemctl reload nginx
sudo nginx -t
```

### Rebuild and redeploy frontend after code changes

```bash
cd /home/ubuntu/full-stack-application/frontend
npm run build
sudo rm -rf /var/www/html/*
sudo cp -r dist/* /var/www/html/
sudo systemctl restart nginx
```

---

## 11) Troubleshooting

### Issue: Frontend not loading

- Check Nginx:
```bash
sudo systemctl status nginx
sudo nginx -t
```
- Check files exist:
```bash
ls -la /var/www/html/
```

### Issue: Frontend loads but API fails

- Verify backend process:
```bash
pm2 status
pm2 logs fullstack-backend --lines 100
```
- Test API on server:
```bash
curl http://localhost:5000/api/message
```
- Check security group allows inbound `5000`

### Issue: CORS error

- Backend already uses `cors()` in `server.js`
- Restart backend:
```bash
pm2 restart fullstack-backend
```

### Issue: Changes not visible on website

- Rebuild and copy latest dist files
- Hard refresh browser (`Ctrl+Shift+R`)

---

## 12) Deliverables Checklist

- `frontend/` folder in repo
- `backend/` folder in repo
- `README.md` in repo
- Screenshots:
  1. Running EC2 instance
  2. Backend API response (`/api/message`)
  3. Frontend application in browser
  4. Successful frontend-backend response on UI

---

## 13) Optional Bonus Setup

### Reverse proxy (serve backend via `/api` on port 80 only)

Create Nginx config:

```bash
sudo nano /etc/nginx/sites-available/fullstack
```

Paste:

```nginx
server {
    listen 80;
    server_name _;

    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable config:

```bash
sudo ln -s /etc/nginx/sites-available/fullstack /etc/nginx/sites-enabled/fullstack
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

Then frontend can call:
- `VITE_API_BASE_URL=http://<EC2_PUBLIC_IP>`
- Endpoint becomes `http://<EC2_PUBLIC_IP>/api/message`

### HTTPS (custom domain + SSL)

1. Point domain A record to EC2 public IP
2. Install certbot:

```bash
sudo apt install -y certbot python3-certbot-nginx
```

3. Generate SSL cert:

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

4. Auto-renew test:

```bash
sudo certbot renew --dry-run
```

---

Deployment is complete when:
- Backend API is publicly reachable
- Frontend is publicly reachable
- Frontend shows backend response dynamically using `fetch()`
- Both services work after EC2 reboot
