'use strict';

/* ================= UTILS ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const first = n => String(n || '').split(' ')[0];
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
const BIO = isIOS ? 'face' : 'fingerprint';

const ago = ts => {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  if (s < 604800) return Math.floor(s / 86400) + 'd ago';
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
};

const dayLabel = ts => {
  const d = new Date(ts), n = new Date();
  const a = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const b = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  const df = Math.round((b - a) / 864e5);
  if (df === 0) return 'Today';
  if (df === 1) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: d.getFullYear() === n.getFullYear() ? undefined : 'numeric' });
};

const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'memora';
const mention = t => esc(t).replace(/@([\p{L}\d_]+)/gu, '<b class="mn">@$1</b>');

const PH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#d4d4d8"/><path d="M0 240l110-90 80 60 90-100 120 130v60H0z" fill="#a1a1aa"/><circle cx="300" cy="80" r="26" fill="#e4e4e7"/></svg>');
window.imgErr = el => {
  if (!el.dataset.localFallback && el.dataset.localSrc) {
    el.dataset.localFallback = 'true';
    el.src = el.dataset.localSrc;
    return;
  }
  el.onerror = null; el.src = PH; el.classList.add('ph-img');
};
window.mediaErr = el => {
  if (!el.dataset.localFallback && el.dataset.localSrc) {
    el.dataset.localFallback = 'true';
    el.src = el.dataset.localSrc;
    return;
  }
  el.onerror = null; el.poster = PH; el.classList.add('media-error');
};
window.avatarErr = el => {
  if (!el.dataset.localFallback && el.dataset.localSrc) {
    el.dataset.localFallback = 'true';
    el.src = el.dataset.localSrc;
    return;
  }
  const parent = el.parentElement;
  el.remove();
  if (parent) parent.textContent = parent.dataset.initials || '';
};

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('on'), 2600);
}

/* ================= ICONS ================= */
const P = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  chev: '<path d="M9 18l6-6-6-6"/>',
  chevd: '<path d="M6 9l6 6 6-6"/>',
  dots: '<circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 000-7.8z"/>',
  comment: '<path d="M21 11.5a8.4 8.4 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.4 8.4 0 01-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.4 8.4 0 013.8-.9h.5a8.5 8.5 0 018 8v.5z"/>',
  share: '<path d="m8.6 10.7 6.8-4.1M8.6 13.3l6.8 4.1"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  camera: '<path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  users: '<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  close: '<path d="M18 6L6 18M6 6l12 12"/>',
  link: '<path d="M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7.5-7l-1.7 1.7M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007.5 7l1.7-1.7"/>',
  folder: '<path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>',
  moon: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  fingerprint: '<path d="M12 11c0 3-1 5-2 7M8 9a4 4 0 018 0c0 2 0 4-1 6.5M5 11a7 7 0 0114 0c0 2.5-.5 4.5-1.3 6.5M4 16c.6-1.5 1-3 1-5M12 15c0 2-.4 3.5-1 5M16 20c.6-1.5 1-3 1.2-4.5"/>',
  face: '<path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2M9 10v1M15 10v1M9.5 15a3.5 3.5 0 005 0M12 10v3"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>',
  userplus: '<path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/>',
  zip: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 002 2h12a2 2 0 002-2V8M10 12h4"/>',
  logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  layers: '<path d="M12 2l10 5-10 5L2 7zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
  stack: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 00-2-2H5a2 2 0 00-2 2v9a2 2 0 002 2h3"/>',
  play: '<path d="m8 5 12 7-12 7z" fill="currentColor"/>'
};

const I = (name, size = 20) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
const LOGO = `<svg class="logo" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="1.5" y="1.5" width="29" height="29" rx="9" fill="var(--ac)"/><text x="16" y="24" text-anchor="middle" fill="var(--acf)" font-family="'Playfair Display',Georgia,'Times New Roman',serif" font-size="29" font-style="italic" font-weight="700" letter-spacing="-2">m</text></svg>`;

/* ================= STATE ================= */
const KEY = 'memora_v2';
const DEFAULT_SUPABASE_URL = 'https://iesoscmflowsrpzbjzap.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_k0kzPlGx-tCWolVGmCjroA_usmLbDPs';
const cloudConfig = window.MEMORA_CONFIG && typeof window.MEMORA_CONFIG === 'object'
  ? window.MEMORA_CONFIG
  : {};
const SUPABASE_URL = typeof cloudConfig.SUPABASE_URL === 'string' && cloudConfig.SUPABASE_URL.trim()
  ? cloudConfig.SUPABASE_URL.trim()
  : DEFAULT_SUPABASE_URL;
const SUPABASE_KEY = typeof cloudConfig.SUPABASE_KEY === 'string' && cloudConfig.SUPABASE_KEY.trim()
  ? cloudConfig.SUPABASE_KEY.trim()
  : DEFAULT_SUPABASE_KEY;
let supabaseClient = null;
let cloudSession = null;
let cloudChannel = null;
let cloudStatus = 'offline';
let cloudStatusMessage = 'Changes are saved on this device.';
let cloudSyncTimer = null;
let cloudPullTimer = null;
let cloudSyncPromise = null;
let cloudPullPromise = null;
let cloudActivationPromise = null;
let cloudActiveUserId = '';
let cloudFailureNotified = false;
let suppressCloudSync = false;
let cloudAuthListener = null;

try {
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' }
    });
  } else {
    cloudStatusMessage = 'Cloud library unavailable. You can continue offline.';
  }
} catch (error) {
  console.error('Supabase client initialization failed:', error);
  cloudStatus = 'error';
  cloudStatusMessage = 'Cloud setup is unavailable. Changes remain on this device.';
}

const DEFAULT_DB = {
  user: null,
  theme: 'light',
  pin: '',
  bio: false,
  users: {},
  circles: [],
  albums: [],
  posts: [],
  cloudDeletes: []
};

const cloneDefaultDB = () => ({ ...DEFAULT_DB, users: {}, circles: [], albums: [], posts: [], cloudDeletes: [] });
let DB = (() => {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return cloneDefaultDB();
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return cloneDefaultDB();
    const users = saved.users && typeof saved.users === 'object' && !Array.isArray(saved.users) ? saved.users : {};
    return {
      ...cloneDefaultDB(),
      ...saved,
      user: typeof saved.user === 'string' && Object.prototype.hasOwnProperty.call(users, saved.user) ? saved.user : null,
      theme: saved.theme === 'dark' ? 'dark' : 'light',
      pin: typeof saved.pin === 'string' ? saved.pin : '',
      bio: !!saved.bio,
      users,
      circles: Array.isArray(saved.circles) ? saved.circles.filter(c => c && typeof c.id === 'string' && Array.isArray(c.members)) : [],
      albums: Array.isArray(saved.albums) ? saved.albums.filter(a => a && typeof a.id === 'string') : [],
      cloudDeletes: Array.isArray(saved.cloudDeletes) ? saved.cloudDeletes.filter(item => item && typeof item.kind === 'string' && typeof item.id === 'string') : [],
      posts: Array.isArray(saved.posts) ? saved.posts.filter(p => p && typeof p.id === 'string' && Array.isArray(p.imgs)).map(p => ({
        ...p,
        likes: Array.isArray(p.likes) ? p.likes : [],
        reacts: p.reacts && typeof p.reacts === 'object' ? p.reacts : {},
        comments: Array.isArray(p.comments) ? p.comments : []
      })) : []
    };
  } catch {
    return cloneDefaultDB();
  }
})();

function saveDB() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(DB));
    if (cloudSession && !suppressCloudSync) scheduleCloudSync();
    return true;
  } catch {
    toast('Storage unavailable or full — changes may not persist');
    return false;
  }
}

function cloudUuid() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return [...bytes].map((value, index) => `${index === 4 || index === 6 || index === 8 || index === 10 ? '-' : ''}${value.toString(16).padStart(2, '0')}`).join('');
}

const isCloudUuid = value => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || ''));
const cloudErrorMessage = error => String(error?.message || error?.details || error?.hint || 'Cloud request failed.');
const cloudReady = () => !!(supabaseClient && cloudSession?.user?.id);

function setCloudStatus(state, message) {
  cloudStatus = state;
  if (message) cloudStatusMessage = message;
  const status = $('#cloud-status');
  if (status) {
    status.dataset.state = cloudStatus;
    status.textContent = cloudStatusMessage;
  }
}

function cloudStatusHTML() {
  const state = cloudReady() ? cloudStatus : (supabaseClient ? 'offline' : cloudStatus);
  const message = cloudReady()
    ? cloudStatusMessage
    : (supabaseClient ? 'Sign in with email to sync circles and media across devices.' : cloudStatusMessage);
  return `<div class="cloud-status" id="cloud-status" data-state="${esc(state)}">${esc(message)}</div>`;
}

function scheduleCloudSync() {
  if (!cloudReady() || suppressCloudSync) return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => { syncCloudNow(); }, 650);
}

