#!/bin/bash
set -e

echo "🚀 Avatar & Sigil Designer - Setup Script"
echo "========================================="

# Check if .env exists
if [ ! -f .env ]; then
  echo "📝 Creating .env from .env.example..."
  cp .env.example .env
  echo "⚠️  Please edit .env and add your OPENAI_API_KEY"
else
  echo "✅ .env file already exists"
fi

# Start Docker containers
echo ""
echo "🐳 Starting PostgreSQL container..."
docker-compose up -d

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Run Prisma migrations
echo ""
echo "📦 Running database migrations..."
npm run db:push

# Generate Prisma client
echo ""
echo "🔧 Generating Prisma client..."
npm run db:generate

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env and add your OPENAI_API_KEY"
echo "2. Run 'npm run db:seed' to add sample data"
echo "3. Run 'npm run dev' to start the development server"
