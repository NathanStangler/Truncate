echo "Building backend Docker image"
docker build -t truncate-backend ./backend
echo "Building frontend Docker image"
docker build -t truncate-frontend ./frontend
echo "Build complete"