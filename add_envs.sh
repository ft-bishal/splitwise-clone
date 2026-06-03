#!/bin/bash
DATABASE_URL="postgresql://postgres.hydlxnhultocasmhmkik:Bishal%402601@aws-1-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.hydlxnhultocasmhmkik:Bishal%402601@aws-1-ap-south-1.pooler.supabase.com:5432/postgres"
NEXTAUTH_SECRET=$(openssl rand -base64 32)
PUSHER_APP_ID="your-app-id"
PUSHER_SECRET="your-secret"
NEXT_PUBLIC_PUSHER_KEY="your-key"
NEXT_PUBLIC_PUSHER_CLUSTER="ap2"
NEXTAUTH_URL="https://splitwise-clone-fhutc9qdb-bishal-dalai-s-projects.vercel.app"

add_env() {
  local key=$1
  local val=$2
  vercel env add $key production --value "$val" --force --yes < /dev/null
  vercel env add $key development --value "$val" --force --yes < /dev/null
}

add_env "DATABASE_URL" "$DATABASE_URL"
add_env "DIRECT_URL" "$DIRECT_URL"
add_env "NEXTAUTH_SECRET" "$NEXTAUTH_SECRET"
add_env "PUSHER_APP_ID" "$PUSHER_APP_ID"
add_env "PUSHER_SECRET" "$PUSHER_SECRET"
add_env "NEXT_PUBLIC_PUSHER_KEY" "$NEXT_PUBLIC_PUSHER_KEY"
add_env "NEXT_PUBLIC_PUSHER_CLUSTER" "$NEXT_PUBLIC_PUSHER_CLUSTER"
add_env "NEXTAUTH_URL" "$NEXTAUTH_URL"
