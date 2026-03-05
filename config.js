// Configuración de Supabase
const SUPABASE_URL = 'https://lclbtconskthzdbvgegc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxjbGJ0Y29uc2t0aHpkYnZnZWdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2NzM4MTQsImV4cCI6MjA4ODI0OTgxNH0.XlUjqngCTfB_1ahks5WH_D81WYnGXDaRqMf1b_UH0Hk';

// Inicializamos el cliente (Metáfora: El mensajero que llevará nuestros datos)
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
