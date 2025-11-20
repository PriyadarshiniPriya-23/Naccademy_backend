# Database Migrations

## Running the Migration

To migrate from UUID to INTEGER IDs on the `nammaqa` database:

```bash
psql -U postgres -d nammaqa -f migrations/migrate_uuid_to_integer.sql
```

Or to recreate the schema from scratch:

```bash
psql -U postgres -d nammaqa -f schema.sql
```

## Notes

- **IMPORTANT**: This migration will drop all existing tables and data
- Always backup your database before running migrations
- The migration changes all UUID primary keys to auto-increment INTEGERs
- All foreign key relationships are preserved

## Environment

- Database: `nammaqa`
- User: `postgres`
- Password: `teju` (from .env)
- Host: `localhost`
- Port: `5432`