async function uploadCloudMedia(source, path, mime = 'application/octet-stream') {
  if (!cloudReady()) throw new Error('Sign in before uploading media.');
  if (!source) throw new Error('The selected media is unavailable.');
  if (typeof source === 'string' && /^https?:\/\//i.test(source)) return { url: source, path: null };
  let blob;
  try {
    if (source instanceof Blob) blob = source;
    else if (typeof source === 'string') {
      const response = await fetch(source);
      if (!response.ok) throw new Error(`Media read failed (${response.status}).`);
      blob = await response.blob();
    } else throw new Error('The selected media format is unsupported.');
  } catch (error) {
    throw new Error(`Could not prepare media for upload: ${cloudErrorMessage(error)}`);
  }
  const { error } = await supabaseClient.storage
    .from('memora-media')
    .upload(path, blob, { contentType: mime || blob.type || 'application/octet-stream', upsert: true, cacheControl: '3600' });
  if (error) throw error;
  const { data } = supabaseClient.storage.from('memora-media').getPublicUrl(path);
  if (!data?.publicUrl) throw new Error('Supabase did not return a public media URL.');
  return { url: `${data.publicUrl}${data.publicUrl.includes('?') ? '&' : '?'}v=${Date.now()}`, path };
}

async function existingCloudId(table, localId) {
  if (!localId || !cloudReady()) return null;
  const { data, error } = await supabaseClient.from(table).select('id').eq('local_id', localId).maybeSingle();
  if (error && error.code !== 'PGRST116') throw error;
  return data?.id || null;
}

async function syncLocalToCloud() {
  const authUser = cloudSession.user;
  const authId = authUser.id;
  const account = DB.users[me()];
  if (!account) throw new Error('The signed-in profile is missing locally.');

  let avatarUrl = account.photo?.startsWith('data:') ? (account.photoUrl || account.photo) : (account.photo || null);
  if (avatarUrl?.startsWith('data:')) {
    toast('Uploading profile photo…');
    const uploaded = await uploadCloudMedia(avatarUrl, `${authId}/profile/avatar.jpg`, 'image/jpeg');
    avatarUrl = uploaded.url;
    account.photoUrl = avatarUrl;
    account.localPhoto = account.photo;
  }
  const profileRow = {
    id: authId,
    display_name: account.name || authUser.user_metadata?.display_name || authUser.email || 'Member',
    handle: account.handle || handleFor(account.name || 'Member', account.email || authUser.email || 'member'),
    email: authUser.email || account.email || null,
    phone: authUser.phone || account.phone || null,
    avatar_url: avatarUrl,
    color: account.color || '#3F3F46',
    updated_at: new Date().toISOString()
  };
  const { error: profileError } = await supabaseClient.from('profiles').upsert(profileRow, { onConflict: 'id' });
  if (profileError) throw profileError;
  account.cloudId = authId;
  if (avatarUrl && account.photo?.startsWith('data:')) account.photoUrl = avatarUrl;

  for (const deletion of [...DB.cloudDeletes]) {
    await applyCloudDelete(deletion);
    DB.cloudDeletes = DB.cloudDeletes.filter(item => item !== deletion);
  }

  for (const circle of DB.circles.filter(item => item.members.includes(me()))) {
    if (!circle.cloudId && !circle.ownerId) circle.ownerId = authId;
    circle.cloudId = circle.cloudId || await existingCloudId('circles', circle.id) || cloudUuid();
    let coverUrl = circle.cover?.startsWith('data:') ? (circle.coverUrl || circle.cover) : (circle.cover || null);
    if (coverUrl?.startsWith('data:')) {
      toast(`Uploading ${circle.name} background…`);
      const uploaded = await uploadCloudMedia(coverUrl, `${authId}/circles/${circle.cloudId}/cover.jpg`, 'image/jpeg');
      coverUrl = uploaded.url;
      circle.coverUrl = coverUrl;
    }
    const circleRow = {
      id: circle.cloudId,
      local_id: circle.id,
      name: circle.name,
      emoji: circle.emoji || '',
      cover_url: coverUrl,
      invite_code: circle.code,
      created_by: isCloudUuid(circle.ownerId) ? circle.ownerId : authId
    };
    const { error: circleError } = await supabaseClient.from('circles').upsert(circleRow, { onConflict: 'id' });
    if (circleError) throw circleError;
    if (circle.ownerId === authId) {
      const { data: existingMember, error: memberLookupError } = await supabaseClient.from('circle_members')
        .select('user_id').eq('circle_id', circle.cloudId).eq('user_id', authId).maybeSingle();
      if (memberLookupError) throw memberLookupError;
      if (!existingMember) {
        const { error: memberError } = await supabaseClient.from('circle_members').insert({
          circle_id: circle.cloudId,
          user_id: authId,
          role: 'owner'
        });
        if (memberError) throw memberError;
      }
    }
    circle.cloudSynced = true;
  }

  const albumCloudIds = new Map();
  for (const album of DB.albums) {
    const circle = circleOf(album.circle);
    if (!circle?.cloudId) continue;
    album.cloudId = album.cloudId || await existingCloudId('albums', album.id) || cloudUuid();
    if (!album.createdBy) album.createdBy = me();
    albumCloudIds.set(album.id, album.cloudId);
  }
  for (const album of DB.albums) {
    const circle = circleOf(album.circle);
    if (!circle?.cloudId) continue;
    const row = {
      id: album.cloudId,
      local_id: album.id,
      circle_id: circle.cloudId,
      parent_id: album.parent ? albumCloudIds.get(album.parent) || albumOf(album.parent)?.cloudId || null : null,
      name: album.name,
      created_by: isCloudUuid(album.createdBy) ? album.createdBy : authId
    };
    const { error } = await supabaseClient.from('albums').upsert(row, { onConflict: 'id' });
    if (error) throw error;
    album.cloudSynced = true;
  }

  const uploadItems = DB.posts
    .filter(post => post.u === authId && post.imgs.length && post.imgs.some(image => !/^https?:\/\//i.test(image.url || '')))
    .reduce((sum, post) => sum + post.imgs.length, 0);
  let uploadedCount = 0;
  for (const post of DB.posts) {
    const circle = circleOf(post.circle);
    const album = albumOf(post.album);
    if (!circle?.cloudId || !album?.cloudId || post.u !== authId || !post.imgs.length) continue;
    post.cloudId = post.cloudId || cloudUuid();
    for (const [position, image] of post.imgs.entries()) {
      let mediaUrl = image.url || '';
      let mediaPath = image.cloudPath || null;
      const isRemoteMedia = /^https?:\/\//i.test(mediaUrl);
      if (!isRemoteMedia) {
        image.localUrl = image.localUrl || mediaUrl;
        uploadedCount += 1;
        toast(`Uploading media ${uploadedCount} of ${Math.max(uploadItems, 1)}…`);
        const path = `${authId}/circles/${circle.cloudId}/posts/${post.cloudId}/${position + 1}.${mediaExtension(image)}`;
        const source = image.pendingFile || (image.localMediaKey ? await readCachedMedia(image.localMediaKey) : null) || mediaUrl;
        const uploaded = await uploadCloudMedia(source || mediaUrl, path, image.mime || 'application/octet-stream');
        mediaUrl = uploaded.url;
        mediaPath = uploaded.path;
        image.url = mediaUrl;
        image.cloudPath = mediaPath;
        delete image.pendingFile;
      }
      const row = {
        id: image.cloudId || cloudUuid(),
        post_id: post.cloudId,
        local_post_id: post.id,
        position: Number.isInteger(image.position) ? image.position : position,
        circle_id: circle.cloudId,
        album_id: album.cloudId,
        user_id: authId,
        caption: post.caption || '',
        media_url: mediaUrl,
        media_path: mediaPath,
        media_type: isVideo(image) ? 'video' : 'image',
        mime_type: image.mime || 'image/jpeg',
        size: Number(image.size) || 0,
        created_at: new Date(post.ts).toISOString()
      };
      const { data, error } = await supabaseClient.from('photos')
        .upsert(row, { onConflict: 'post_id,position' })
        .select('id')
        .single();
      if (error) throw error;
      image.cloudId = data.id;
      image.position = Number.isInteger(image.position) ? image.position : position;
    }
    const anchorPhotoId = post.imgs[0]?.cloudId;
    if (!anchorPhotoId) continue;

    if ((post.likes || []).includes(authId)) {
      const { error } = await supabaseClient.from('reactions').upsert({
        id: cloudUuid(),
        post_id: post.cloudId,
        photo_id: anchorPhotoId,
        user_id: authId,
        value: 'like'
      }, { onConflict: 'post_id,user_id,value', ignoreDuplicates: true });
      if (error) throw error;
    } else {
      const { error } = await supabaseClient.from('reactions').delete()
        .eq('post_id', post.cloudId).eq('user_id', authId).eq('value', 'like');
      if (error) throw error;
    }

    for (const comment of post.comments || []) {
      if (comment.u !== authId) continue;
      comment.cloudId = isCloudUuid(comment.cloudId) ? comment.cloudId : cloudUuid();
      const { error } = await supabaseClient.from('comments').upsert({
        id: comment.cloudId,
        local_id: comment.id,
        post_id: post.cloudId,
        photo_id: anchorPhotoId,
        user_id: comment.u,
        content: comment.text,
        created_at: new Date(comment.ts).toISOString()
      }, { onConflict: 'post_id,local_id' });
      if (error) throw error;
    }
    post.cloudSynced = true;
  }

  suppressCloudSync = true;
  try { saveDB(); } finally { suppressCloudSync = false; }
}

async function syncCloudNow() {
  if (!cloudReady()) return false;
  if (cloudSyncPromise) return cloudSyncPromise;
  cloudSyncPromise = (async () => {
    setCloudStatus('syncing', 'Syncing your circles and media…');
    try {
      await syncLocalToCloud();
      cloudFailureNotified = false;
      setCloudStatus('synced', `Synced as ${cloudSession.user.email || 'your account'}.`);
      return true;
    } catch (error) {
      console.error('Supabase sync failed:', error);
      setCloudStatus('error', `Sync failed; your device copy is kept. ${cloudErrorMessage(error)}`);
      if (!cloudFailureNotified) {
        cloudFailureNotified = true;
        toast(`Cloud sync failed; changes are kept locally. ${cloudErrorMessage(error)}`);
      }
      return false;
    } finally {
      cloudSyncPromise = null;
    }
  })();
  return cloudSyncPromise;
}

async function deleteCloudPost(post) {
  if (!cloudReady() || !post?.cloudId) return;
  const { error } = await supabaseClient.from('photos').delete().eq('post_id', post.cloudId);
  if (error) throw error;
  const paths = (post.imgs || []).map(image => image.cloudPath).filter(Boolean);
  if (paths.length) {
    const { error: storageError } = await supabaseClient.storage.from('memora-media').remove(paths);
    if (storageError) throw storageError;
  }
}

async function deleteCloudMedia(media) {
  if (!cloudReady() || !media?.cloudId) return;
  const { error } = await supabaseClient.from('photos').delete().eq('id', media.cloudId);
  if (error) throw error;
  if (media.cloudPath) {
    const { error: storageError } = await supabaseClient.storage.from('memora-media').remove([media.cloudPath]);
    if (storageError) throw storageError;
  }
}

async function deleteCloudAlbum(album, descendants = []) {
  if (!cloudReady() || !album?.cloudId) return;
  const ids = [album, ...descendants].map(item => item.cloudId).filter(Boolean);
  const posts = DB.posts.filter(post => ids.includes(albumOf(post.album)?.cloudId));
  const paths = posts.flatMap(post => post.imgs.map(image => image.cloudPath).filter(Boolean));
  const { error } = await supabaseClient.from('albums').delete().eq('id', album.cloudId);
  if (error) throw error;
  if (paths.length) {
    const { error: storageError } = await supabaseClient.storage.from('memora-media').remove(paths);
    if (storageError) throw storageError;
  }
}

async function deleteCloudCircle(circle) {
  if (!cloudReady() || !circle?.cloudId) return;
  const albums = DB.albums.filter(album => album.circle === circle.id);
  const albumIds = new Set(albums.map(album => album.cloudId));
  const paths = DB.posts.filter(post => albumIds.has(albumOf(post.album)?.cloudId))
    .flatMap(post => post.imgs.map(image => image.cloudPath).filter(Boolean));
  if (circle.ownerId && circle.cloudId) paths.push(`${circle.ownerId}/circles/${circle.cloudId}/cover.jpg`);
  const { error } = await supabaseClient.from('circles').delete().eq('id', circle.cloudId);
  if (error) throw error;
  if (paths.length) {
    const { error: storageError } = await supabaseClient.storage.from('memora-media').remove(paths);
    if (storageError) throw storageError;
  }
}

function queueCloudDelete(kind, id, paths = []) {
  if (!id) return;
  DB.cloudDeletes = Array.isArray(DB.cloudDeletes) ? DB.cloudDeletes : [];
  if (!DB.cloudDeletes.some(item => item.kind === kind && item.id === id)) {
    DB.cloudDeletes.push({ kind, id, paths: paths.filter(Boolean) });
  }
}

async function applyCloudDelete(deletion) {
  const table = deletion.kind === 'circle' ? 'circles' : deletion.kind === 'album' ? 'albums' : 'photos';
  let query = supabaseClient.from(table).delete();
  if (deletion.kind === 'post') query = query.eq('post_id', deletion.id);
  else query = query.eq('id', deletion.id);
  const { error } = await query;
  if (error) throw error;
  if (deletion.paths?.length) {
    const { error: storageError } = await supabaseClient.storage.from('memora-media').remove(deletion.paths);
    if (storageError) throw storageError;
  }
}

function remapLocalUser(previousId, nextId) {
  if (!previousId || previousId === nextId) return;
  const previous = DB.users[previousId];
  if (previous) {
    delete DB.users[previousId];
    DB.users[nextId] = { ...(DB.users[nextId] || {}), ...previous, id: nextId };
  }
  DB.circles.forEach(circle => {
    circle.members = [...new Set((circle.members || []).map(id => id === previousId ? nextId : id))];
    if (circle.ownerId === previousId) circle.ownerId = nextId;
  });
  DB.posts.forEach(post => {
    if (post.u === previousId) post.u = nextId;
    post.likes = (post.likes || []).map(id => id === previousId ? nextId : id);
    (post.comments || []).forEach(comment => { if (comment.u === previousId) comment.u = nextId; });
  });
}

function adoptAuthenticatedProfile(session) {
  const authUser = session.user;
  const authId = authUser.id;
  const email = String(authUser.email || '').toLowerCase();
  let account = DB.users[DB.user] || Object.values(DB.users).find(user => user.email && user.email.toLowerCase() === email);
  const oldId = account?.id;
  const name = account?.name || authUser.user_metadata?.display_name || email.split('@')[0] || 'Member';
  if (oldId && oldId !== authId) remapLocalUser(oldId, authId);
  account = DB.users[authId] || account || {
    id: authId,
    name,
    handle: handleFor(name, email || name),
    color: '#3F3F46',
    email,
    phone: authUser.phone || '',
    photo: ui.pendingProfilePhoto || ''
  };
  account.id = authId;
  account.name = account.name || name;
  account.handle = account.handle || handleFor(account.name, email || account.name);
  account.email = email || account.email || '';
  account.phone = authUser.phone || account.phone || '';
  if (!account.photo && ui.pendingProfilePhoto) account.photo = ui.pendingProfilePhoto;
  DB.users[authId] = account;
  DB.user = authId;
  ui.pendingProfilePhoto = '';
  try { window.sessionStorage.removeItem('memora-pending-profile-photo'); } catch (error) { console.warn('Pending profile photo could not be cleared:', error); }
  DB.circles.forEach(circle => {
    if (circle.members.includes(authId) && !circle.ownerId) circle.ownerId = authId;
  });
  suppressCloudSync = true;
  try { saveDB(); } finally { suppressCloudSync = false; }
}

async function pullCloudData() {
  if (!cloudReady()) return false;
  if (cloudPullPromise) return cloudPullPromise;
  cloudPullPromise = (async () => {
    const tables = ['profiles', 'circles', 'circle_members', 'albums', 'photos', 'reactions', 'comments'];
    const responses = await Promise.all(tables.map(table => supabaseClient.from(table).select('*')));
    const failed = responses.find(response => response.error);
    if (failed) throw failed.error;
    const [profiles, circles, members, albums, photos, reactions, comments] = responses.map(response => response.data || []);

    for (const row of profiles) {
      const current = DB.users[row.id] || {};
      const remotePhoto = row.avatar_url || '';
      DB.users[row.id] = {
        ...current,
        id: row.id,
        name: row.display_name || current.name || 'Member',
        handle: row.handle || current.handle || 'member',
        email: row.email || current.email || '',
        phone: row.phone || current.phone || '',
        color: row.color || current.color || '#3F3F46',
        photo: remotePhoto || current.photo || '',
        localPhoto: current.photo?.startsWith('data:') ? current.photo : current.localPhoto || '',
        photoUrl: remotePhoto,
        cloudId: row.id
      };
    }

    const oldCircles = DB.circles;
    const circleLocalIds = new Map();
    const remoteCircles = circles.map(row => {
      const localId = row.local_id || row.id;
      const current = oldCircles.find(circle => circle.id === localId || circle.cloudId === row.id) || {};
      circleLocalIds.set(row.id, localId);
      return {
        ...current,
        id: localId,
        cloudId: row.id,
        position: row.position,
        ownerId: row.created_by,
        cloudSynced: true,
        name: row.name,
        emoji: row.emoji || '',
        cover: row.cover_url || current.cover || '',
        coverLocal: current.cover?.startsWith('data:') ? current.cover : current.coverLocal || '',
        coverUrl: row.cover_url || '',
        code: row.invite_code,
        members: []
      };
    });
    const circleByCloudId = new Map(remoteCircles.map(circle => [circle.cloudId, circle]));
    for (const row of members) {
      const circle = circleByCloudId.get(row.circle_id);
      if (circle && !circle.members.includes(row.user_id)) circle.members.push(row.user_id);
    }

    const oldAlbums = DB.albums;
    const albumLocalIds = new Map();
    const remoteAlbums = albums.map(row => {
      const localId = row.local_id || row.id;
      albumLocalIds.set(row.id, localId);
      const current = oldAlbums.find(album => album.id === localId || album.cloudId === row.id) || {};
      return {
        ...current,
        id: localId,
        cloudId: row.id,
        cloudSynced: true,
        circle: circleLocalIds.get(row.circle_id) || row.circle_id,
        parent: row.parent_id ? (albumLocalIds.get(row.parent_id) || row.parent_id) : null,
        name: row.name,
        created: Date.parse(row.created_at) || Date.now()
      };
    });
    remoteAlbums.forEach((album, index) => {
      const row = albums.find(item => item.id === album.cloudId);
      if (row?.parent_id) album.parent = albumLocalIds.get(row.parent_id) || row.parent_id;
    });

    const oldPosts = DB.posts;
    const groupedPhotos = new Map();
    photos.sort((a, b) => a.position - b.position).forEach(row => {
      const group = groupedPhotos.get(row.post_id) || [];
      group.push(row);
      groupedPhotos.set(row.post_id, group);
    });
    const remotePosts = [...groupedPhotos.entries()].map(([postCloudId, items]) => {
      const firstPhoto = items[0];
      const localPostId = firstPhoto.local_post_id || postCloudId;
      const current = oldPosts.find(post => post.id === localPostId || post.cloudId === postCloudId);
      const imgs = items.map((row, index) => {
        const oldMedia = current?.imgs?.[index];
        return {
          ...(oldMedia || {}),
          cloudId: row.id,
          url: row.media_url,
          localUrl: oldMedia?.localUrl || (oldMedia?.url?.startsWith('data:') ? oldMedia.url : ''),
          cloudPath: row.media_path || null,
          type: row.media_type || 'image',
          mime: row.mime_type || 'image/jpeg',
          size: Number(row.size) || 0
        };
      });
      return {
        ...(current || {}),
        id: localPostId,
        cloudId: postCloudId,
        cloudSynced: true,
        circle: circleLocalIds.get(firstPhoto.circle_id) || firstPhoto.circle_id,
        album: albumLocalIds.get(firstPhoto.album_id) || firstPhoto.album_id,
        u: firstPhoto.user_id,
        ts: Date.parse(firstPhoto.created_at) || Date.now(),
        caption: firstPhoto.caption || '',
        imgs,
        likes: [],
        reacts: {},
        comments: []
      };
    });
    const postByCloudId = new Map(remotePosts.map(post => [post.cloudId, post]));
    reactions.forEach(row => {
      const post = postByCloudId.get(row.post_id);
      if (!post) return;
      if (row.value === 'like' && !post.likes.includes(row.user_id)) post.likes.push(row.user_id);
      else if (row.value !== 'like') post.reacts[row.user_id] = row.value;
    });
    comments.forEach(row => {
      const post = postByCloudId.get(row.post_id);
      if (!post) return;
      post.comments.push({
        id: row.local_id || row.id,
        cloudId: row.id,
        u: row.user_id,
        text: row.content,
        ts: Date.parse(row.created_at) || Date.now(),
        likes: []
      });
    });
    remotePosts.forEach(post => post.comments.sort((a, b) => a.ts - b.ts));
    const unsyncedPosts = oldPosts.filter(post => !post.cloudSynced);

    DB.circles = [...remoteCircles, ...oldCircles.filter(circle => !circle.cloudSynced)];
    DB.albums = [...remoteAlbums, ...oldAlbums.filter(album => !album.cloudSynced)];
    DB.posts = [...remotePosts, ...unsyncedPosts].sort((a, b) => b.ts - a.ts);
    suppressCloudSync = true;
    try { saveDB(); } finally { suppressCloudSync = false; }
    return true;
  })().finally(() => { cloudPullPromise = null; });
  return cloudPullPromise;
}

function scheduleCloudPull() {
  if (!cloudReady()) return;
  clearTimeout(cloudPullTimer);
  cloudPullTimer = setTimeout(async () => {
    if (!cloudReady()) return;
    try {
      await pullCloudData();
      if (!cloudReady()) return;
      render();
      setCloudStatus('synced', `Synced as ${cloudSession.user.email || 'your account'}.`);
    } catch (error) {
      console.error('Realtime refresh failed:', error);
      setCloudStatus('error', `Could not refresh shared content. ${cloudErrorMessage(error)}`);
    }
  }, 300);
}

async function subscribeCloudRealtime() {
  if (!cloudReady()) return;
  if (cloudChannel) {
    await supabaseClient.removeChannel(cloudChannel);
    cloudChannel = null;
  }
  const tables = ['profiles', 'circles', 'circle_members', 'albums', 'photos', 'reactions', 'comments'];
  let channel = supabaseClient.channel(`memora-${cloudSession.user.id}`);
  tables.forEach(table => {
    channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, scheduleCloudPull);
  });
  cloudChannel = channel.subscribe(status => {
    if (status === 'SUBSCRIBED') setCloudStatus('synced', `Synced as ${cloudSession.user.email || 'your account'}.`);
    else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
      console.error('Supabase Realtime subscription failed:', status);
      setCloudStatus('error', 'Live updates are unavailable. Check your Supabase Realtime setup.');
    }
  });
}

async function joinCloudCircle(code) {
  if (!cloudReady()) return false;
  try {
    const { data, error } = await supabaseClient.rpc('join_circle_by_invite', { p_invite_code: code });
    if (error) throw error;
    await pullCloudData();
    const circle = DB.circles.find(item => item.cloudId === data || item.code === code);
    if (!circle) throw new Error('You joined, but the circle could not be loaded yet.');
    ui.pendingJoinCode = '';
    ui.joiningCode = '';
    ui.targetCircle = circle.id;
    location.hash = `#/circle/${circle.id}`;
    render();
    toast(`Joined ${circle.name}.`);
    return true;
  } catch (error) {
    console.error('Joining Supabase circle failed:', error);
    ui.pendingJoinCode = '';
    ui.joiningCode = '';
    if (location.hash.includes('/join/')) location.hash = '#/';
    toast(cloudErrorMessage(error));
    return false;
  }
}

async function activateCloudSession(session) {
  if (!session?.user?.id) return;
  if (cloudActivationPromise && cloudActiveUserId === session.user.id) return cloudActivationPromise;
  if (cloudActiveUserId === session.user.id && cloudChannel) return;
  cloudActiveUserId = session.user.id;
  cloudActivationPromise = (async () => {
    adoptAuthenticatedProfile(session);
    setCloudStatus('syncing', 'Connecting your local profile to Supabase…');
    const synced = await syncCloudNow();
    const route = location.hash.replace(/^#\/?/, '').split('/');
    const inviteCode = route[0] === 'join' ? decodeURIComponent(route[1] || '') : '';
    if (inviteCode) await joinCloudCircle(inviteCode);
    try {
      await pullCloudData();
      await subscribeCloudRealtime();
      if ($('#overlays form[data-act="cloud-signin"]')) closeOv();
      render();
      if (!synced) setCloudStatus('error', 'Some changes remain on this device and will retry when online.');
    } catch (error) {
      console.error('Supabase initial sync failed:', error);
      setCloudStatus('error', `Cloud data could not be loaded. ${cloudErrorMessage(error)}`);
    }
  })().finally(() => { cloudActivationPromise = null; });
  return cloudActivationPromise;
}

async function initializeCloud() {
  if (!supabaseClient) return;
  cloudAuthListener = supabaseClient.auth.onAuthStateChange((event, session) => {
    const previousUserId = cloudSession?.user?.id;
    cloudSession = session;
    Promise.resolve().then(async () => {
      if (session) {
        await activateCloudSession(session);
      } else if (previousUserId) {
        clearTimeout(cloudPullTimer);
        clearTimeout(cloudSyncTimer);
        if (cloudChannel) await supabaseClient.removeChannel(cloudChannel);
        cloudChannel = null;
        cloudActiveUserId = '';
        if (DB.user === previousUserId) DB.user = null;
        saveDB();
        location.hash = ui.pendingJoinCode ? `#/join/${ui.pendingJoinCode}` : '#/';
        ui.pendingJoinCode = '';
        render();
        setCloudStatus('offline', 'Signed out. This device copy remains available locally.');
      }
    }).catch(error => {
      console.error(`Supabase auth event failed (${event}):`, error);
      setCloudStatus('error', `Authentication setup failed. ${cloudErrorMessage(error)}`);
    });
  });
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    console.error('Supabase session lookup failed:', error);
    setCloudStatus('error', `Could not check your cloud session. ${cloudErrorMessage(error)}`);
    return;
  }
  if (data.session) {
    cloudSession = data.session;
    await activateCloudSession(data.session);
  }
}

async function startCloudAuth(name, email) {
  if (!supabaseClient) {
    setCloudStatus('error', cloudStatusMessage);
    return toast('Cloud sign-in is unavailable. Continue offline or try again later.');
  }
  if (!navigator.onLine) return toast('Connect to the internet to request a sign-in link.');
  if (!location.protocol.startsWith('http')) return toast('Secure cloud sign-in requires Memora to be opened from an HTTP or HTTPS address.');
  const cleanName = String(name || '').trim().replace(/\s+/g, ' ');
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanName) return toast('Enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return toast('Enter a valid email address for secure sign-in.');
  try {
    const redirectTo = location.href.split('?')[0];
    const { error } = await supabaseClient.auth.signInWithOtp({
      email: cleanEmail,
      options: { emailRedirectTo: redirectTo, data: { display_name: cleanName } }
    });
    if (error) throw error;
    ui.authSentEmail = cleanEmail;
    toast(`Sign-in link sent to ${cleanEmail}.`);
    if ($('#overlays .sheet')) openCloudSignInSheet(cleanEmail, cleanName);
    else render();
  } catch (error) {
    console.error('Supabase email sign-in failed:', error);
    toast(`Could not send sign-in link. ${cloudErrorMessage(error)}`);
  }
}

function openCloudSignInSheet(email = '', name = '') {
  openSheet(`
    <h2>Sign in to sync</h2>
    <p class="sm muted" style="margin:8px 0 14px">We’ll email you a secure sign-in link. Your local circles will be kept.</p>
    <form data-act="cloud-signin">
      <label class="lbl" for="cloud-name">Your name</label>
      <input class="in" id="cloud-name" name="name" maxlength="60" value="${esc(name || (me() ? userOf(me()).name : ''))}" required>
      <label class="lbl" for="cloud-email">Email address</label>
      <input class="in" id="cloud-email" name="email" type="email" autocomplete="email" value="${esc(email || (me() ? userOf(me()).email : ''))}" required>
      <button class="btn pri block" type="submit">Email me a sign-in link</button>
    </form>
    ${ui.authSentEmail ? `<p class="sm muted auth-cloud-note">A sign-in link was sent to ${esc(ui.authSentEmail)}. Open it on this device to finish connecting.</p>` : ''}
    ${cloudStatusHTML()}`);
}

const ui = {
  tab: 'albums',
  locked: false,
  staging: [],
  targetCircle: '',
  targetAlbum: '',
  selectedCircles: null,
  targetAlbums: {},
  viewer: null,
  viewerReturn: null,
  pendingProfilePhoto: '',
  cropper: null,
  coverCircleId: '',
  authSentEmail: '',
  pendingJoinCode: '',
  joiningCode: '',
  publishing: false
};
try {
  ui.pendingProfilePhoto = window.sessionStorage.getItem('memora-pending-profile-photo') || '';
} catch (error) {
  console.warn('Pending profile photo could not be restored:', error);
}
let storyTimer = null;
const STORY_DURATION = 4800;
const STORY_IMAGE_LIMIT = 5;
const STORY_MIN_IMAGES = 10;
const STORY_DELAY = 24 * 60 * 60 * 1000;
const STORY_WINDOW = 24 * 60 * 60 * 1000;
let deferredInstallPrompt = null;

if (DB.pin) ui.locked = true;

function applyTheme() {
  document.documentElement.dataset.theme = DB.theme;
  const tc = $('#themeColor');
  if (tc) tc.content = DB.theme === 'dark' ? '#09090B' : '#FFFFFF';
}
applyTheme();

/* ================= QUERY HELPERS ================= */
const me = () => DB.user;
const userOf = id => DB.users[id] || { id, name: 'Member', handle: 'member', color: '#3F3F46' };
const circleOf = id => DB.circles.find(c => c.id === id);
const albumOf = id => DB.albums.find(a => a.id === id);
const albumsOf = cid => DB.albums.filter(a => a.circle === cid);
const kids = aid => DB.albums.filter(a => a.parent === aid);
const descIds = aid => [aid, ...kids(aid).flatMap(k => descIds(k.id))];
const photosOf = (cid, aids = null) => DB.posts
  .filter(p => p.circle === cid && (!aids || aids.includes(p.album)))
  .sort((a, b) => b.ts - a.ts);

const av = (uid, size = 32) => {
  const u = userOf(uid);
  const ini = u.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const photoSrc = u.photoUrl || u.photo || '';
  const content = photoSrc
    ? `<img class="av-photo" src="${esc(photoSrc)}"${u.localPhoto ? ` data-local-src="${esc(u.localPhoto)}"` : ''} alt="" onerror="avatarErr(this)">`
    : esc(ini);
  return `<span class="av" data-initials="${esc(ini)}" style="--s:${size}px;background:${esc(u.color)}">${content}</span>`;
};
const isVideo = media => media && (media.type === 'video' || String(media.mime || '').startsWith('video/'));
const mediaExtension = media => {
  const subtype = String(media?.mime || '').split('/')[1]?.split(';')[0]?.toLowerCase();
  const known = { jpeg: 'jpg', quicktime: 'mov', 'x-m4v': 'm4v' };
  if (subtype && /^[a-z0-9.+-]+$/.test(subtype)) return known[subtype] || subtype;
  return isVideo(media) ? 'mp4' : 'jpg';
};
const mediaHTML = (media, { viewer = false, loading = 'lazy', className = '' } = {}) => {
  const src = esc(media?.url || '');
  const localSrc = media?.localUrl ? ` data-local-src="${esc(media.localUrl)}"` : '';
  const classes = className ? ` class="${esc(className)}"` : '';
  return isVideo(media)
    ? `<video${classes} src="${src}"${localSrc} poster="${PH}" ${viewer ? 'controls' : 'muted'} playsinline preload="metadata" onerror="mediaErr(this)"></video>`
    : `<img${classes} src="${src}"${localSrc} loading="${loading}" onerror="imgErr(this)">`;
};
const videoMark = media => isVideo(media) ? `<span class="play-badge">${I('play', 16)}</span>` : '';
const circleCoverHTML = circle => {
  const source = circle.coverUrl || circle.cover || '';
  const local = circle.coverLocal || (circle.cover?.startsWith('data:') && source !== circle.cover ? circle.cover : '');
  return source
    ? `<img src="${esc(source)}"${local ? ` data-local-src="${esc(local)}"` : ''} onerror="imgErr(this)">`
    : '';
};

const stack = (uids, size = 24, max = 3) => {
  const shown = uids.slice(0, max);
  const extra = uids.length - max;
  return shown.map(id => av(id, size)).join('') + (extra > 0 ? `<span class="av more" style="--s:${size}px">+${extra}</span>` : '');
};

const bar = (left, title, right = '') => `<header class="bar">${left}<div class="bt">${title}</div>${right}</header>`;
const backBtn = to => `<a class="ib" href="${to}" aria-label="Back">${I('back', 22)}</a>`;
const emptyHTML = (icon, title, sub, cta = '') => `<div class="empty"><div class="eic">${I(icon, 28)}</div><h3>${esc(title)}</h3><p class="sm">${esc(sub)}</p>${cta}</div>`;
/* ================= VIEWS & COMPONENTS ================= */
const fab = `<button class="fab" data-act="fab" aria-label="Add photos or videos">${I('plus', 28)}</button>`;

function authView() {
  return `
    <div class="auth">
      <div class="auth-watermarks" aria-hidden="true">
        <span class="auth-watermark auth-wm-photo">${I('image', 110)}</span>
        <span class="auth-watermark auth-wm-heart">${I('heart', 76)}</span>
        <span class="auth-watermark auth-wm-camera">${I('camera', 92)}</span>
      </div>
      <div class="auth-hero">
        <div class="brand">${LOGO}<span class="brand-text">memora</span></div>
        <div class="auth-kicker">PRIVATE SHARED ALBUMS</div>
        <h1>Keep your favorite moments close.</h1>
        <p class="muted">A quieter place to share photos and videos with your favorite people.</p>
      </div>
      <div class="auth-card">
        <button class="auth-photo-choice" type="button" data-act="choose-profile-photo">
          ${ui.pendingProfilePhoto
            ? `<img class="auth-photo" src="${esc(ui.pendingProfilePhoto)}" alt="Profile photo preview">`
            : `<span class="auth-photo-placeholder">${I('userplus', 22)}</span>`}
          <span>${ui.pendingProfilePhoto ? 'Change profile photo' : 'Add profile photo'}</span>
        </button>
        <form data-act="login-form">
          <label class="lbl" for="auth-name">Your name</label>
          <input class="in" id="auth-name" name="name" autocomplete="name" maxlength="60" placeholder="Name" required>
          <label class="lbl" for="auth-identifier">Email for secure sign-in</label>
          <input class="in" id="auth-identifier" name="identifier" type="email" autocomplete="email" placeholder="Email address">
          <button class="btn pri lg block" type="submit">Email me a sign-in link</button>
        </form>
        ${ui.authSentEmail ? `<p class="sm muted auth-cloud-note">A sign-in link was sent to ${esc(ui.authSentEmail)}. Open it on this device to continue.</p>` : ''}
        <button class="btn ghost block" data-act="continue-offline" style="margin-top:8px">Continue offline on this device</button>
        ${cloudStatusHTML()}
        <p class="sm muted auth-note">Cloud sync uses a verified email link. Offline profiles stay on this device.</p>
      </div>
    </div>`;
}

function homeView() {
  ui.selectedCircles = null;
  ui.targetAlbum = '';
  const myCircles = DB.circles.filter(c => c.members.includes(me()));
  const cards = myCircles.map(c => {
    const pCount = photosOf(c.id).reduce((sum, p) => sum + p.imgs.length, 0);
    return `
      <a class="cc" href="#/circle/${c.id}">
        <div class="cv">
          ${circleCoverHTML(c)}
          ${c.emoji ? `<div class="em">${esc(c.emoji)}</div>` : ''}
        </div>
        <div class="cb">
          <div class="grow">
            <h3>${esc(c.name)}</h3>
            <small>${c.members.length} members • ${pCount} media items</small>
          </div>
          <div class="stack">${stack(c.members, 26, 3)}</div>
        </div>
      </a>`;
  }).join('');

  return `
    ${bar(
      `<div class="brand">${LOGO}<span class="brand-text">memora</span></div>`,
      '',
      `<button class="ib" data-act="toggle-theme" aria-label="Theme">${I(DB.theme === 'dark' ? 'sun' : 'moon', 20)}</button>
       <button class="ib" data-act="open-settings" aria-label="Settings">${I('settings', 20)}</button>`
    )}
    <div class="sec">
      <h3>Your Circles</h3>
      <button class="btn pri sm" data-act="open-create-circle">${I('plus', 16)} New Circle</button>
    </div>
    ${myCircles.length ? `<div class="cg">${cards}</div>` : emptyHTML('users', 'No circles yet', 'Create a private group for your campus crew, high school friends, or family.', `<button class="btn pri" style="margin-top:14px" data-act="open-create-circle">Create First Circle</button>`)}
    ${myCircles.length ? fab : ''}`;
}

function highlights(c) {
  const now = Date.now();
  return albumsOf(c.id)
    .map(album => {
      const posts = photosOf(c.id, descIds(album.id));
      const photos = posts.flatMap(post => post.imgs
        .map((media, mediaIndex) => ({ postId: post.id, mediaIndex, media, ts: post.ts }))
        .filter(slide => !isVideo(slide.media)));
      const latest = photos.reduce((timestamp, photo) => Math.max(timestamp, photo.ts), 0);
      const age = now - latest;
      return { album, posts, photos, latest, age };
    })
    .filter(item => item.photos.length > STORY_MIN_IMAGES && item.age >= STORY_DELAY && item.age < STORY_DELAY + STORY_WINDOW)
    .sort((a, b) => b.latest - a.latest)
    .slice(0, 5)
    .map(({ album, posts, photos }) => {
      const slides = photos.slice(0, STORY_IMAGE_LIMIT);
      return {
        tag: album.parent ? 'Sub-Album Recap' : 'Album Recap',
        title: album.name,
        sub: `${photos.length} photos • ${slides.length}-photo recap`,
        media: slides[0].media,
        albumId: album.id,
        slides
      };
    });
}

function albumCard(a) {
  const its = photosOf(a.circle, descIds(a.id));
  const subs = kids(a.id).length;
  const who = [...new Set(its.map(x => x.u))];
  return `
    <a class="acard" href="#/circle/${a.circle}/album/${a.id}">
      <div class="acv">
        ${its[0] ? `${mediaHTML(its[0].imgs[0])}${videoMark(its[0].imgs[0])}` : `<div class="acempty">${I('folder', 34)}</div>`}
        ${subs ? `<span class="abadge">${I('folder', 12)}${subs}</span>` : ''}
      </div>
      <b>${esc(a.name)}</b>
      <small>${its.length} post${its.length === 1 ? '' : 's'}${subs ? ` • ${subs} sub-album${subs > 1 ? 's' : ''}` : ''}</small>
      ${who.length ? `<div class="acon"><div class="stack">${stack(who, 22, 3)}</div></div>` : ''}
    </a>`;
}

function postHTML(p) {
  const u = userOf(p.u);
  const a = albumOf(p.album);
  const liked = p.likes.includes(me());
  const slides = p.imgs.map((im, idx) => `
    <div class="sl" data-act="open-viewer" data-pid="${p.id}" data-idx="${idx}">
      ${mediaHTML(im, { loading: 'lazy' })}${videoMark(im)}
      ${p.imgs.length > 1 ? `<span class="cnt">${idx + 1}/${p.imgs.length}</span>` : ''}
    </div>`).join('');

  return `
    <article class="post" data-pid="${p.id}">
      <div class="ph">
        ${av(p.u, 36)}
        <div class="grow">
          <b>${esc(u.name)}</b>
          <small>${a ? `<a href="#/circle/${p.circle}/album/${a.id}">${esc(a.name)}</a> • ` : ''}${ago(p.ts)}</small>
        </div>
        <button class="ib sm" data-act="post-menu" data-pid="${p.id}">${I('dots', 18)}</button>
      </div>
      <div class="carw">
        <div class="car">${slides}</div>
      </div>
      ${p.imgs.length > 1 ? `<div class="dots">${p.imgs.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      <div class="eng">
        <div class="er">
          <button class="eb ${liked ? 'on' : ''}" data-act="like" data-pid="${p.id}" aria-label="${liked ? 'Unlike' : 'Like'}" aria-pressed="${liked}" style="${liked ? 'color:#E11D48' : ''}">${I('heart', 22)}</button>
          <button class="eb" data-act="open-comments" data-pid="${p.id}" aria-label="Comments">${I('comment', 22)}</button>
          <button class="eb" data-act="share-post" data-pid="${p.id}" aria-label="Share with apps" title="Share with apps">${I('share', 22)}</button>
        </div>
        ${p.caption ? `<div class="cap"><b>${esc(first(u.name))}</b>${mention(p.caption)}</div>` : ''}
        ${p.comments.length ? `<button class="va" data-act="open-comments" data-pid="${p.id}">View all ${p.comments.length} comment${p.comments.length === 1 ? '' : 's'}</button>` : ''}
        <small class="when">${dayLabel(p.ts)}</small>
      </div>
    </article>`;
}

function circleView(cid) {
  const c = circleOf(cid);
  if (!c || !c.members.includes(me())) {
    return bar(backBtn('#/'), 'Circle') + emptyHTML('lock', 'Circle unavailable', "You're not a member of this circle.");
  }
  ui.targetCircle = cid;
  ui.targetAlbum = '';
  ui.selectedCircles = [cid];

  const items = photosOf(cid);
  const hs = highlights(c);
  let body = '';

  if (ui.tab === 'albums') {
    const top = albumsOf(cid).filter(a => !a.parent);
    body = `
      <div class="sec"><h3>Albums</h3><small>${top.length} folder${top.length === 1 ? '' : 's'}</small></div>
      <div class="ag">
        ${top.map(albumCard).join('')}
        <button class="newcard" data-act="open-create-album" data-cid="${cid}" data-parent="">
          ${I('plus', 28)}
          <span>New Album</span>
        </button>
      </div>`;
  } else {
    body = `
      <div class="feed">
        <div class="live"><i></i> Live Circle Stream</div>
        ${items.length ? items.map(postHTML).join('') : emptyHTML('image', 'No posts yet', 'Tap + below to capture or upload photos and videos.')}
      </div>`;
  }

  return `
    ${bar(
      backBtn('#/'),
      esc(c.name),
      `<button class="ib" data-act="open-invite" data-cid="${cid}" aria-label="Invite">${I('userplus', 20)}</button>
       <button class="ib" data-act="circle-menu" data-cid="${cid}" aria-label="More">${I('dots', 20)}</button>`
    )}
    <div class="hero">
      ${circleCoverHTML(c)}
      <h1>${c.emoji ? `${esc(c.emoji)} ` : ''}${esc(c.name)}</h1>
      <div class="hr">
        <div class="stack">${stack(c.members, 26, 4)}</div>
        <small>${c.members.length} members • Equal edit access</small>
        <div class="grow"></div>
        <button class="btn" data-act="open-invite" data-cid="${cid}">Invite</button>
      </div>
    </div>
    ${hs.length ? `
      <div class="sec"><h3>Daily Recaps</h3></div>
      <div class="reel">
        ${hs.map(h => `
          <button class="story" data-act="open-story" data-cid="${cid}" data-aid="${h.albumId}">
            ${mediaHTML(h.media)}${videoMark(h.media)}
            <div class="sg"></div>
            <span class="sk">${esc(h.tag)}</span>
            <b>${esc(h.title)}</b>
            <small>${esc(h.sub)}</small>
          </button>`).join('')}
      </div>` : ''}
    <div class="tabs">
      <div class="seg2">
        <button class="${ui.tab === 'albums' ? 'on' : ''}" data-act="set-tab" data-tab="albums">${I('folder', 16)} Albums</button>
        <button class="${ui.tab === 'feed' ? 'on' : ''}" data-act="set-tab" data-tab="feed">${I('layers', 16)} Activity Feed</button>
      </div>
    </div>
    ${body}
    ${fab}`;
}

function albumView(cid, aid) {
  const c = circleOf(cid);
  const a = albumOf(aid);
  if (!c || !a || a.circle !== cid || !c.members.includes(me())) return bar(backBtn('#/'), 'Album') + emptyHTML('folder', 'Album not found', 'This album may have been removed.');
  ui.targetCircle = cid;
  ui.targetAlbum = aid;
  ui.selectedCircles = [cid];

  const subAlbums = kids(aid);
  const directPosts = photosOf(cid, [aid]);
  const parent = a.parent ? albumOf(a.parent) : null;

  return `
    ${bar(
      backBtn(parent ? `#/circle/${cid}/album/${parent.id}` : `#/circle/${cid}`),
      esc(a.name),
      `<button class="ib" data-act="zip-album" data-aid="${aid}" title="Download Album ZIP">${I('zip', 20)}</button>
       <button class="ib" data-act="album-menu" data-aid="${aid}">${I('dots', 20)}</button>`
    )}
    <div class="crumbs">
      <a href="#/circle/${cid}">${esc(c.name)}</a>
      ${parent ? `<span>/</span><a href="#/circle/${cid}/album/${parent.id}">${esc(parent.name)}</a>` : ''}
      <span>/</span><b>${esc(a.name)}</b>
    </div>
    <div class="ah">
      <h1>${esc(a.name)}</h1>
      <small>${directPosts.length} post${directPosts.length === 1 ? '' : 's'} • ${subAlbums.length} sub-album${subAlbums.length === 1 ? '' : 's'}</small>
    </div>
    ${!a.parent || subAlbums.length ? `
      <div class="sec"><h3>Sub-Albums</h3></div>
      <div class="ag">
        ${subAlbums.map(albumCard).join('')}
        ${!a.parent ? `<button class="newcard" data-act="open-create-album" data-cid="${cid}" data-parent="${aid}">
          ${I('plus', 26)}
          <span>Add Sub-Album</span>
        </button>` : ''}
      </div>` : ''}
    ${directPosts.length ? `
      <div class="pg">
        ${directPosts.flatMap(p => p.imgs.map((im, idx) => `
          <button class="tile" data-act="open-viewer" data-pid="${p.id}" data-idx="${idx}" data-album-swipe="true">
            ${mediaHTML(im, { loading: 'lazy' })}${videoMark(im)}
            ${p.imgs.length > 1 && idx === 0 ? `<span class="mc">${I('stack', 16)}</span>` : ''}
          </button>`)).join('')}
      </div>` : ''}
    ${fab}`;
}

/* ================= OVERLAYS & MODALS ================= */
function openSheet(html, cls = '') {
  const ov = $('#overlays');
  ov.innerHTML = `<div class="ov is-open ${cls}"><div class="ov-bg" data-act="close-ov"></div><div class="sheet"><div class="grab"></div>${html}</div></div>`;
  document.body.classList.add('noscroll');
}

function openFull(html, cls = '') {
  clearTimeout(storyTimer);
  storyTimer = null;
  const ov = $('#overlays');
  ov.innerHTML = `<div class="ov full is-open ${cls}"><div class="fullbox">${html}</div></div>`;
  document.body.classList.add('noscroll');
}

function closeOv() {
  cleanupProfileCropper();
  clearTimeout(storyTimer);
  storyTimer = null;
  $('#overlays').innerHTML = '';
  document.body.classList.remove('noscroll');
  ui.viewer = null;
  ui.viewerReturn = null;
}

function closeCommentsAndRestoreViewer() {
  const comments = $('#overlays .vcomment-overlay');
  if (comments && ui.viewerReturn) {
    comments.classList.remove('is-open');
    ui.viewerReturn = null;
    setTimeout(() => comments.remove(), 300);
    return;
  }
  const viewer = ui.viewerReturn;
  if (viewer) openViewer(viewer.pid, viewer.idx, viewer.albumSwipe);
  else closeOv();
}

function openFabSheet() {
  openSheet(`
    <h2>Add to <span class="wordmark">memora</span></h2>
    <p class="sm muted" style="margin-bottom:14px">Share photos and videos with your circle.</p>
    <button class="opt" data-act="pick-camera">
      <div class="oi">${I('camera', 24)}</div>
      <div class="grow">
        <b>Take Photo / Video</b>
        <small>Use your phone's camera</small>
      </div>
    </button>
    <button class="opt" data-act="pick-gallery">
      <div class="oi">${I('image', 24)}</div>
      <div class="grow">
        <b>Upload Photos or Videos</b>
        <small>Select multiple media files</small>
      </div>
    </button>
  `);
}

function stagingAlbumContext() {
  const route = location.hash.replace(/^#\/?/, '').split('/');
  if (route[0] !== 'circle' || route[2] !== 'album') return null;
  const circle = circleOf(route[1]);
  const album = albumOf(route[3]);
  if (!circle || !album || album.circle !== circle.id || !circle.members.includes(me())) return null;
  return { circle, album };
}

let mediaCacheDatabase = null;
function openMediaCache() {
  if (mediaCacheDatabase) return mediaCacheDatabase;
  if (!window.indexedDB) return Promise.reject(new Error('Local media cache is unavailable in this browser.'));
  mediaCacheDatabase = new Promise((resolve, reject) => {
    const request = indexedDB.open('memora-media-cache', 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('media')) request.result.createObjectStore('media', { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open the local media cache.'));
    request.onblocked = () => reject(new Error('The local media cache is blocked by another tab.'));
  });
  return mediaCacheDatabase;
}

async function cacheLocalMedia(blob, key = uid()) {
  const database = await openMediaCache();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('media', 'readwrite');
    transaction.objectStore('media').put({ key, blob });
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error('Could not save media for offline use.'));
    transaction.onabort = () => reject(transaction.error || new Error('Local media cache write was cancelled.'));
  });
  return key;
}

async function readCachedMedia(key) {
  if (!key) return null;
  const database = await openMediaCache();
  return new Promise((resolve, reject) => {
    const request = database.transaction('media', 'readonly').objectStore('media').get(key);
    request.onsuccess = () => resolve(request.result?.blob || null);
    request.onerror = () => reject(request.error || new Error('Could not read the local media cache.'));
  });
}

async function deleteCachedMedia(key) {
  if (!key || !window.indexedDB) return;
  const database = await openMediaCache();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('media', 'readwrite');
    transaction.objectStore('media').delete(key);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error('Could not remove cached media.'));
    transaction.onabort = () => reject(transaction.error || new Error('Local media cache removal was cancelled.'));
  });
}

async function restoreCachedMedia() {
  let restored = false;
  for (const post of DB.posts) {
    for (const media of post.imgs) {
      if (!media.localMediaKey) continue;
      try {
        const blob = await readCachedMedia(media.localMediaKey);
        if (!blob) continue;
        const localUrl = URL.createObjectURL(blob);
        media.localUrl = localUrl;
        if (!media.url || media.url.startsWith('blob:')) media.url = localUrl;
        restored = true;
      } catch (error) {
        console.error('Restoring an offline media item failed:', error);
      }
    }
  }
  if (restored) {
    suppressCloudSync = true;
    try { saveDB(); } finally { suppressCloudSync = false; }
    render();
  }
}

function openStaging() {
  if (!ui.staging.length) return closeOv();
  const circles = DB.circles.filter(circle => circle.members.includes(me()));
  if (!circles.length) {
    closeOv();
    return toast('Join a circle before posting.');
  }
  const context = stagingAlbumContext();
  let destinationOptions;
  if (context) {
    ui.targetCircle = context.circle.id;
    ui.targetAlbum = context.album.id;
    ui.selectedCircles = [context.circle.id];
    ui.targetAlbums[context.circle.id] = context.album.id;
    destinationOptions = `
      <div class="dest-fixed">
        <small>Posting to</small>
        <b>${context.circle.emoji ? `${esc(context.circle.emoji)} ` : ''}${esc(context.circle.name)}</b>
        <span>${esc(context.album.parent ? 'Sub-album' : 'Album')}: ${esc(context.album.name)}</span>
      </div>`;
  } else {
    let selected = Array.isArray(ui.selectedCircles)
      ? ui.selectedCircles.filter(id => circles.some(circle => circle.id === id))
      : [];
    if (!Array.isArray(ui.selectedCircles)) {
      const preferred = circles.find(circle => circle.id === ui.targetCircle) || circles[0];
      selected = [preferred.id];
    }
    ui.selectedCircles = selected;
    if (selected.length) ui.targetCircle = selected[0];
    selected.forEach(id => {
      const albums = albumsOf(id);
      if (!albums.some(album => album.id === ui.targetAlbums[id])) {
        ui.targetAlbums[id] = albums[0]?.id || '';
      }
    });

    const allSelected = selected.length === circles.length;
    destinationOptions = `
      <fieldset class="dest-group">
        <legend class="lbl">Choose circles</legend>
        <div class="dest-list">
          ${circles.map(circle => `
            <label class="dest-choice">
              <input type="checkbox" data-stg-circle="${esc(circle.id)}" ${selected.includes(circle.id) ? 'checked' : ''}>
              ${circle.emoji ? `<span class="dest-emoji">${esc(circle.emoji)}</span>` : ''}
              <span class="dest-name">${esc(circle.name)}</span>
            </label>`).join('')}
          <label class="dest-choice dest-all">
            <input type="checkbox" data-stg-all ${allSelected ? 'checked' : ''}>
            <span class="dest-name">All circles</span>
          </label>
        </div>
      </fieldset>
      ${selected.length ? `
        <div class="dest-albums">
          <div class="lbl">Choose album or sub-album</div>
          ${selected.map(id => {
            const circle = circleOf(id);
            const albums = albumsOf(id);
            const topAlbums = albums.filter(album => !album.parent);
            const subAlbums = albums.filter(album => album.parent);
            return `
              <label class="dest-album">
                <span>${circle.emoji ? `${esc(circle.emoji)} ` : ''}${esc(circle.name)}</span>
                <select class="in" data-stg-album="${esc(id)}" aria-label="Album for ${esc(circle.name)}">
                  ${albums.length ? '' : '<option value="">No albums yet — create Memories when posting</option>'}
                  ${topAlbums.length ? `<optgroup label="Albums">${topAlbums.map(album => `<option value="${esc(album.id)}" ${album.id === ui.targetAlbums[id] ? 'selected' : ''}>${esc(album.name)}</option>`).join('')}</optgroup>` : ''}
                  ${subAlbums.length ? `<optgroup label="Sub-albums">${subAlbums.map(album => `<option value="${esc(album.id)}" ${album.id === ui.targetAlbums[id] ? 'selected' : ''}>↳ ${esc(album.name)}</option>`).join('')}</optgroup>` : ''}
                </select>
              </label>`;
          }).join('')}
        </div>` : '<p class="dest-empty">Select at least one circle to continue.</p>'}`;
  }

  const thumbs = ui.staging.map((item, i) => `
    <div>
      ${mediaHTML(item)}${videoMark(item)}
      <button data-act="rm-stage" data-idx="${i}" aria-label="Remove ${isVideo(item) ? 'video' : 'photo'}">${I('close', 14)}</button>
    </div>`).join('');

  openFull(`
    ${bar(`<button class="ib" data-act="close-ov">${I('close', 22)}</button>`, `Post (${ui.staging.length})`, `<button class="btn pri sm" data-act="publish-post" ${ui.publishing ? 'disabled' : ''}>${ui.publishing ? 'Uploading…' : 'Post'}</button>`)}
    <div class="stg-body">
      <div class="stg stg-prev">
        <div class="stg-track">
          ${ui.staging.map(item => `<div class="sl">${mediaHTML(item, { loading: 'eager' })}${videoMark(item)}</div>`).join('')}
        </div>
      </div>
      <div class="stg pad">
        <div class="qbadge">${I('shield', 15)} Zero-Compression Original Upload</div>
        <div class="bq">${thumbs}</div>
        <div class="row2" style="margin-bottom:12px">
          <button class="btn sm" data-act="pick-camera">${I('camera', 16)} Snap Another</button>
          <button class="btn sm" data-act="pick-gallery">${I('plus', 16)} Add More</button>
        </div>
        ${destinationOptions}
        <label class="lbl">Caption</label>
        <textarea class="in" id="stg-cap" placeholder="Write a memory caption... tag friends with @allan"></textarea>
      </div>
    </div>
  `);
}

function openInviteSheet(cid) {
  const c = circleOf(cid);
  if (!c) return toast('That circle is no longer available.');
  const url = `${location.href.split('#')[0]}#/join/${c.code}`;
  openSheet(`
    <div class="ctr">
      <div class="inv-ic">${c.emoji ? esc(c.emoji) : I('users', 28)}</div>
      <h2>Invite to ${esc(c.name)}</h2>
      <p class="sm muted">Anyone with this link or QR code gets equal power to create albums and post photos or videos.</p>
      <div class="linkbox">
        <input readonly value="${esc(url)}" id="inv-url">
        <button class="btn pri sm" data-act="copy-link">Copy</button>
      </div>
      <div class="qrbox" id="qr-target"></div>
      <small>Scan camera to join ${esc(c.name)}</small>
    </div>
  `);
  const qrTarget = $('#qr-target');
  if (qrTarget && typeof window.qrcode === 'function') {
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      qrTarget.innerHTML = qr.createSvgTag({ scalable: true });
    } catch (error) {
      console.error('QR generation failed:', error);
      qrTarget.textContent = 'QR code unavailable. Copy the invite link instead.';
    }
  } else if (qrTarget) qrTarget.textContent = 'QR code library unavailable. Copy the invite link instead.';
}

function openCommentsSheet(pid, returnToViewer = false) {
  const p = DB.posts.find(x => x.id === pid);
  if (!p) return;
  ui.viewerReturn = returnToViewer && ui.viewer ? { ...ui.viewer } : null;
  const closeAction = ui.viewerReturn ? 'close-comments' : 'close-ov';
  const rows = p.comments.map((cm, index) => {
    const u = userOf(cm.u);
    return `
      <div class="cm" style="--comment-index:${Math.min(index, 8)}">
        ${av(cm.u, 32)}
        <div class="grow">
          <p><b>${esc(u.name)}</b> ${mention(cm.text)}</p>
          <small>${ago(cm.ts)}</small>
        </div>
      </div>`;
  }).join('');

  const content = `
    <div class="chead"><b>Comments (${p.comments.length})</b><button class="ib sm" data-act="${closeAction}">${I('close', 18)}</button></div>
    <div class="clist">${rows || '<p class="muted center" style="padding:30px 0">No comments yet. Start the conversation!</p>'}</div>
    <form class="cform" data-act="add-comment" data-pid="${pid}">
      <input class="cin" id="cm-input" name="comment" placeholder="Add a comment..." required>
      <button class="ib" type="submit">${I('send', 20)}</button>
      </form>`;
  const viewer = ui.viewerReturn && $('#overlays .viewer');
  if (viewer) {
    viewer.querySelector('.vcomment-overlay')?.remove();
    viewer.insertAdjacentHTML('beforeend', `
      <div class="vcomment-overlay">
        <button class="vcomment-bg" data-act="close-comments" aria-label="Close comments"></button>
        <div class="vcomment-sheet"><div class="grab"></div>${content}</div>
      </div>`);
    const overlay = viewer.querySelector('.vcomment-overlay');
    requestAnimationFrame(() => overlay.classList.add('is-open'));
    return;
  }
  openSheet(content, 'tall');
}

function openViewer(pid, startIdx = 0, albumSwipe = false) {
  const source = DB.posts.find(x => x.id === pid);
  if (!source) return;
  const items = albumSwipe
    ? photosOf(source.circle, [source.album]).flatMap(post => post.imgs.map((image, imageIndex) => ({ post, image, imageIndex })))
    : source.imgs.map((image, imageIndex) => ({ post: source, image, imageIndex }));
  const requestedIndex = items.findIndex(item => item.post.id === pid && item.imageIndex === Number(startIdx));
  const activeIndex = requestedIndex < 0 ? 0 : requestedIndex;
  const { post: p, imageIndex: idx } = items[activeIndex];
  const u = userOf(p.u);
  ui.viewer = { pid: p.id, idx, albumSwipe };
  ui.viewerReturn = null;
  const liked = Array.isArray(p.likes) && p.likes.includes(me());
  const expandableCaption = p.caption && String(p.caption).length > 140;
  openFull(`
    <div class="viewer"${albumSwipe ? ' data-album-swipe="true"' : ''}>
      <div class="vtop">
        <button class="ib wh" data-act="close-ov">${I('close', 22)}</button>
        ${av(p.u, 32)}
        <div class="grow"><b>${esc(u.name)}</b><small>${ago(p.ts)}</small></div>
        <button class="ib wh" data-act="download-post" data-pid="${esc(p.id)}" data-idx="${idx}" aria-label="Download media">${I('download', 20)}</button>
        <button class="ib wh" data-act="delete-media" data-pid="${esc(p.id)}" data-idx="${idx}" aria-label="Delete ${isVideo(p.imgs[idx]) ? 'video' : 'photo'}"${p.u === me() ? '' : ' hidden'}>${I('trash', 18)}</button>
      </div>
      <div class="vtrack" id="vtrack">
        ${items.map(item => `<div class="vsl" data-pid="${esc(item.post.id)}" data-idx="${item.imageIndex}">${mediaHTML(item.image, { viewer: true, loading: 'eager' })}</div>`).join('')}
      </div>
      <div class="vbot">
        <div class="veng">
          <button class="eb ${liked ? 'on' : ''}" data-act="like" data-pid="${esc(p.id)}" aria-label="${liked ? 'Unlike' : 'Like'}" aria-pressed="${liked}" style="${liked ? 'color:#E11D48' : ''}">${I('heart', 22)}</button>
          <button class="eb" data-act="open-comments" data-pid="${esc(p.id)}" aria-label="Comments">${I('comment', 22)}</button>
          <button class="eb" data-act="share-post" data-pid="${esc(p.id)}" data-idx="${idx}" aria-label="Share with apps" title="Share with apps">${I('share', 22)}</button>
        </div>
        <div class="vcaption"${p.caption ? '' : ' hidden'}>
          <div class="vc-text">${mention(p.caption || '')}</div>
          <button class="vmore" type="button" data-act="toggle-viewer-caption" aria-expanded="false"${expandableCaption ? '' : ' hidden'}>More</button>
        </div>
      </div>
      ${items.length > 1 ? `
        <button class="vnav l" data-act="viewer-prev" data-pid="${esc(pid)}" data-idx="${idx}" data-slide-index="${activeIndex}">${I('back', 22)}</button>
        <button class="vnav r" data-act="viewer-next" data-pid="${esc(pid)}" data-idx="${idx}" data-slide-index="${activeIndex}">${I('back', 22)}</button>` : ''}
    </div>`);
  const viewer = $('.viewer');
  if (viewer) animateIncomingLikes(viewer, p);
  const track = $('#vtrack');
  if (track) {
    track.scrollLeft = track.clientWidth * activeIndex;
    if (albumSwipe) {
      let scrollTimer;
      track.addEventListener('scroll', () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => syncAlbumViewerSlide(track), 100);
      }, { passive: true });
    }
  }
}

