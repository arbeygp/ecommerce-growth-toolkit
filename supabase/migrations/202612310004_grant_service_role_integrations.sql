-- Growth OS: allow only the server-side service_role to manage provider credentials.
-- Authenticated browser users retain the existing column-level read grants;
-- ciphertext columns remain unavailable to anon/authenticated roles.

grant all privileges on table public.integrations to service_role;

notify pgrst, 'reload schema';
