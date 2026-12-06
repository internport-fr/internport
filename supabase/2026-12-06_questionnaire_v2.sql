-- Internport : questionnaire v2 (année, notes détaillées, avantages, logement, visa, LinkedIn…)
-- À exécuter une fois dans Supabase > SQL Editor. Sans risque : n'efface rien.

alter table public.experiences
  add column if not exists details jsonb;

comment on column public.experiences.details is
  'Réponses complémentaires du questionnaire (form v3) : score (note 1 à 5), year, scores{mentoring,learning,ambiance}, recommend, tasks[{label,pct}], typical_day, city_scores{transport,cost,housing,life}, housing, rent, language, visa, show_name, level, linkedin, linkedin_ok. La colonne rating reste remplie (top, bien, moyen, eviter) pour compatibilité.';

-- Les règles d'accès existantes (lecture des témoignages validés, insertion en "pending")
-- s'appliquent aussi à cette colonne : rien d'autre à changer.