function syncAlbumViewerSlide(track) {
  if (!track.isConnected || !track.clientWidth) return;
  const slideIndex = Math.max(0, Math.min(track.children.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
  const slide = track.children[slideIndex];
  const post = DB.posts.find(item => item.id === slide?.dataset.pid);
  if (!post) return;
  const imageIndex = Number(slide.dataset.idx) || 0;
  const viewer = track.closest('.viewer');
  const user = userOf(post.u);
  ui.viewer = { pid: post.id, idx: imageIndex, albumSwipe: true };
  animateIncomingLikes(viewer, post);
  const grow = viewer.querySelector('.vtop .grow');
  if (grow) grow.innerHTML = `<b>${esc(user.name)}</b><small>${ago(post.ts)}</small>`;
  const avatar = viewer.querySelector('.vtop .av');
  if (avatar) avatar.outerHTML = av(post.u, 32);
  viewer.querySelectorAll('[data-act="download-post"],[data-act="delete-media"],[data-act="like"],[data-act="open-comments"],[data-act="share-post"]').forEach(button => { button.dataset.pid = post.id; });
  const downloadButton = viewer.querySelector('[data-act="download-post"]');
  if (downloadButton) downloadButton.dataset.idx = String(imageIndex);
  const shareButton = viewer.querySelector('[data-act="share-post"]');
  if (shareButton) shareButton.dataset.idx = String(imageIndex);
  const removeButton = viewer.querySelector('[data-act="delete-media"]');
  if (removeButton) {
    removeButton.dataset.idx = String(imageIndex);
    removeButton.hidden = post.u !== me();
    removeButton.setAttribute('aria-label', `Delete ${isVideo(post.imgs[imageIndex]) ? 'video' : 'photo'}`);
  }
  const like = viewer.querySelector('[data-act="like"]');
  const liked = Array.isArray(post.likes) && post.likes.includes(me());
  like.classList.toggle('on', liked);
  like.style.color = liked ? '#E11D48' : '';
  like.setAttribute('aria-pressed', String(liked));
  like.setAttribute('aria-label', liked ? 'Unlike' : 'Like');
  const caption = viewer.querySelector('.vcaption');
  const text = caption.querySelector('.vc-text');
  const more = caption.querySelector('.vmore');
  caption.hidden = !post.caption;
  text.innerHTML = mention(post.caption || '');
  const expandable = post.caption && String(post.caption).length > 140;
  more.hidden = !expandable;
  more.textContent = 'More';
  more.setAttribute('aria-expanded', 'false');
  viewer.querySelector('.vbot').classList.remove('expanded');
  viewer.querySelectorAll('.vnav').forEach(button => {
    button.dataset.pid = post.id;
    button.dataset.idx = String(imageIndex);
    button.dataset.slideIndex = String(slideIndex);
  });
}

function pinView() {
  return `
    <div class="pin">
      ${LOGO}
      <h2><span class="wordmark">memora</span> is locked</h2>
      <p class="muted">Enter your 4-digit PIN to continue.</p>
      <div class="pdots">${[0, 1, 2, 3].map(i => `<i class="${i < ui.pinEntry.length ? 'on' : ''}"></i>`).join('')}</div>
      <div class="pkeys">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-act="pin-digit" data-digit="${n}">${n}</button>`).join('')}
        <button class="ghost" tabindex="-1"></button>
        <button data-act="pin-digit" data-digit="0">0</button>
        <button data-act="pin-back">${I('back', 20)}</button>
      </div>
    </div>`;
}

function createCircleSheet() {
  ui.coverData = '';
  ui.coverCircleId = '';
  openSheet(`
    <h2>Create a Circle</h2>
    <p class="sm muted" style="margin-bottom:14px">A private space for your people and their memories.</p>
    <form data-act="create-circle">
      <label class="lbl" for="circle-name">Circle name</label>
      <input class="in" id="circle-name" name="name" maxlength="60" placeholder="e.g. Close Friends" required>
      <button class="btn ghost block" type="button" data-act="choose-cover">Choose cover photo</button>
      <button class="btn pri block" type="submit" style="margin-top:12px">Create Circle</button>
    </form>`);
}

function createAlbumSheet(cid, parent = '') {
  const circle = circleOf(cid);
  const parentAlbum = parent ? albumOf(parent) : null;
  if (!circle || !circle.members.includes(me())) return toast('That circle is no longer available.');
  if (parent && (!parentAlbum || parentAlbum.circle !== cid)) return toast('That parent album is no longer available.');
  openSheet(`
    <h2>${parent ? 'Create a Sub-Album' : 'Create an Album'}</h2>
    <form data-act="create-album" data-cid="${esc(cid)}" data-parent="${esc(parent)}">
      <label class="lbl" for="album-name">Album name</label>
      <input class="in" id="album-name" name="name" maxlength="60" placeholder="e.g. Weekend trip" required>
      <button class="btn pri block" type="submit">Create Album</button>
    </form>`);
}

function openSubAlbumNextStep(cid, aid) {
  const album = albumOf(aid);
  if (!album || album.circle !== cid) return;
  openSheet(`
    <h2>${esc(album.name)} is ready</h2>
    <p class="sm muted" style="margin-bottom:10px">Add photos or videos now, or continue to the new album.</p>
    <div class="row2">
      <button class="btn ghost grow" data-act="pick-camera">${I('camera', 18)} Take a Photo</button>
      <button class="btn ghost grow" data-act="pick-video">${I('play', 18)} Record Video</button>
    </div>
    <button class="btn ghost block" data-act="pick-gallery" style="margin-top:8px">${I('image', 18)} Upload Photos or Videos</button>
    <div class="row2" style="margin-top:8px">
      <button class="btn ghost" data-act="rename-album" data-aid="${esc(aid)}">${I('edit', 16)} Rename</button>
      <button class="btn pri grow" data-act="continue-subalbum" data-cid="${esc(cid)}" data-aid="${esc(aid)}">Continue to Album</button>
    </div>`);
}

function settingsSheet() {
  const current = userOf(me());
  openSheet(`
    <div class="prof">${av(me(), 52)}<div><h2>${esc(current.name)}</h2><small>@${esc(current.handle)}</small></div></div>
    <button class="btn ghost block" data-act="open-profile" style="margin-bottom:10px">Account &amp; profile details</button>
    ${cloudStatusHTML()}
    ${cloudReady() ? `<p class="sm muted" style="margin:0 0 10px">Connected as ${esc(cloudSession.user.email || 'your Supabase account')}.</p>` : (supabaseClient ? '<button class="btn ghost block" data-act="connect-cloud" style="margin-bottom:10px">Sign in to sync across devices</button>' : '')}
    <div class="row"><div class="grow"><b>Dark appearance</b><small>Use a darker interface</small></div><button class="sw ${DB.theme === 'dark' ? 'on' : ''}" data-act="toggle-theme" aria-label="Toggle theme"><i></i></button></div>
    <form data-act="save-pin">
      <label class="lbl" for="pin-new">4-Digit PIN Lock</label>
      <input class="in" id="pin-new" name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="${DB.pin ? 'PIN is set' : 'Enter a 4-digit PIN'}">
      <button class="btn pri block" type="submit">Save PIN</button>
    </form>
    <div class="row">
      <div class="grow"><b>Biometric Unlock</b><small>Unavailable in this standalone app</small></div>
      <button class="sw" disabled aria-label="Biometric unlock unavailable" title="Biometric unlock requires device authenticator setup"><i></i></button>
    </div>
    ${deferredInstallPrompt ? `<button class="btn ghost block" data-act="install-app" style="margin-top:10px">${I('download', 18)} Install Memora App</button>` : ''}
    ${DB.pin ? '<button class="btn ghost block" data-act="clear-pin" style="margin-top:8px">Remove PIN</button>' : ''}
    <button class="btn ghost block" data-act="lock-now" ${DB.pin ? '' : 'disabled'} style="margin-top:8px">Lock <span class="wordmark">memora</span></button>
    <button class="btn danger block" data-act="logout" style="margin-top:8px">Sign out</button>`);
}

async function installApp() {
  if (!deferredInstallPrompt) return;
  const prompt = deferredInstallPrompt;
  try {
    await prompt.prompt();
    const choice = await prompt.userChoice;
    toast(choice.outcome === 'accepted' ? 'Memora is installing.' : 'Installation cancelled.');
  } catch (error) {
    console.error('Memora installation prompt failed:', error);
    toast('Could not start installation. Try your browser menu.');
  } finally {
    deferredInstallPrompt = null;
    if ($('#overlays [data-act="logout"]')) settingsSheet();
  }
}

function registerServiceWorker() {
  if (!location.protocol.startsWith('http') || !('serviceWorker' in navigator)) return;
  try {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(error => {
      console.error('Memora service worker registration failed:', error);
    });
  } catch (error) {
    console.error('Memora service worker registration failed:', error);
  }
}

function openStory(cid, aid, slideIndex = 0) {
  const c = circleOf(cid);
  if (!c) return;
  const item = highlights(c).find(highlight => highlight.albumId === aid);
  if (!item) return toast('This album has no recap available right now.');
  const idx = Math.max(0, Math.min(Number(slideIndex) || 0, item.slides.length - 1));
  const slide = item.slides[idx];
  clearTimeout(storyTimer);
  storyTimer = null;
  openFull(`
    <div class="story-v">
      ${mediaHTML(slide.media, { viewer: true, loading: 'eager' })}
      <div class="sbars">${item.slides.map((_, i) => `<span class="sb ${i < idx ? 'done' : ''} ${i === idx ? 'cur' : ''}"><i></i></span>`).join('')}</div>
      <div class="stop">${av(me(), 32)}<div><b>${esc(item.title)}</b><small>${esc(c.name)} • ${idx + 1} of ${item.slides.length}</small></div><div class="grow"></div><button class="ib wh" data-act="close-ov">${I('close', 22)}</button></div>
      <div class="sbot"><span class="badge">${esc(item.tag)}</span><button class="btn" data-act="story-open-album" data-cid="${cid}" data-aid="${aid}" data-idx="${idx}">Open memory</button></div>
      ${idx > 0 ? `<button class="vnav l" data-act="story-prev" data-cid="${cid}" data-aid="${aid}" data-idx="${idx}">${I('back', 22)}</button>` : ''}
      ${idx < item.slides.length - 1 ? `<button class="vnav r" data-act="story-next" data-cid="${cid}" data-aid="${aid}" data-idx="${idx}">${I('back', 22)}</button>` : ''}
    </div>`, 'sv');
  storyTimer = setTimeout(() => {
    if (idx < item.slides.length - 1) openStory(cid, aid, idx + 1);
    else closeOv();
  }, STORY_DURATION);
}

function render() {
  const target = $('#view');
  if (!target) return;
  try {
    applyTheme();
    const route = location.hash.replace(/^#\/?/, '').split('/');
    if (route[0] === 'join' && route[1]) ui.pendingJoinCode = decodeURIComponent(route[1]);
    let markup;
    if (!me()) {
      markup = authView();
    } else if (ui.locked && DB.pin) {
      markup = pinView();
    } else if (route[0] === 'join' && route[1]) {
      const code = decodeURIComponent(route[1]);
      const circle = DB.circles.find(c => c.code === code);
      if (cloudReady()) {
        if (ui.joiningCode !== code) {
          ui.joiningCode = code;
          joinCloudCircle(code).finally(() => { ui.joiningCode = ''; });
        }
        markup = homeView();
      } else if (circle && circle.cloudId && supabaseClient) {
        markup = homeView();
        toast('Sign in with the circle invite link to join this shared space.');
      } else if (circle) {
        if (!circle.members.includes(me())) {
          circle.members.push(me());
          saveDB();
        }
        ui.pendingJoinCode = '';
        location.hash = `#/circle/${circle.id}`;
        return;
      } else {
        markup = homeView();
        toast('Sign in with Supabase to join this shared circle.');
      }
    } else if (route[0] === 'circle' && route[1] && route[2] === 'album' && route[3]) {
      markup = albumView(route[1], route[3]);
    } else if (route[0] === 'circle' && route[1]) {
      markup = circleView(route[1]);
    } else {
      markup = homeView();
    }
    target.innerHTML = markup;
  } catch (error) {
    console.error('Memora render failed:', error);
    target.innerHTML = `<div class="empty"><h3><span class="wordmark">memora</span> could not load this view</h3><p class="sm">Your saved data is safe. Refresh the page or return home to continue.</p><button class="btn pri" data-act="go-home" style="margin-top:14px">Go to Home</button></div>`;
  }
}

