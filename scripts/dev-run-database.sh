set -o allexport; source ./backend/.env; set +o allexport
docker run -d --name truncate-postgres -e POSTGRES_USER=$DB_USER -e POSTGRES_PASSWORD=$DB_PASSWORD -e POSTGRES_DB=$DB_NAME -p $DB_PORT:5432 postgres:latest
trap "echo 'Stopping database'; docker stop truncate-postgres; docker rm truncate-postgres; exit" EXIT
echo "Database started. Press [Ctrl+C] to stop."
while true; do
  sleep 1000
done