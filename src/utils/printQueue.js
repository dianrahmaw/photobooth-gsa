import { isSupabaseConfigured, supabase } from '../lib/supabase';

const BUCKET_NAME = 'photobooth-strips';
const TABLE_NAME = 'print_queue';
const LOCAL_QUEUE_KEY = 'gsa_voyage_local_print_queue_v1';

function readLocalQueue() {
  try {
    const raw = localStorage.getItem(LOCAL_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalQueue(items) {
  try {
    localStorage.setItem(LOCAL_QUEUE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('local-print-queue-updated'));
  } catch {
    // Ignore storage quota issues in demo fallback
  }
}

async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

/**
 * Upload a rendered Photo Strip PNG dataUrl to Supabase Storage and return its public URL.
 */
export async function uploadStripToStorage(dataUrl) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not connected yet. Check that VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured.');
  }

  const blob = await dataUrlToBlob(dataUrl);
  const fileName = `strip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, blob, {
      contentType: 'image/png',
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Could not upload photo to Supabase Storage: ${uploadError.message}`);
  }

  const { data: publicUrlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
  const imageUrl = publicUrlData?.publicUrl;

  if (!imageUrl) {
    throw new Error('Could not retrieve the public photo URL from Supabase.');
  }

  return imageUrl;
}

/**
 * Submit a rendered Photo Strip PNG to the Print Queue.
 * Uses Supabase Storage + Database when configured, or falls back to localStorage for local testing.
 */
export async function submitPrintRequest({ dataUrl, guestName, frameName, existingImageUrl }) {
  const cleanName = guestName?.trim() || 'Voyage Guest';
  const cleanFrame = frameName?.trim() || 'Gemini Voyage';

  if (isSupabaseConfigured && supabase) {
    const imageUrl = existingImageUrl || (await uploadStripToStorage(dataUrl));

    const { data, error: insertError } = await supabase
      .from(TABLE_NAME)
      .insert([
        {
          guest_name: cleanName,
          image_url: imageUrl,
          frame_name: cleanFrame,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (insertError) {
      throw new Error(`Could not add photo to the print queue: ${insertError.message}`);
    }

    return { item: data, mode: 'supabase' };
  }

  // Fallback local demo mode (before .env is configured)
  const localItem = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    guest_name: cleanName,
    image_url: dataUrl,
    frame_name: cleanFrame,
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  const current = readLocalQueue();
  writeLocalQueue([localItem, ...current].slice(0, 20));
  return { item: localItem, mode: 'local' };
}

/**
 * Fetch all print queue entries ordered newest first.
 */
export async function fetchPrintQueue() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      throw new Error(`Could not load the print queue: ${error.message}`);
    }
    return data || [];
  }

  return readLocalQueue();
}

/**
 * Update print item status ('pending' | 'printed').
 */
export async function updatePrintStatus(id, status) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from(TABLE_NAME).update({ status }).eq('id', id);
    if (error) {
      throw new Error(`Could not update print status: ${error.message}`);
    }
    return;
  }

  const next = readLocalQueue().map((item) => (item.id === id ? { ...item, status } : item));
  writeLocalQueue(next);
}

/**
 * Delete a print item from the queue.
 */
export async function deletePrintItem(id) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from(TABLE_NAME).delete().eq('id', id);
    if (error) {
      throw new Error(`Could not remove item from queue: ${error.message}`);
    }
    return;
  }

  const next = readLocalQueue().filter((item) => item.id !== id);
  writeLocalQueue(next);
}

/**
 * Subscribe to real-time updates on the print queue.
 * Returns an unsubscribe cleanup function.
 */
export function subscribePrintQueue(onChange) {
  if (isSupabaseConfigured && supabase) {
    const channel = supabase
      .channel('print-queue-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLE_NAME },
        () => {
          onChange();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  const handleLocalChange = () => onChange();
  window.addEventListener('storage', handleLocalChange);
  window.addEventListener('local-print-queue-updated', handleLocalChange);

  return () => {
    window.removeEventListener('storage', handleLocalChange);
    window.removeEventListener('local-print-queue-updated', handleLocalChange);
  };
}
