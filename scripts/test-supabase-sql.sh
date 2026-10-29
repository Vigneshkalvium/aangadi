#!/bin/sh
set -eu
# Local PostgreSQL only. Fixtures mock auth/storage, not the live Supabase services.
qa_db="shefits_supabase_qa_$$"
qa_file="$(mktemp /tmp/shefits-supabase-qa.XXXXXX)"
createdb "$qa_db"
trap 'dropdb "$qa_db"; rm -f "$qa_file"' EXIT
cat supabase/tests/local-fixture.sql supabase/migrations/202610290001_catalog.sql supabase/tests/catalog.sql > "$qa_file"
printf '\nROLLBACK;\n' >> "$qa_file"
psql -X -v ON_ERROR_STOP=1 -d "$qa_db" -f "$qa_file"
