-- Growth OS: secure, atomic organization creation for authenticated users.
-- The caller cannot choose the owner: auth.uid() is derived from the Supabase JWT.

create or replace function public.create_organization(p_name text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid;
  v_name text;
  v_slug text;
  v_org public.organizations%rowtype;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception 'Authentication required'
      using errcode = '28000';
  end if;

  v_name := left(trim(coalesce(p_name, '')), 100);
  if length(v_name) < 2 then
    raise exception 'A valid organization name is required'
      using errcode = '22023';
  end if;

  -- Append a short random suffix so two customers may use the same brand name.
  v_slug := left(
    regexp_replace(lower(v_name), '[^a-z0-9]+', '-', 'g'),
    38
  ) || '-' || substr(gen_random_uuid()::text, 1, 8);

  insert into public.organizations (name, slug, created_by)
  values (v_name, v_slug, v_user_id)
  returning * into v_org;

  insert into public.organization_members (organization_id, user_id, role)
  values (v_org.id, v_user_id, 'owner');

  return jsonb_build_object(
    'id', v_org.id,
    'name', v_org.name,
    'slug', v_org.slug
  );
end;
$$;

revoke all on function public.create_organization(text) from public;
revoke all on function public.create_organization(text) from anon;
grant execute on function public.create_organization(text) to authenticated;
