# Database migrations

Ordered PostgreSQL migrations live here. Naming follows Flyway: `V1__description.sql`, `V2__description.sql`, and so on. Never edit an applied migration; add a new migration for every schema change. Run migrations as a controlled deployment step, not from every web instance.
