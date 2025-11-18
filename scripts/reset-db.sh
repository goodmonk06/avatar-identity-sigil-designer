#!/bin/bash
set -e

echo "⚠️  This will delete all data in the database!"
read -p "Are you sure? (yes/no) " -n 3 -r
echo

if [[ $REPLY =~ ^[Yy][Ee][Ss]$ ]]
then
  echo "🗑️  Resetting database..."
  docker-compose down -v
  docker-compose up -d
  sleep 5
  npm run db:push
  npm run db:generate
  echo "✅ Database reset complete!"
  echo "Run 'npm run db:seed' to add sample data"
else
  echo "❌ Cancelled"
fi
