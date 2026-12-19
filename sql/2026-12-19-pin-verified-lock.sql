-- =====================================================================
-- TONIX — закреп и галочка «проверено» только из SQL Editor.
-- Вставить целиком в Supabase → SQL Editor → Run.
-- Из браузера это не выполнить: ни владелец DAO, ни админский аккаунт.
-- Повторный запуск безопасен.
-- =====================================================================
begin;

alter table public.daos
    add column if not exists pinned boolean not null default false;

-- Закреплено только официальное JETTON DAO.
update public.daos
   set pinned = (slug = 'jetton-dao-wv3y');

-- Чужая копия не может называться jetton.ton и не может быть «проверено».
update public.daos
   set verified = false,
       handle = 'jetton-copy.ton'
 where slug = 'jetton-d984';

create or replace function public.tonix_pin_verified_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    -- SQL Editor и сервер заходят без пользовательской сессии.
    -- Любой запрос из браузера имеет auth.uid() и сюда не проходит.
    if auth.uid() is null then
        return new;
    end if;
    if tg_op = 'INSERT' then
        new.verified := false;
        new.pinned := false;
        return new;
    end if;
    if new.verified is distinct from old.verified
       or new.pinned is distinct from old.pinned then
        raise exception 'pin-verified-sql-only' using errcode = '42501';
    end if;
    return new;
end;
$$;

drop trigger if exists tonix_pin_verified_guard on public.daos;
create trigger tonix_pin_verified_guard
    before insert or update on public.daos
    for each row execute function public.tonix_pin_verified_guard();

commit;
