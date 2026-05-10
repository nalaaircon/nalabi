#!/bin/bash

# NalaBI V2 - Quick Start Script
# This script automates the initial setup

echo "🚀 NalaBI V2 - Quick Start"
echo "=========================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  IMPORTANT: Edit .env file with your Supabase credentials!"
    echo ""
    echo "Get your credentials from:"
    echo "1. Go to https://supabase.com/dashboard"
    echo "2. Settings → API"
    echo "3. Copy Project URL and anon key"
    echo ""
    read -p "Press Enter after you've configured .env file..."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Make sure .env is configured with Supabase credentials"
echo "2. Run database schema in Supabase SQL Editor (supabase-schema.sql)"
echo "3. Start development server: npm run dev"
echo ""
echo "📚 For detailed instructions, read SETUP_GUIDE.md"
echo ""