function getFormValue(form, name) {
  const field = form.elements.namedItem(name);
  return field ? String(field.value || '').trim() : '';
}

function parseAccountIdentifier(value) {
  const raw = String(value || '').trim();
  if (raw.includes('@')) {
    const email = raw.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { type: 'email', value: email } : null;
  }
  const phone = raw.replace(/[\s().-]/g, '');
  return /^\+?\d{7,15}$/.test(phone) ? { type: 'phone', value: phone } : null;
}

function handleFor(name, identifier) {
  const base = identifier.includes('@') ? identifier.split('@')[0] : name;
  return base.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24) || 'member';
}

function profileSheet() {
  const current = userOf(me());
  const identifier = current.email || current.phone || '';
  openSheet(`
    <div class="prof">${av(me(), 52)}<div><h2>Account details</h2><small>Edit your profile and sign-in details</small></div></div>
    <div class="row2 profile-photo-actions">
      <button class="btn ghost grow" data-act="take-profile-photo">${I('camera', 18)} Take photo</button>
      <button class="btn ghost grow" data-act="choose-profile-photo">${I('image', 18)} Upload photo</button>
    </div>
    ${current.photo ? '<button class="btn ghost block" data-act="remove-profile-photo">Remove profile photo</button>' : ''}
    <form class="profile-form" data-act="save-profile">
      <label class="lbl" for="profile-name">Username / display name</label>
      <input class="in" id="profile-name" name="name" autocomplete="name" maxlength="60" value="${esc(current.name)}" required>
      <label class="lbl" for="profile-identifier">Email or phone <span class="muted">(optional)</span></label>
        <input class="in" id="profile-identifier" name="identifier" autocomplete="username" value="${esc(identifier)}" ${cloudReady() ? 'readonly aria-readonly="true"' : ''}>
      <p class="sm muted profile-note">${cloudReady() ? 'Your name and profile photo sync to your Supabase account. Email sign-in is managed securely by Supabase.' : 'These profile details are stored on this device until you connect a Supabase account.'}</p>
      <button class="btn pri block" type="submit">Save profile</button>
    </form>`);
}

