-- Run against a disposable project after applying migrations.
-- Expected: every user-owned table has RLS enabled and no anon table grants exist.
select relname, relrowsecurity from pg_class join pg_namespace on pg_namespace.oid=pg_class.relnamespace
where nspname='public' and relkind='r' order by relname;
select table_name, privilege_type from information_schema.role_table_grants
where grantee='anon' and table_schema='public';

