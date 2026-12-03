import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://rxeydipflqgtxqfhehtg.supabase.co';

const SUPABASE_KEY = 'sb_publishable_kdIJ3H7YSzg7sWKQEhQFrA_Qgw-2lUX';

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
