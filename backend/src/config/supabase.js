import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

// Con "import", los archivos se cargan ANTES de que app.js ejecute dotenv.config().
// Por eso lo llamamos también aquí: así las variables ya existen al crear el cliente.
dotenv.config()

// Este cliente solo lo usamos para preguntarle a Supabase si un token es válido.
export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_PUBLISHABLE_KEY
)