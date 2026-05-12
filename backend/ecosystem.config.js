module.exports = {
  apps: [
    {
      name: "fullstack-backend",
      script: "server.js",
      cwd: "/home/ubuntu/full-stack-application/backend",
      env: {
        NODE_ENV: "production",
        PORT: 5000
      }
    }
  ]
};
