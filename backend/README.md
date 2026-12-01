# Backend setup

## Create the databases and tables

Install MySQL 8 or later, then open Command Prompt (`cmd.exe`) at the
repository root and import the schema:

```cmd
mysql -u root -p < backend\setup.sql
```

You can also open `backend/setup.sql` in MySQL Workbench and run it. The script
creates the `users`, `admin`, and `2026` databases and the tables used by the
backend. It is safe to run again; it does not delete existing data.

This creates an empty schema, not a copy of the records on another machine.
To transfer existing records, export them from the original machine with
`mysqldump --databases users admin 2026 > database-backup.sql`, then import
that dump on the new machine with `mysql -u root -p < database-backup.sql`.
Treat the dump as private data and do not commit it to the repository.

## Run the application

The backend's existing MySQL connection settings are unchanged. Make sure
they match the MySQL instance on the target system before starting it.

From `backend`, run:

```powershell
npm install
npm start
```

In another terminal, from `myStore`, run `npm install` and `npm run dev`.

## Admin login sessions

The schema creates an empty `admin.admins` table; there is no default admin
account. Create an admin account with your own credentials before logging in:

```sql
INSERT INTO admin.admins (name, email, password, role)
VALUES ('Admin', 'your-admin-email@example.com', 'your-password', 'super_admin');
```

The admin login checks this table and creates an HTTP-only session cookie.
`GET /api/admin/session` checks the current session, and `POST
/api/admin/logout` ends it. Product creation through `POST
/api/products/:collection` requires an active admin session.

The backend uses fixed local-development session settings and does not read
`.env` files or process environment variables. These settings are not suitable
for production: configure a private session secret and secure cookies before
deploying.
The default in-memory session store and the schema's plain-text admin passwords
are suitable only for local development; use a persistent session store and
hashed passwords before production deployment.
