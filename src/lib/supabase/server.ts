import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

import { env } from '@/config/env'

export async function createClient() {
    const cookieStore = await cookies()

    return createServerClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
        cookies: {
            getAll() {
                return cookieStore.getAll()
            },
            setAll(cookiesToSet) {
                try {
                    cookiesToSet.forEach(({ name, value, options }) => {
                        cookieStore.set(name, value, options)
                    })
                } catch {
                    // Cookie updates are not available in Server Components.
                }
            },
        },
    })
}
