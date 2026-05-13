# Deploy on EC2 Using Docker (Instance Commands)

Run the following commands on your **EC2 Ubuntu instance** after SSH.

## 1) Install Docker and Git
```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2 git
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker ubuntu
newgrp docker
```

## 2) Clone Project
```bash
cd /home/ubuntu
git clone <YOUR_GITHUB_REPO_URL> full-stack-application
cd full-stack-application
```

## 3) Build and Start Containers
```bash
docker compose up -d --build
```

## 4) Check Running Status
```bash
docker compose ps
docker compose logs -f
```

## 5) Access Application
- Frontend: `http://<EC2_PUBLIC_IP>:4173`
- Backend API: `http://<EC2_PUBLIC_IP>:5000/api/message`

## 6) Useful Commands
```bash
# Restart containers
docker compose restart

# Rebuild and restart
docker compose up -d --build

# Stop containers
docker compose down
```

## 7) EC2 Security Group Ports
Allow inbound:
- `22` (SSH)
- `4173` (Frontend)
- `5000` (Backend API)
