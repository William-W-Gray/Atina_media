const { createClient } = require('@supabase/supabase-js');

let supabase = null;
let supabaseAdmin = null;

/**
 * Initialize Supabase clients
 * Used for: Admin authentication, file storage, realtime features
 */
function initSupabase() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('⚠️  Supabase credentials not configured - using JWT auth only');
    return;
  }

  // Public client (for client-side operations)
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: false
    }
  });

  // Admin client (server-side only, bypass RLS)
  if (supabaseServiceKey) {
    supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }

  console.log('✅ Supabase initialized');
}

function getSupabase() {
  return supabase;
}

function getSupabaseAdmin() {
  return supabaseAdmin;
}

/**
 * Upload file to Supabase Storage
 */
async function uploadToSupabaseStorage(bucket, filePath, fileBuffer, mimeType) {
  if (!supabaseAdmin) throw new Error('Supabase admin client not initialized');

  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .upload(filePath, fileBuffer, {
      contentType: mimeType,
      upsert: false
    });

  if (error) throw error;

  const { data: urlData } = supabaseAdmin.storage
    .from(bucket)
    .getPublicUrl(filePath);

  return { path: data.path, publicUrl: urlData.publicUrl };
}

/**
 * Delete file from Supabase Storage
 */
async function deleteFromSupabaseStorage(bucket, filePath) {
  if (!supabaseAdmin) throw new Error('Supabase admin client not initialized');

  const { error } = await supabaseAdmin.storage
    .from(bucket)
    .remove([filePath]);

  if (error) throw error;
  return true;
}

module.exports = {
  initSupabase,
  getSupabase,
  getSupabaseAdmin,
  uploadToSupabaseStorage,
  deleteFromSupabaseStorage
};
