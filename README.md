# Full Stack AWS Deployment Assignment

## Title
Deploy a Demo Frontend and Backend Application on AWS EC2

## Objective
Create and deploy a full-stack application on AWS EC2 where:
- Frontend and backend are hosted on AWS
- Frontend communicates with backend using `fetch()`
- Application is accessible publicly through browser

## Project Structure
```text
full-stack-application/
├── backend/
│   ├── ecosystem.config.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── DEPLOYMENT.md
└── README.md
```

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express.js
- Deployment: AWS EC2 (Ubuntu), Nginx, PM2

## Frontend Requirements (Implemented)
- Displays a heading
- Fetches data from backend API using `fetch()`
- Shows API response on screen
- Handles loading state
- Handles error state

## Backend Requirements (Implemented)
- Node.js + Express.js application
- API endpoint:
  - `GET /api/message`
- Sample response:

```json
{
  "success": true,
  "message": "Backend connected successfully"
}
```

## Deployment Requirements (Implemented)
### AWS Infrastructure
- EC2 Ubuntu instance used
- Frontend deployed publicly
- Backend deployed publicly
- Required ports and security groups configured

### Backend Deployment
- Runs continuously using PM2
- Publicly accessible via browser/API tool

### Frontend Deployment
- Hosted using Nginx web server
- Publicly accessible through browser

### Frontend and Backend Integration
- Frontend calls backend with `fetch()`
- API response displays successfully on frontend UI

## Functional Requirements Status
- Application loads without errors
- Frontend connects successfully with backend
- Backend response displays dynamically
- Works after server restart (PM2 + Nginx enabled)

## Local Development Setup
### 1) Run Backend
```bash
cd backend
npm install
npm start
```

Backend runs at: `http://localhost:5000`

### 2) Run Frontend
```bash
cd frontend
npm install
cp .env.example .env
```

Update `.env`:
```env
VITE_API_BASE_URL=http://localhost:5000
```

Start frontend:
```bash
npm run dev
```

Frontend runs at: `http://localhost:5173`

## AWS EC2 Deployment Steps
Detailed deployment instructions are available in:
- [`DEPLOYMENT.md`](./DEPLOYMENT.md) (PM2 + Nginx)
- [`DEPLOYMENT_DOCKER_EC2.md`](./DEPLOYMENT_DOCKER_EC2.md) (Docker Compose)

Quick summary:
1. Launch EC2 Ubuntu instance
2. Open inbound ports: `22`, `4173`, `5000`
3. Run with Docker Compose
6. Verify:
   - Backend: `http://<EC2_PUBLIC_IP>:5000/api/message`
   - Frontend: `http://<EC2_PUBLIC_IP>:4173`

## Deliverables
### Source Code
- Frontend source code in `frontend/`
- Backend source code in `backend/`

### GitHub Repository
Repository contains:
- `frontend/`
- `backend/`
- `README.md`

### Screenshots (To Include in Submission)
1. Running EC2 instance
2. Backend API response
3. Frontend application
4. Successful frontend-backend communication

Suggested screenshot file names:
- `screenshots/1-ec2-instance.png`
- `screenshots/2-backend-api-response.png`
- `screenshots/3-frontend-ui.png`
- `screenshots/4-frontend-backend-success.png`

## Bonus Tasks (Optional)
- Configure reverse proxy
- Use custom domain
- Configure HTTPS (SSL/TLS)
- Add environment variables
- Setup CI/CD deployment

## Expected Outcome
By completing this assignment, students should be able to:
- Deploy frontend applications on AWS
- Deploy backend APIs on AWS
- Configure production hosting
- Connect frontend and backend applications
- Understand basic full-stack cloud deployment architecture