function login(name, identifierValue) {
  const cleanName = name.trim().replace(/\s+/g, ' ');
  const rawIdentifier = String(identifierValue || '').trim();
  const identifier = rawIdentifier ? parseAccountIdentifier(rawIdentifier) : null;
  if (!cleanName) {
    toast('Enter your name to create a profile.');
    return;
  }
  if (rawIdentifier && !identifier) {
    toast('Enter a valid email address or phone number.');
    return;
  }
  let account = Object.values(DB.users).find(user => {
    if (!identifier) return String(user.name || '').toLowerCase() === cleanName.toLowerCase();
    const stored = identifier.type === 'email' ? user.email : user.phone;
    return identifier.type === 'email'
      ? String(stored || '').toLowerCase() === identifier.value
      : String(stored || '').replace(/[\s().-]/g, '') === identifier.value;
  });
  if (account) {
    DB.user = account.id;
  } else {
    const id = 'u' + uid();
    account = {
      id,
      name: cleanName,
      handle: handleFor(cleanName, identifier ? identifier.value : cleanName),
      color: '#3F3F46',
      email: identifier && identifier.type === 'email' ? identifier.value : '',
      phone: identifier && identifier.type === 'phone' ? identifier.value : '',
      photo: ui.pendingProfilePhoto
    };
    DB.users[id] = account;
    DB.user = id;
  }
  if (ui.pendingProfilePhoto) account.photo = ui.pendingProfilePhoto;
  ui.pendingProfilePhoto = '';
  try { window.sessionStorage.removeItem('memora-pending-profile-photo'); } catch (error) { console.warn('Pending profile photo could not be cleared:', error); }
  saveDB();
  location.hash = ui.pendingJoinCode ? `#/join/${ui.pendingJoinCode}` : '#/';
  ui.pendingJoinCode = '';
  render();
}

