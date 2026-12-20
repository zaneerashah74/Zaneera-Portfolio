
/* Supabase configuration */

window.SUPABASE_URL = 'https://gkueqvfjszlmvjwfjmmx.supabase.co';

window.SUPABASE_ANON_KEY = 'sb_publishable_69fhRIoEtzPG1XVrrs78xg_FXra5pn1';

if (
    window.supabase &&
    window.SUPABASE_URL.startsWith('https://') &&
    !window.SUPABASE_ANON_KEY.startsWith('YOUR_')
) {
    window.portfolioSupabase = window.supabase.createClient(
        window.SUPABASE_URL,
        window.SUPABASE_ANON_KEY
    );
}
