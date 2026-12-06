-- Internport : questionnaire v2 (année, notes détaillées, avantages, logement, visa, LinkedIn…)
-- À exécuter une fois dans Supabase > SQL Editor. Sans risque : n'efface rien.

alter table public.experiences
  add column if not exists details jsonb;

comment on column public.experiences.details is
  'Réponses complémentaires du questionnaire v2 : year, scores{mentoring,learning,ambiance}, recommend, perks[], hours, language, response_time, pros, cons, housing, rent, budget, visa, settle_tip, level, linkedin, linkedin_ok.';

-- Les règles d'accès existantes (lecture des témoignages validés, insertion en "pending")
-- s'appliquent aussi à cette colonne : rien d'autre à changer.