function openPicker(id) {
  const input = $('#' + id);
  if (!input) {
    toast('Photo picker is unavailable in this browser.');
    return;
  }
  input.value = '';
  input.click();
}

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error('Unable to read selected image.'));
    reader.readAsDataURL(file);
  });
}

function cleanupProfileCropper() {
  if (ui.cropper?.objectUrl && window.URL && URL.revokeObjectURL) URL.revokeObjectURL(ui.cropper.objectUrl);
  ui.cropper = null;
}

async function resizedImage(file, maxDimension, label) {
  const source = await readAsDataURL(file);
  const image = new Image();
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error(`Could not load the selected ${label}.`));
    image.src = source;
  });
  const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error(`${label[0].toUpperCase()}${label.slice(1)} processing is unavailable.`);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82);
}

const resizedCircleCover = file => resizedImage(file, 1600, 'circle cover');

function drawProfileCrop() {
  const cropper = ui.cropper;
  const canvas = $('#crop-canvas');
  if (!cropper || !canvas) return;
  const context = canvas.getContext('2d');
  if (!context) {
    toast('Photo cropping is unavailable in this browser.');
    return;
  }

  const width = canvas.width;
  const height = canvas.height;
  const image = cropper.image;
  const fit = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  cropper.scale = fit * cropper.zoom;
  const drawnWidth = image.naturalWidth * cropper.scale;
  const drawnHeight = image.naturalHeight * cropper.scale;
  const maxX = Math.max(0, (drawnWidth - width) / 2);
  const maxY = Math.max(0, (drawnHeight - height) / 2);
  cropper.offsetX = Math.max(-maxX, Math.min(maxX, cropper.offsetX));
  cropper.offsetY = Math.max(-maxY, Math.min(maxY, cropper.offsetY));
  const x = (width - drawnWidth) / 2 + cropper.offsetX;
  const y = (height - drawnHeight) / 2 + cropper.offsetY;

  context.clearRect(0, 0, width, height);
  context.fillStyle = '#09090B';
  context.fillRect(0, 0, width, height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, x, y, drawnWidth, drawnHeight);
  const zoomValue = $('#crop-zoom-value');
  if (zoomValue) zoomValue.textContent = `${cropper.zoom.toFixed(1)}x`;
}

function openProfileCropper(file) {
  const loadCropper = async () => {
    let source = '';
    let objectUrl = '';
    if (window.URL && URL.createObjectURL) {
      try {
        objectUrl = URL.createObjectURL(file);
        source = objectUrl;
      } catch {
        source = '';
      }
    }
    if (!source) source = await readAsDataURL(file);

    const image = new Image();
    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error('Could not load the selected profile photo.'));
        image.src = source;
      });
    } catch (error) {
      if (objectUrl && URL.revokeObjectURL) URL.revokeObjectURL(objectUrl);
      throw error;
    }

    ui.cropper = { image, objectUrl, zoom: 1, offsetX: 0, offsetY: 0, scale: 1, drag: null, returnToProfile: !!me() };
    openFull(`
      <div class="crop-screen">
        <header class="crop-head">
          <button class="btn ghost" data-act="cancel-profile-crop">Cancel</button>
          <h2>Crop Profile Photo</h2>
          <button class="btn pri sm" data-act="save-profile-crop">Save Photo</button>
        </header>
        <p class="sm muted crop-help">Drag to position your photo inside the circle.</p>
        <div class="crop-workspace">
          <div class="crop-frame">
            <canvas id="crop-canvas" width="640" height="640" aria-label="Profile photo crop preview"></canvas>
            <div class="crop-square" aria-hidden="true"></div>
            <div class="crop-circle" aria-hidden="true"></div>
          </div>
          <div class="crop-controls">
            <div class="crop-zoom-label"><label for="crop-zoom">Zoom</label><output id="crop-zoom-value">1.0x</output></div>
            <input id="crop-zoom" type="range" min="1" max="3" step="0.01" value="1">
            <button class="btn ghost crop-reset" data-act="reset-profile-crop">Reset</button>
          </div>
        </div>
      </div>`, 'crop');

    const canvas = $('#crop-canvas');
    if (!canvas) throw new Error('Photo crop preview is unavailable.');
    canvas.addEventListener('pointerdown', event => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      ui.cropper.drag = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        offsetX: ui.cropper.offsetX,
        offsetY: ui.cropper.offsetY,
        scaleX: canvas.width / rect.width,
        scaleY: canvas.height / rect.height
      };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      const drag = ui.cropper?.drag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      event.preventDefault();
      ui.cropper.offsetX = drag.offsetX + (event.clientX - drag.x) * drag.scaleX;
      ui.cropper.offsetY = drag.offsetY + (event.clientY - drag.y) * drag.scaleY;
      drawProfileCrop();
    });
    const stopDrag = event => {
      if (ui.cropper?.drag?.pointerId === event.pointerId) ui.cropper.drag = null;
    };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);
    drawProfileCrop();
  };

  loadCropper().catch(error => {
    console.error('Profile photo cropper failed:', error);
    toast('Could not open the profile photo cropper.');
  });
}

function resetProfileCrop() {
  if (!ui.cropper) return;
  ui.cropper.zoom = 1;
  ui.cropper.offsetX = 0;
  ui.cropper.offsetY = 0;
  const slider = $('#crop-zoom');
  if (slider) slider.value = '1';
  drawProfileCrop();
}

function cancelProfileCrop() {
  const returnToProfile = !!ui.cropper?.returnToProfile;
  closeOv();
  if (returnToProfile) profileSheet();
}

function saveProfileCrop() {
  const cropper = ui.cropper;
  const canvas = $('#crop-canvas');
  if (!cropper || !canvas || !cropper.scale) return toast('The crop preview is unavailable. Try selecting the photo again.');
  try {
    const image = cropper.image;
    const frameSize = canvas.width;
    const drawnWidth = image.naturalWidth * cropper.scale;
    const drawnHeight = image.naturalHeight * cropper.scale;
    const x = (frameSize - drawnWidth) / 2 + cropper.offsetX;
    const y = (frameSize - drawnHeight) / 2 + cropper.offsetY;
    const sourceSize = frameSize / cropper.scale;
    const sourceX = Math.max(0, Math.min(image.naturalWidth - sourceSize, -x / cropper.scale));
    const sourceY = Math.max(0, Math.min(image.naturalHeight - sourceSize, -y / cropper.scale));
    const outputSize = Math.max(1, Math.min(1024, Math.round(sourceSize)));
    const output = document.createElement('canvas');
    output.width = outputSize;
    output.height = outputSize;
    const context = output.getContext('2d');
    if (!context) throw new Error('Photo export is unavailable in this browser.');
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, sourceX, sourceY, sourceSize, sourceSize, 0, 0, outputSize, outputSize);
    const photo = output.toDataURL('image/jpeg', 0.92);

    if (me()) {
      const account = DB.users[me()];
      if (!account) return toast('Your profile is unavailable. Sign in again and retry.');
      const previousPhoto = account.photo;
      const previousPhotoUrl = account.photoUrl;
      const previousLocalPhoto = account.localPhoto;
      account.photo = photo;
      account.localPhoto = photo;
      delete account.photoUrl;
      if (!saveDB()) {
        if (previousPhoto) account.photo = previousPhoto;
        else delete account.photo;
        if (previousPhotoUrl) account.photoUrl = previousPhotoUrl;
        if (previousLocalPhoto) account.localPhoto = previousLocalPhoto;
        else delete account.localPhoto;
        return;
      }
      closeOv();
      render();
      profileSheet();
    } else {
      ui.pendingProfilePhoto = photo;
      try { window.sessionStorage.setItem('memora-pending-profile-photo', photo); } catch (error) { console.warn('Pending profile photo could not be saved:', error); }
      closeOv();
      render();
    }
    toast('Profile photo updated.');
  } catch (error) {
    console.error('Profile photo crop export failed:', error);
    toast('Could not save the cropped photo.');
  }
}

async function stageFiles(fileList) {
  const files = [...fileList].filter(file => file && (!file.type || file.type.startsWith('image/') || file.type.startsWith('video/')));
  if (!files.length) {
    if (fileList.length) toast('Please select photo or video files.');
    return;
  }
  if (files.length < fileList.length) toast('Unsupported files were skipped. Choose photos or videos.');
  try {
    for (const file of files) {
      let localMediaKey = '';
      try {
        localMediaKey = await cacheLocalMedia(file);
      } catch (error) {
        console.warn('Persistent offline media cache unavailable:', error);
        if (!cloudReady() && file.size > 700000) {
          toast('This large file needs cloud sign-in or browser offline storage before it can be staged.');
          continue;
        }
      }
      const url = window.URL && URL.createObjectURL
        ? URL.createObjectURL(file)
        : await readAsDataURL(file);
      ui.staging.push({
        file,
        localMediaKey,
        url,
        type: file.type && file.type.startsWith('video/') ? 'video' : 'image',
        mime: file.type || 'image/jpeg',
        size: file.size || 0
      });
    }
    closeOv();
    openStaging();
  } catch (error) {
    console.error('Media staging failed:', error);
    toast('Could not read one of the selected files.');
  }
}

function revokeStage(item) {
  if (item && item.url && item.url.startsWith('blob:') && window.URL && URL.revokeObjectURL) URL.revokeObjectURL(item.url);
}

