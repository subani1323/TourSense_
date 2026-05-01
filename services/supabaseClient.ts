import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://wrwuukdhiebamnvnxvyy.supabase.co'
const supabaseKey = process.env.SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indyd3V1a2RoaWViYW1udm54dnl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxNDIxMTEsImV4cCI6MjA3ODcxODExMX0.ASAfilWm9ElciPzDOqBFdytk1GbCcnKlL3iwaOyD3GY'

let client: SupabaseClient | null = null

if (supabaseKey) {
  try {
    client = createClient(supabaseUrl, supabaseKey)
  } catch (error) {
    console.warn('Error initializing Supabase client:', error)
  }
} else {
  console.warn('SUPABASE_KEY not found. App will run in demo mode with local data.')
}

export const supabase = client