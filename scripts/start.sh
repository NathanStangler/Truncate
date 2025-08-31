export $(cat ./backend/.env | xargs)
export $(cat ./frontend/.env | xargs)
echo "Starting Docker Compose"
docker-compose -f ./docker-compose.yml up --build -d
echo "Started"