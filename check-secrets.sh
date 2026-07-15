#!/bin/bash

# Quick cleanup script for removing secrets from git if accidentally committed

echo "🔍 Checking for exposed secrets in git history..."

# Check for common secret patterns
if git log -S "DB_PASSWORD=" -S "JWT_SECRET=" -S "apiKey" --all --oneline | head -5; then
    echo ""
    echo "⚠️  Found potential secrets in git history!"
    echo ""
    echo "To remove them, you need git-filter-repo:"
    echo "  pip install git-filter-repo"
    echo ""
    echo "Then run:"
    echo "  git-filter-repo --invert-paths --path backend/.env --path NoteFront/.env"
    echo "  git push --force-all"
    echo ""
    echo "⚠️  WARNING: This affects all users. Coordinate with your team first!"
else
    echo "✅ No obvious secrets found in git history"
fi