async function publishPost() {
  if (ui.publishing) return;
  if (!ui.staging.length) return toast('Add at least one photo or video first.');
  const context = stagingAlbumContext();
  const circleIds = context ? [context.circle.id] : [...new Set(ui.selectedCircles)];
  const circles = circleIds.map(circleOf);
  if (!circles.length || circles.some(circle => !circle || !circle.members.includes(me()))) {
    return toast('Choose at least one circle you belong to.');
  }

  ui.publishing = true;
  const publishButton = $('#overlays [data-act="publish-post"]');
  if (publishButton) {
    publishButton.disabled = true;
    publishButton.textContent = cloudReady() ? 'Uploading…' : 'Posting…';
  }
  try {
    const imgs = await Promise.all(ui.staging.map(async item => ({
      url: item.file && item.localMediaKey && window.URL?.createObjectURL
        ? URL.createObjectURL(item.file)
        : item.file && cloudReady() && window.URL?.createObjectURL ? URL.createObjectURL(item.file)
          : item.file && cloudReady() ? item.url
          : item.file ? await readAsDataURL(item.file) : item.url,
      localMediaKey: item.localMediaKey || '',
      ...(item.file && !item.localMediaKey && cloudReady() ? { pendingFile: item.file } : {}),
      type: item.type || 'image',
      mime: item.mime || item.file?.type || 'image/jpeg',
      size: item.size || 0
    })));
    const createdAlbums = [];
    const posts = circles.map(circle => {
      let albumId = context
        ? context.album.id
        : ui.targetAlbums[circle.id] || albumsOf(circle.id)[0]?.id;
      if (!albumOf(albumId) || albumOf(albumId).circle !== circle.id) {
        albumId = albumsOf(circle.id)[0]?.id || '';
      }
      if (!albumId) {
        albumId = uid();
        const album = { id: albumId, circle: circle.id, parent: null, name: 'Memories', created: Date.now() };
        DB.albums.push(album);
        createdAlbums.push(album);
      }
      return {
        id: uid(), circle: circle.id, album: albumId, u: me(), ts: Date.now(),
        caption: $('#stg-cap')?.value.trim() || '', imgs: imgs.map(image => ({ ...image })),
        likes: [], reacts: {}, comments: []
      };
    });
    DB.posts.unshift(...posts);
    const cloudSynced = cloudReady() ? await syncCloudNow() : false;
    if (!cloudSynced && !saveDB()) {
      const postIds = new Set(posts.map(post => post.id));
      const albumIds = new Set(createdAlbums.map(album => album.id));
      DB.posts = DB.posts.filter(post => !postIds.has(post.id));
      DB.albums = DB.albums.filter(album => !albumIds.has(album.id));
      return;
    }
    ui.staging.forEach(revokeStage);
    ui.staging = [];
    closeOv();
    ui.tab = 'feed';
    ui.targetCircle = circles[0].id;
    location.hash = `#/circle/${circles[0].id}`;
    render();
    toast(cloudSynced
      ? (posts.length > 1 ? `Posted and synced to ${posts.length} circles.` : 'Post published and synced.')
      : (posts.length > 1 ? `Posted locally to ${posts.length} circles. Cloud sync will retry when available.` : 'Post saved locally. Cloud sync will retry when available.'));
  } catch (error) {
    console.error('Publishing media failed:', error);
    toast(`Could not prepare your media. ${cloudErrorMessage(error)}`);
  } finally {
    ui.publishing = false;
  }
}

function saveImage(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function downloadAlbum(aid) {
  if (typeof window.JSZip !== 'function') {
    toast('ZIP download is unavailable while the archive library is offline.');
    return;
  }
  const album = albumOf(aid);
  if (!album) return toast('Album not found.');
  const zip = new window.JSZip();
  const posts = photosOf(album.circle, descIds(aid));
  try {
    let count = 0;
    for (const post of posts) {
      for (const [index, image] of post.imgs.entries()) {
        const response = await fetch(image.url);
        if (!response.ok) throw new Error(`Media download failed (${response.status}).`);
        zip.file(`${slug(album.name)}/${post.id}-${index + 1}.${mediaExtension(image)}`, await response.blob());
        count += 1;
      }
    }
    if (!count) return toast('This album has no media to download.');
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    saveImage(url, `${slug(album.name)}.zip`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error('Album ZIP download failed:', error);
    toast('Could not build the ZIP. Some media files may be unavailable.');
  }
}

function closePop() {
  $$('.pop, .popbg').forEach(el => el.remove());
}

function openPostMenu(pid) {
  const post = DB.posts.find(p => p.id === pid);
  if (!post) return;
  const canDelete = post.u === me();
  const mediaActions = canDelete ? post.imgs.map((media, index) => `
    <button class="btn ghost block" data-act="delete-media" data-pid="${esc(pid)}" data-idx="${index}">Delete ${isVideo(media) ? 'video' : 'photo'} ${index + 1}</button>`).join('') : '';
  openSheet(`
    <h2>Post options</h2>
    <button class="btn ghost block" data-act="open-profile">Account &amp; profile details</button>
    ${mediaActions}
    ${canDelete ? `<button class="btn danger block" data-act="delete-post" data-pid="${esc(pid)}">Delete this post</button>` : '<p class="sm muted" style="margin-top:10px">Only the person who posted this can delete it.</p>'}`);
}

async function deletePostMedia(pid, index) {
  const post = DB.posts.find(item => item.id === pid);
  if (!post || !Number.isInteger(index) || index < 0 || index >= post.imgs.length) return;
  if (post.u !== me()) return toast('You can only delete media from your own posts.');
  const media = post.imgs[index];
  const label = isVideo(media) ? 'video' : 'photo';
  if (!window.confirm(`Delete ${label} ${index + 1} from this post?`)) return;
  const removePost = post.imgs.length === 1;
  if (cloudReady()) {
    if (removePost) await deleteCloudPost(post);
    else await deleteCloudMedia(media);
  } else if (removePost) {
    queueCloudDelete('post', post.cloudId, post.imgs.map(item => item.cloudPath));
  } else {
    queueCloudDelete('media', media.cloudId, [media.cloudPath]);
  }
  const postIndex = DB.posts.indexOf(post);
  post.imgs.splice(index, 1);
  if (post.imgs.length) post.cloudSynced = false;
  if (removePost) DB.posts.splice(postIndex, 1);
  if (!saveDB()) {
    if (removePost) DB.posts.splice(postIndex, 0, post);
    else post.imgs.splice(index, 0, media);
    return;
  }
  deleteCachedMedia(media.localMediaKey).catch(error => console.error('Removing deleted media from offline cache failed:', error));
  closeOv();
  render();
  toast(removePost ? 'Post deleted because it had no media left.' : `${label[0].toUpperCase()}${label.slice(1)} deleted.`);
}

function openCircleMenu(cid) {
  const circle = circleOf(cid);
  if (!circle || !circle.members.includes(me())) return;
  openSheet(`
    <h2>${esc(circle.name)}</h2>
    <button class="btn ghost block" data-act="open-profile">Account &amp; profile details</button>
    <button class="btn ghost block" data-act="open-invite" data-cid="${esc(cid)}">Invite members</button>
    <button class="btn ghost block" data-act="change-circle-cover" data-cid="${esc(cid)}" style="margin-top:8px">Change background image</button>
    <button class="btn ghost block" data-act="rename-circle" data-cid="${esc(cid)}" style="margin-top:8px">Rename circle</button>
    ${!circle.ownerId || circle.ownerId === me() ? `<button class="btn danger block" data-act="delete-circle" data-cid="${esc(cid)}" style="margin-top:8px">Delete circle</button>` : '<p class="sm muted" style="margin-top:10px">Only the circle creator can delete this circle.</p>'}`);
}

function openAlbumMenu(aid) {
  const album = albumOf(aid);
  if (!album) return;
  openSheet(`
    <h2>${esc(album.name)}</h2>
    <button class="btn ghost block" data-act="open-profile">Account &amp; profile details</button>
    <button class="btn ghost block" data-act="rename-album" data-aid="${esc(aid)}">Rename album</button>
    <button class="btn danger block" data-act="delete-album" data-aid="${esc(aid)}" style="margin-top:8px">Delete album</button>`);
}

function renameSheet(kind, id, label) {
  const item = kind === 'circle' ? circleOf(id) : albumOf(id);
  if (!item) return;
  openSheet(`
    <h2>Rename ${label}</h2>
    <form data-act="rename-item" data-kind="${kind}" data-id="${esc(id)}">
      <input class="in" name="name" maxlength="60" value="${esc(kind === 'circle' ? [item.emoji, item.name].filter(Boolean).join(' ') : item.name)}" required>
      <button class="btn pri block" type="submit">Save name</button>
    </form>`);
}

function toggleLike(pid) {
  const post = DB.posts.find(p => p.id === pid);
  if (!post) return false;
  post.likes = Array.isArray(post.likes) ? post.likes : [];
  post.likes = post.likes.includes(me()) ? post.likes.filter(id => id !== me()) : [...post.likes, me()];
  saveDB();
  const liked = post.likes.includes(me());
  $$('[data-act="like"]').filter(button => button.dataset.pid === pid).forEach(button => {
    button.classList.toggle('on', liked);
    button.style.color = liked ? '#E11D48' : '';
    button.setAttribute('aria-pressed', String(liked));
    button.setAttribute('aria-label', liked ? 'Unlike' : 'Like');
  });
  return liked;
}

function animateIncomingLikes(viewer, post) {
  if (post.u !== me() || viewer.dataset.incomingLikePost === post.id) return;
  viewer.dataset.incomingLikePost = post.id;
  const others = [...new Set((post.likes || []).filter(userId => userId && userId !== post.u))];
  others.slice(0, 5).forEach((_, index) => {
    setTimeout(() => {
      if (!viewer.isConnected || viewer.dataset.incomingLikePost !== post.id) return;
      const heart = document.createElement('span');
      heart.className = 'incoming-like-heart';
      heart.style.setProperty('--heart-offset', `${index * 12}px`);
      heart.innerHTML = I('heart', index % 2 ? 30 : 38);
      viewer.appendChild(heart);
      heart.addEventListener('animationend', () => heart.remove(), { once: true });
      setTimeout(() => heart.remove(), 1800);
    }, index * 260);
  });
}

function shareableMediaFile(media, post) {
  if (typeof File !== 'function' || !media?.url?.startsWith('data:')) return null;
  const comma = media.url.indexOf(',');
  if (comma < 0) throw new Error('The selected media data is malformed.');
  const metadata = media.url.slice(5, comma);
  const payload = media.url.slice(comma + 1);
  const mime = media.mime || metadata.split(';')[0] || 'application/octet-stream';
  let bytes;
  if (/;base64/i.test(metadata)) {
    const binary = atob(payload);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  } else {
    bytes = new TextEncoder().encode(decodeURIComponent(payload));
  }
  return new File([bytes], `${post.id}.${mediaExtension(media)}`, { type: mime });
}

function openShareOptions(post, url) {
  const text = 'Sharing a memory from memora';
  const message = `${text} ${url}`;
  if ($('#overlays .viewer') && ui.viewer) ui.viewerReturn = { ...ui.viewer };
  openSheet(`
    <h2>Share this memory</h2>
    <p class="sm muted" style="margin-bottom:14px">Choose an app to share the memory link.</p>
    <a class="opt" href="https://wa.me/?text=${encodeURIComponent(message)}" target="_blank" rel="noopener noreferrer" data-act="close-ov">
      <div class="oi">WA</div><div class="grow"><b>WhatsApp</b><small>Send this memory link</small></div>
    </a>
    <a class="opt" href="https://t.me/share/url?url=${encodeURIComponent(url)}&amp;text=${encodeURIComponent(text)}" target="_blank" rel="noopener noreferrer" data-act="close-ov">
      <div class="oi">TG</div><div class="grow"><b>Telegram</b><small>Send this memory link</small></div>
    </a>
    <a class="opt" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer" data-act="close-ov">
      <div class="oi">f</div><div class="grow"><b>Facebook</b><small>Share this memory link</small></div>
    </a>
    <a class="opt" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&amp;url=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer" data-act="close-ov">
      <div class="oi">X</div><div class="grow"><b>X</b><small>Share this memory link</small></div>
    </a>
    <a class="opt" href="https://www.reddit.com/submit?url=${encodeURIComponent(url)}&amp;title=${encodeURIComponent(text)}" target="_blank" rel="noopener noreferrer" data-act="close-ov">
      <div class="oi">r/</div><div class="grow"><b>Reddit</b><small>Share this memory link</small></div>
    </a>
    <a class="opt" href="mailto:?subject=${encodeURIComponent('A memory on memora')}&amp;body=${encodeURIComponent(message)}" data-act="close-ov">
      <div class="oi">@</div><div class="grow"><b>Email</b><small>Send this memory link</small></div>
    </a>
    <button class="opt" data-act="copy-post-link" data-pid="${esc(post.id)}">
      <div class="oi">${I('link', 22)}</div><div class="grow"><b>Copy link</b><small>Paste it into another app</small></div>
    </button>
    <p class="sm muted">Instagram, Snapchat, Bluetooth and other installed apps are available through your device's share sheet when supported.</p>`);
}

function copyPostLink(pid) {
  const post = DB.posts.find(item => item.id === pid);
  if (!post) return;
  const url = `${location.href.split('#')[0]}#/circle/${post.circle}/album/${post.album}`;
  const fallback = () => window.prompt('Copy this memory link:', url);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url)
      .then(() => toast('Memory link copied.'))
      .catch(error => {
        console.error('Copy memory link failed:', error);
        fallback();
      });
  } else fallback();
}

async function sharePost(pid, requestedIndex = 0) {
  const post = DB.posts.find(p => p.id === pid);
  if (!post) return;
  const mediaIndex = Number.isInteger(Number(requestedIndex)) && Number(requestedIndex) >= 0
    ? Number(requestedIndex)
    : 0;
  const media = post.imgs[mediaIndex] || post.imgs[0];
  const url = `${location.href.split('#')[0]}#/circle/${post.circle}/album/${post.album}`;
  const shareData = { title: 'A memory on memora', text: 'Sharing a memory from memora', url };
  try {
    if (navigator.share) {
      if (media && typeof navigator.canShare === 'function') {
        try {
          const file = shareableMediaFile(media, post);
          if (file && navigator.canShare({ files: [file] })) shareData.files = [file];
        } catch (error) {
          console.warn('The media file could not be attached; sharing its link instead.', error);
        }
      }
      await navigator.share(shareData);
    } else openShareOptions(post, url);
  } catch (error) {
    if (error && error.name === 'AbortError') return;
    console.error('Sharing failed:', error);
    toast('Could not share this memory.');
  }
}

function copyInviteLink() {
  const input = $('#inv-url');
  if (!input) return;
  const copyFallback = () => {
    input.focus();
    input.select();
    try {
      if (document.execCommand('copy')) toast('Invite link copied.');
      else toast('Select and copy the invite link.');
    } catch (error) {
      console.error('Copy invite link failed:', error);
      toast('Select and copy the invite link.');
    }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(input.value).then(() => toast('Invite link copied.')).catch(copyFallback);
  } else copyFallback();
}

