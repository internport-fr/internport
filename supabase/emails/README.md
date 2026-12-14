# E-mails de connexion (Supabase Auth)

Modèles collés dans Supabase > Authentication > Emails > Templates (le SMTP de Resend doit être branché pour pouvoir les modifier).

| Modèle Supabase | Objet | Fichier |
| --- | --- | --- |
| Magic link or OTP | `Ton code Stagavis : {{ .Token }}` | `connexion.html` |
| Confirm sign up | `Ton code Stagavis : {{ .Token }}` | `inscription.html` |
| Change email address | `Confirme ta nouvelle adresse Stagavis` | `changement-adresse.html` |

Le site attend un code à 6 chiffres : garder « Email OTP length » à 6 (Authentication > Sign In / Providers > Email). Durée du code : 3600 secondes (une heure), comme écrit dans les mails.
