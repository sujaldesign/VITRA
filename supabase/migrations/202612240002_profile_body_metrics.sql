-- VITRA profile expansion: body metrics, goals, and preferred measurement system.
alter table public.profiles
  add column if not exists date_of_birth date,
  add column if not exists gender text,
  add column if not exists height_cm numeric(5,2),
  add column if not exists weight_kg numeric(6,2),
  add column if not exists target_weight_kg numeric(6,2),
  add column if not exists body_fat_percent numeric(5,2),
  add column if not exists muscle_mass_kg numeric(6,2),
  add column if not exists chest_cm numeric(6,2),
  add column if not exists waist_cm numeric(6,2),
  add column if not exists hips_cm numeric(6,2),
  add column if not exists arm_cm numeric(6,2),
  add column if not exists thigh_cm numeric(6,2),
  add column if not exists calf_cm numeric(6,2),
  add column if not exists fitness_goal text not null default 'Build muscle',
  add column if not exists activity_level text not null default 'Moderately active',
  add column if not exists unit_system text not null default 'metric';

alter table public.profiles
  drop constraint if exists profiles_gender_check,
  add constraint profiles_gender_check
    check (gender is null or gender in ('female','male','non_binary','other')),
  drop constraint if exists profiles_unit_system_check,
  add constraint profiles_unit_system_check
    check (unit_system in ('metric','imperial')),
  drop constraint if exists profiles_height_cm_check,
  add constraint profiles_height_cm_check
    check (height_cm is null or height_cm between 80 and 250),
  drop constraint if exists profiles_weight_kg_check,
  add constraint profiles_weight_kg_check
    check (weight_kg is null or weight_kg between 20 and 500),
  drop constraint if exists profiles_target_weight_kg_check,
  add constraint profiles_target_weight_kg_check
    check (target_weight_kg is null or target_weight_kg between 20 and 500),
  drop constraint if exists profiles_body_fat_percent_check,
  add constraint profiles_body_fat_percent_check
    check (body_fat_percent is null or body_fat_percent between 1 and 75);

-- Existing per-user RLS policies remain in force; only the authenticated owner can read or update this row.
