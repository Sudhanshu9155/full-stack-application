# Complete Deployment Guide Without `ecosystem.config.js` (AWS EC2 Ubuntu)

This version deploys the backend without using `ecosystem.config.js`.
It uses direct PM2 command: `pm2 start server.js --name fullstack-backend`.

---

## 1) Prerequisites

- AWS account
- EC2 key pair (`.pem`)
- Project source code

---

## 2) Launch EC2 Ubuntu Instance

Create an EC2 Ubuntu instance with these inbound security group rules:
- SSH `22` from My IP
- HTTP `80` from Anywhere (`0.0.0.0/0`)
- Custom TCP `5000` from Anywhere (`0.0.0.0/0`)

Copy your EC2 Public IPv4 address.

---

## 3) Connect to EC2

```bash
chmod 400 your-key.pem
ssh -i "your-key.pem" ubuntu@<EC2_PUBLIC_IP>
```

---

## 4) Install Node.js, PM2, and Nginx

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

### Option A: Clone from GitHub

```bash
cd /home/ubuntu
git clone <YOUR_GITHUB_REPO_URL> full-stack-application
cd /home/ubuntu/full-stack-application
```

### Option B: Copy using SCP (from local machine)

```bash
scp -i "your-key.pem" -r "full-stack-application" ubuntu@<EC2_PUBLIC_IP>:/home/ubuntu/
```

Then:

```bash
cd /home/ubuntu/full-stack-application
```

---

## 6) Backend Deployment Without `ecosystem.config.js`

### 6.1 Install dependencies

```bash
cd /home/ubuntu/full-stack-application/backend
npm install
```

### 6.2 Start backend directly with PM2

```bash
pm2 start server.js --name fullstack-backend
pm2 status
pm2 logs fullstack-backend --lines 50
```

### 6.3 Enable auto-start after reboot

```bash
pm2 save
pm2 startup systemd -u ubuntu --hp /home/ubuntu
```

Run the command shown by `pm2 startup`, then run:

```bash
pm2 save
```

### 6.4 Test backend

Local test:

```bash
curl http://localhost:5000/api/message
```

Public test:

```text
http://<EC2_PUBLIC_IP>:5000/api/message
```

Expected JSON:

```json
{"success":true,"message":"Backend connected successfully"}
```

---

## 7) Frontend Deployment with Nginx

### 7.1 Install dependencies and configure API URL

```bash
cd /home/ubuntu/full-stack-application/frontend
npm install
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_BASE_URL=http://<EC2_PUBLIC_IP>:5000
```

### 7.2 Build frontend

```bash
npm run build
```

### 7.3 Host build on Nginx

```bash
sudo rm -rf /var/www/html/*
sudo cp -r /home/ubuntu/full-stack-application/frontend/dist/* /var/www/html/
sudo systemctl restart nginx
sudo systemctl enable nginx
sudo systemctl status nginx
```

Frontend URL:

```text
http://<EC2_PUBLIC_IP>
```

---

## 8) Integration Verification

1. Open frontend: `http://<EC2_PUBLIC_IP>`
2. Verify heading + loading message + API response on UI
3. Confirm backend endpoint:
   - `http://<EC2_PUBLIC_IP>:5000/api/message`

---

## 9) Restart Persistence Test

Reboot server:

```bash
sudo reboot
```

Reconnect:

```bash
ssh -i "your-key.pem" ubuntu@<EC2_PUBLIC_IP>
```

Verify backend and frontend:

```bash
pm2 status
curl http://localhost:5000/api/message
sudo systemctl status nginx
```

Open browser:
- `http://<EC2_PUBLIC_IP>`

If frontend and backend both work, restart requirement is satisfied.

---

## 10) Useful Commands

PM2:

```bash
pm2 status
pm2 restart fullstack-backend
pm2 stop fullstack-backend
pm2 logs fullstack-backend
pm2 delete fullstack-backend
pm2 save
```

Nginx:

```bash
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl status nginx
```

Redeploy frontend after changes:

```bash
cd /home/ubuntu/full-stack-application/frontend
npm run build
sudo rm -rf /var/www/html/*
sudo cp -r dist/* /var/www/html/
sudo systemctl restart nginx
```

---

## 11) Troubleshooting

If backend is not reachable:
- Check PM2 process:
```bash
pm2 status
pm2 logs fullstack-backend --lines 100
```
- Check Security Group includes inbound port `5000`

If frontend is not loading:
- Check Nginx:
```bash
sudo nginx -t
sudo systemctl status nginx
```
- Check deploy files:
```bash
ls -la /var/www/html/
```

If frontend shows API error:
- Verify `.env` has correct EC2 IP
- Rebuild frontend and copy `dist/` again
- Restart PM2 process:
```bash
pm2 restart fullstack-backend
```
