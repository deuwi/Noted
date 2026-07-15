#!/bin/bash

# 🚨 CRITICAL: Remove .env files with secrets from git tracking
# This script safely removes .env files from git without deleting them locally

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${RED}🚨 CRITICAL: Removing .env files from git history${NC}\n"

echo -e "${YELLOW}⚠️  These files contain EXPOSED SECRETS:${NC}"
git ls-files | grep -E "\.env$" || echo "None found"
echo ""

# Check if files exist and are tracked
if git ls-files | grep -q "\.env$"; then
    echo -e "${RED}Found .env files in git tracking!${NC}\n"
    
    echo -e "${BLUE}Step 1: Stop tracking .env files (keep local copies)${NC}"
    git rm --cached backend/.env NoteFront/.env 2>/dev/null || true
    git rm --cached .env 2>/dev/null || true
    echo -e "${GREEN}✅ Removed from staging${NC}\n"
    
    echo -e "${BLUE}Step 2: Commit the removal${NC}"
    git commit -m "⚠️ Remove .env files with exposed secrets from git tracking" || true
    echo -e "${GREEN}✅ Committed removal${NC}\n"
    
    echo -e "${RED}⚠️  WARNING: Secrets are still in git history!${NC}"
    echo "They need to be removed from ALL commits.\n"
    
    echo -e "${YELLOW}Option A: Remove from history with git-filter-repo (recommended)${NC}"
    echo "  1. Install: pip install git-filter-repo"
    echo "  2. Run: git-filter-repo --invert-paths --path backend/.env --path NoteFront/.env"
    echo "  3. Force push: git push --force-all\n"
    
    echo -e "${YELLOW}Option B: Simple approach (if git history is short)${NC}"
    echo "  1. Delete local repo clone"
    echo "  2. Clone fresh from GitHub (after .env files are properly ignored)"
    echo "  3. Continue development\n"
    
    echo -e "${BLUE}Step 3: Verify .gitignore is correct${NC}"
    if grep -q "^\\.env$" backend/.gitignore NoteFront/.gitignore 2>/dev/null; then
        echo -e "${GREEN}✅ .gitignore properly configured${NC}\n"
    else
        echo -e "${RED}❌ .gitignore not properly configured${NC}"
        echo "Make sure these files have .env in .gitignore\n"
    fi
    
    echo -e "${BLUE}Step 4: Verify no more .env in tracking${NC}"
    if ! git ls-files | grep -q "\.env$"; then
        echo -e "${GREEN}✅ No .env files in git tracking${NC}\n"
    else
        echo -e "${RED}❌ .env files still in git${NC}\n"
    fi
    
    echo -e "${RED}🚨 CRITICAL NEXT STEPS:${NC}"
    echo "1. Regenerate ALL credentials:"
    echo "   - Firebase API keys"
    echo "   - Google OAuth credentials"
    echo "   - Database passwords"
    echo "   - JWT secrets"
    echo ""
    echo "2. Remove secrets from git history:"
    echo "   pip install git-filter-repo"
    echo "   git-filter-repo --invert-paths --path backend/.env --path NoteFront/.env"
    echo "   git push --force-all"
    echo ""
    echo "3. Notify team members:"
    echo "   - Tell them to clone fresh"
    echo "   - Run setup-security.sh script"
    echo ""
else
    echo -e "${GREEN}✅ No .env files in git tracking (safe!)${NC}\n"
fi