async function handleClick(event) {
  const control = event.target.closest('[data-act]');
  if (!control) return;
  const { act, pid, cid, aid, idx, digit } = control.dataset;
  try {
    switch (act) {
      case 'go-home':
        location.hash = '#/'; render(); break;
      case 'toggle-theme':
        DB.theme = DB.theme === 'dark' ? 'light' : 'dark'; saveDB(); applyTheme();
        if ($('#overlays').innerHTML) settingsSheet(); else render();
        break;
      case 'open-settings': settingsSheet(); break;
      case 'install-app': installApp(); break;
      case 'open-profile': profileSheet(); break;
      case 'connect-cloud': openCloudSignInSheet(); break;
      case 'continue-offline': {
        const form = control.closest('.auth-card')?.querySelector('form[data-act="login-form"]');
        if (form) login(getFormValue(form, 'name'), getFormValue(form, 'identifier'));
        break;
      }
      case 'choose-profile-photo': openPicker('fi-avatar'); break;
      case 'take-profile-photo': openPicker('fi-avatar-camera'); break;
      case 'reset-profile-crop': resetProfileCrop(); break;
      case 'cancel-profile-crop': cancelProfileCrop(); break;
      case 'save-profile-crop': saveProfileCrop(); break;
      case 'remove-profile-photo': {
        const account = userOf(me());
        delete account.photo;
        delete account.photoUrl;
        delete account.localPhoto;
        saveDB(); render(); profileSheet(); break;
      }
      case 'logout':
        if (cloudReady()) {
          cloudSession = null;
          if (cloudChannel) supabaseClient.removeChannel(cloudChannel).catch(error => console.error('Realtime disconnect failed:', error));
          cloudChannel = null;
          cloudActiveUserId = '';
          supabaseClient.auth.signOut().catch(error => {
            console.error('Supabase sign-out failed:', error);
            toast(`Could not sign out of Supabase. ${cloudErrorMessage(error)}`);
          });
        }
        DB.user = null; saveDB(); closeOv(); location.hash = '#/'; render(); break;
      case 'open-create-circle': createCircleSheet(); break;
      case 'choose-cover': openPicker('fi-cover'); break;
      case 'change-circle-cover': {
        const circle = circleOf(cid);
        if (!circle || !circle.members.includes(me())) {
          toast('That circle is no longer available.');
          break;
        }
        ui.coverCircleId = cid;
        closeOv();
        openPicker('fi-cover');
        break;
      }
      case 'open-create-album': createAlbumSheet(cid || ui.targetCircle, control.dataset.parent || ''); break;
      case 'continue-subalbum':
        closeOv(); ui.targetCircle = cid; ui.targetAlbum = aid; location.hash = `#/circle/${cid}/album/${aid}`; render(); break;
      case 'open-invite': closeOv(); openInviteSheet(cid || ui.targetCircle); break;
      case 'copy-link': copyInviteLink(); break;
      case 'circle-menu': openCircleMenu(cid); break;
      case 'album-menu': openAlbumMenu(aid); break;
      case 'post-menu': openPostMenu(pid); break;
      case 'rename-circle': renameSheet('circle', cid, 'circle'); break;
      case 'rename-album': renameSheet('album', aid, 'album'); break;
      case 'delete-circle': {
        const circle = circleOf(cid);
        if (circle && window.confirm(`Delete "${circle.name}" and its albums and posts?`)) {
          if (cloudReady()) await deleteCloudCircle(circle);
          else {
            const albumIds = new Set(DB.albums.filter(a => a.circle === cid).map(a => a.cloudId).filter(Boolean));
            const paths = DB.posts.filter(post => albumIds.has(albumOf(post.album)?.cloudId))
              .flatMap(post => post.imgs.map(image => image.cloudPath).filter(Boolean));
            if (circle.ownerId && circle.cloudId) paths.push(`${circle.ownerId}/circles/${circle.cloudId}/cover.jpg`);
            queueCloudDelete('circle', circle.cloudId, paths);
          }
          DB.circles = DB.circles.filter(c => c.id !== cid);
          const ids = DB.albums.filter(a => a.circle === cid).map(a => a.id);
          DB.albums = DB.albums.filter(a => a.circle !== cid);
          DB.posts = DB.posts.filter(p => p.circle !== cid && !ids.includes(p.album));
          saveDB(); closeOv(); location.hash = '#/'; render();
        }
        break;
      }
      case 'delete-album': {
        const album = albumOf(aid);
        if (album && window.confirm(`Delete "${album.name}" and its sub-albums?`)) {
          const ids = descIds(aid);
          const descendants = DB.albums.filter(item => ids.includes(item.id));
          if (cloudReady()) await deleteCloudAlbum(album, descendants);
          else {
            const cloudAlbumIds = new Set(descendants.map(item => item.cloudId).filter(Boolean));
            const paths = DB.posts.filter(post => cloudAlbumIds.has(albumOf(post.album)?.cloudId))
              .flatMap(post => post.imgs.map(image => image.cloudPath).filter(Boolean));
            queueCloudDelete('album', album.cloudId, paths);
          }
          DB.albums = DB.albums.filter(a => !ids.includes(a.id));
          DB.posts = DB.posts.filter(p => !ids.includes(p.album));
          saveDB(); closeOv(); location.hash = `#/circle/${album.circle}`; render();
        }
        break;
      }
      case 'delete-post': {
        const post = DB.posts.find(item => item.id === pid);
        if (!post) break;
        if (post.u !== me()) {
          toast('You can only delete your own posts.');
          break;
        }
        if (window.confirm('Delete this post?')) {
          if (cloudReady()) await deleteCloudPost(post);
          else queueCloudDelete('post', post.cloudId, post.imgs.map(image => image.cloudPath));
          DB.posts = DB.posts.filter(item => item.id !== pid); saveDB(); closeOv(); render();
        }
        break;
      }
      case 'delete-media': await deletePostMedia(pid, Number(idx)); break;
      case 'set-tab': ui.tab = control.dataset.tab === 'feed' ? 'feed' : 'albums'; render(); break;
      case 'fab': openFabSheet(); break;
      case 'pick-camera': closeOv(); openPicker('fi-camera'); break;
      case 'pick-video': closeOv(); openPicker('fi-video'); break;
      case 'pick-gallery': closeOv(); openPicker('fi-gallery'); break;
      case 'publish-post': publishPost(); break;
      case 'rm-stage': {
        const item = ui.staging.splice(Number(idx), 1)[0]; revokeStage(item);
        deleteCachedMedia(item?.localMediaKey).catch(error => console.error('Removing staged media from offline cache failed:', error));
        openStaging(); break;
      }
      case 'open-viewer': openViewer(pid, Number(idx), control.dataset.albumSwipe === 'true'); break;
      case 'viewer-prev':
      case 'viewer-next': {
        const viewer = control.closest('.viewer');
        if (viewer?.dataset.albumSwipe === 'true') {
          const track = $('#vtrack', viewer);
          const nextIndex = Math.max(0, Math.min(track.children.length - 1, Number(control.dataset.slideIndex) + (act === 'viewer-next' ? 1 : -1)));
          track.scrollTo({ left: track.clientWidth * nextIndex, behavior: 'smooth' });
          break;
        }
        const post = DB.posts.find(p => p.id === pid);
        if (post) openViewer(post.id, Math.max(0, Math.min(post.imgs.length - 1, Number(idx) + (act === 'viewer-next' ? 1 : -1))));
        break;
      }
      case 'toggle-viewer-caption': {
        const panel = control.closest('.vbot');
        if (panel) {
          const expanded = panel.classList.toggle('expanded');
          control.setAttribute('aria-expanded', String(expanded));
          control.textContent = expanded ? 'Less' : 'More';
        }
        break;
      }
      case 'like': toggleLike(pid); break;
      case 'open-comments': openCommentsSheet(pid, !!control.closest('.viewer')); break;
      case 'add-comment': break;
      case 'share-post': sharePost(pid, idx); break;
      case 'copy-post-link': copyPostLink(pid); break;
      case 'download-post': {
        const post = DB.posts.find(p => p.id === pid);
        const media = post?.imgs[Number(idx)] || post?.imgs[0];
        if (post && media) saveImage(media.url, `${post.id}-media.${mediaExtension(media)}`);
        break;
      }
      case 'zip-album': downloadAlbum(aid); break;
      case 'open-story': openStory(cid, aid); break;
      case 'story-prev': openStory(cid, aid, Number(idx) - 1); break;
      case 'story-next': openStory(cid, aid, Number(idx) + 1); break;
      case 'story-open-album': {
        const circle = circleOf(cid);
        const item = circle && highlights(circle).find(highlight => highlight.albumId === aid);
        const slide = item?.slides[Number(idx)];
        if (slide) openViewer(slide.postId, slide.mediaIndex);
        else { closeOv(); location.hash = `#/circle/${cid}`; render(); }
        break;
      }
      case 'close-ov':
      case 'close-comments': closeCommentsAndRestoreViewer(); break;
      case 'pin-digit':
        ui.pinEntry = (ui.pinEntry || '') + String(digit || '');
        if (ui.pinEntry.length >= 4) {
          if (ui.pinEntry === DB.pin) { ui.locked = false; ui.pinEntry = ''; render(); }
          else {
            ui.pinEntry = '';
            render();
            const pin = $('.pin');
            if (pin) { pin.classList.add('shake'); setTimeout(() => pin.classList.remove('shake'), 450); }
            toast('Incorrect PIN.');
          }
        } else render();
        break;
      case 'pin-back': ui.pinEntry = (ui.pinEntry || '').slice(0, -1); render(); break;
      case 'clear-pin':
        DB.pin = ''; ui.locked = false; saveDB(); closeOv(); render(); toast('PIN removed.'); break;
      case 'lock-now': ui.locked = !!DB.pin; ui.pinEntry = ''; closeOv(); render(); break;
      default: break;
    }
  } catch (error) {
    console.error(`Memora action failed (${act}):`, error);
    toast(`That action could not be completed. ${cloudErrorMessage(error)}`);
  }
}

async function handleSubmit(event) {
  const form = event.target.closest('form[data-act]');
  if (!form) return;
  event.preventDefault();
  const { act, cid, parent, kind, id } = form.dataset;
  try {
    if (act === 'login-form') {
      await startCloudAuth(getFormValue(form, 'name'), getFormValue(form, 'identifier'));
    } else if (act === 'cloud-signin') {
      await startCloudAuth(getFormValue(form, 'name'), getFormValue(form, 'email'));
    } else if (act === 'create-circle') {
      const name = getFormValue(form, 'name').replace(/\s+/g, ' ').trim();
      if (!name) return toast('Enter a circle name.');
      const circleId = uid();
      const circle = { id: circleId, name, emoji: '', cover: ui.coverData || '', members: [me()], ownerId: me(), code: `MEMORA-${slug(name).toUpperCase()}-${uid().toUpperCase()}` };
      DB.circles.push(circle);
      const albumId = uid();
      DB.albums.push({ id: albumId, circle: circleId, parent: null, name: 'Memories', created: Date.now(), createdBy: me() });
      saveDB(); closeOv(); ui.tab = 'albums'; location.hash = `#/circle/${circleId}`; render();
    } else if (act === 'create-album') {
      const circle = circleOf(cid);
      const name = getFormValue(form, 'name');
      if (!circle || !circle.members.includes(me())) return toast('That circle is unavailable.');
      if (!name) return toast('Enter an album name.');
      const parentAlbum = parent ? albumOf(parent) : null;
      if (parent && (!parentAlbum || parentAlbum.circle !== cid)) return toast('That parent album is unavailable.');
      const album = { id: uid(), circle: cid, parent: parent || null, name, created: Date.now(), createdBy: me() };
      DB.albums.push(album);
      saveDB();
      closeOv();
      if (parent) {
        ui.targetCircle = cid;
        ui.targetAlbum = album.id;
        location.hash = `#/circle/${cid}/album/${album.id}`;
        render();
        openSubAlbumNextStep(cid, album.id);
      } else render();
    } else if (act === 'rename-item') {
      const item = kind === 'circle' ? circleOf(id) : albumOf(id);
      const name = getFormValue(form, 'name').replace(/\s+/g, ' ').trim();
      if (!item || !name) return toast('Enter a valid name.');
      item.name = name;
      if (kind === 'circle') item.emoji = '';
      saveDB(); closeOv(); render();
    } else if (act === 'save-profile') {
      const account = userOf(me());
      const name = getFormValue(form, 'name').replace(/\s+/g, ' ');
      const rawIdentifier = getFormValue(form, 'identifier');
      const identifier = rawIdentifier ? parseAccountIdentifier(rawIdentifier) : null;
      if (!name || (rawIdentifier && !identifier)) return toast('Enter a name and a valid email address or phone number.');
      const duplicate = identifier && Object.values(DB.users).find(user => {
        if (user.id === account.id) return false;
        const stored = identifier.type === 'email' ? user.email : user.phone;
        return identifier.type === 'email'
          ? String(stored || '').toLowerCase() === identifier.value
          : String(stored || '').replace(/[\s().-]/g, '') === identifier.value;
      });
      if (duplicate) return toast('That email address or phone number is already in use on this device.');
      account.name = name;
      account.handle = handleFor(name, identifier ? identifier.value : name);
      delete account.email;
      delete account.phone;
      if (identifier) account[identifier.type] = identifier.value;
      saveDB(); render(); profileSheet(); toast('Profile details saved.');
    } else if (act === 'add-comment') {
      const post = DB.posts.find(p => p.id === form.dataset.pid);
      const text = getFormValue(form, 'comment') || $('#cm-input')?.value.trim() || '';
      if (!post || !text) return;
      post.comments = Array.isArray(post.comments) ? post.comments : [];
      post.comments.push({ id: uid(), u: me(), text, ts: Date.now(), likes: [] });
      saveDB(); openCommentsSheet(post.id, !!ui.viewerReturn);
    } else if (act === 'save-pin') {
      const pin = getFormValue(form, 'pin');
      if (!/^\d{4}$/.test(pin)) return toast('PIN must be exactly 4 digits.');
      DB.pin = pin; saveDB(); ui.locked = false; closeOv(); render(); toast('PIN saved.');
    }
  } catch (error) {
    console.error(`Memora form failed (${act}):`, error);
    toast('Could not save your changes. Please try again.');
  }
}

function handleChange(event) {
  const target = event.target;
  if (target.id === 'fi-avatar' || target.id === 'fi-avatar-camera') {
    const file = target.files && target.files[0];
    target.value = '';
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) return toast('Please select an image for your profile photo.');
    openProfileCropper(file);
    return;
  }
  if (target.id === 'fi-camera' || target.id === 'fi-video' || target.id === 'fi-gallery') {
    stageFiles(target.files || []);
    return;
  }
  if (target.id === 'fi-cover') {
    const file = target.files && target.files[0];
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) return toast('Please select an image for the circle background.');
    const circleId = ui.coverCircleId;
    resizedCircleCover(file).then(data => {
      if (!circleId) {
        ui.coverData = data;
        toast('Cover photo selected.');
        return;
      }
      const circle = circleOf(circleId);
      if (!circle || !circle.members.includes(me())) {
        ui.coverCircleId = '';
        return toast('That circle is no longer available.');
      }
      const previousCover = circle.cover;
      circle.cover = data;
      circle.coverUrl = '';
      circle.coverLocal = '';
      ui.coverCircleId = '';
      if (!saveDB()) {
        circle.cover = previousCover;
        return;
      }
      closeOv();
      render();
      toast('Circle background updated.');
    }).catch(error => {
      console.error('Cover image read failed:', error);
      toast('Could not read the cover photo.');
    });
    return;
  }
  if (target.hasAttribute('data-stg-circle') || target.hasAttribute('data-stg-all')) {
    const circleIds = DB.circles.filter(circle => circle.members.includes(me())).map(circle => circle.id);
    const selected = target.hasAttribute('data-stg-all')
      ? (target.checked ? circleIds : [])
      : $$('[data-stg-circle]:checked').map(input => input.dataset.stgCircle);
    ui.selectedCircles = selected;
    if (selected.length) ui.targetCircle = selected[0];
    selected.forEach(id => {
      const albums = albumsOf(id);
      if (!albums.some(album => album.id === ui.targetAlbums[id])) {
        ui.targetAlbums[id] = albums[0]?.id || '';
      }
    });
    const caption = $('#stg-cap')?.value || '';
    openStaging();
    const field = $('#stg-cap');
    if (field) field.value = caption;
  } else if (target.hasAttribute('data-stg-album')) {
    ui.targetAlbums[target.dataset.stgAlbum] = target.value;
  }
}

function handleInput(event) {
  const target = event.target;
  if (target.id !== 'crop-zoom' || !ui.cropper) return;
  ui.cropper.zoom = Math.max(1, Math.min(3, Number(target.value) || 1));
  drawProfileCrop();
}

document.addEventListener('click', handleClick);
document.addEventListener('submit', handleSubmit);
document.addEventListener('change', handleChange);
document.addEventListener('input', handleInput);
window.addEventListener('hashchange', render);
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if ($('#overlays [data-act="logout"]')) settingsSheet();
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if ($('#overlays [data-act="logout"]')) settingsSheet();
});
window.addEventListener('online', () => {
  if (cloudReady()) syncCloudNow();
});
registerServiceWorker();
render();
restoreCachedMedia().catch(error => {
  console.error('Offline media restoration failed:', error);
  setCloudStatus('error', `Some locally cached media could not be restored. ${cloudErrorMessage(error)}`);
});
initializeCloud().catch(error => {
  console.error('Supabase initialization failed:', error);
  setCloudStatus('error', `Cloud sync is unavailable. ${cloudErrorMessage(error)}`);
});