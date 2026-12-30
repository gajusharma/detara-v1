// Real login: scrypt-hashed passwords, opaque session tokens (stored hashed),
// role comes from the session — never from a client-supplied header.
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { loadDoc, saveDoc, withLock, db } from './store.mjs';

import { createClient } from '@supabase/supabase-js';
const AUTH_PATH = 'detara-erp-demo/auth-v1.json';
const SESSION_DAYS = 7;
const AUTH_NIL_VERSION = '2026-12-30-full-nil-v1';
const AUTH_NIL_BACKUP_PATH = 'detara-erp-demo/backups/pre-nil-2026-12-30-auth.json';

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  const parts = String(stored || '').split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const candidate = scryptSync(String(password), parts[1], 64);
  const expected = Buffer.from(parts[2], 'hex');
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}
const tokenHash = (t) => createHash('sha256').update(String(t)).digest('hex');

export async function loadAuth() {return await loadDoc(AUTH_PATH)||{v:1,users:[],sessions:[]};}
async function persist(auth) {await saveDoc(AUTH_PATH,auth);}
function supabase(){return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});}
const loginEmail = email => String(email||'').trim().toLowerCase().replace(/^admin@detara(?:\.store)?$/,'admin@detara.invalid');
async function staffLogin(email,password){
 const client=supabase();
 const {data,error}=await client.auth.signInWithPassword({email:loginEmail(email),password:String(password||'')});
 if(error||!data.user)return null;
 const tx=db();
 if(!(await tx`select 1 from staff where uid=${data.user.id}`).length)return null;
 return {client,user:data.user};
}

export const publicUser = (u) => u && ({
  id: u.id, email: u.email, name: String(u.name || '').replace(/\s+Demo$/i, ''), role: u.role,
  disabled: !!u.disabled, mustChangePassword: !!u.mustChangePassword,
  linkedVendor: u.linkedVendor || null, linkedCustomerId: u.linkedCustomerId || null,
  linkedPartnerId: u.linkedPartnerId || null, linkedSalespersonId: u.linkedSalespersonId || null, createdAt: u.createdAt || null,
});

export async function login(email, password) {
  return withLock(async () => {
    const auth = await loadAuth();
    let user=auth.users.find(u=>u.email===loginEmail(email)||u.email===String(email||'').trim().toLowerCase());
    if(!user||user.supabaseUid){
      const staff=await staffLogin(email,password);
      if(!staff)return null;
      user=auth.users.find(u=>u.supabaseUid===staff.user.id);
      if(!user){user={id:staff.user.id,email:staff.user.email,name:'Administrator',role:'Super Admin',supabaseUid:staff.user.id,disabled:false,createdAt:new Date().toISOString()};auth.users.push(user);}
      if(user.disabled)return null;
    }else if(user.disabled||!verifyPassword(password,user.passwordHash))return null;
    const token = randomBytes(32).toString('hex');
    auth.sessions = auth.sessions.filter((s) => new Date(s.expiresAt) > new Date());
    auth.sessions.push({
      tokenHash: tokenHash(token), userId: user.id,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + SESSION_DAYS * 86400000).toISOString(),
    });
    await persist(auth);
    return { token, user: publicUser(user) };
  });
}

export async function sessionUser(req) {
  const header = req.headers?.authorization || req.headers?.Authorization || '';
  const bearer = /^Bearer\s+(.+)$/i.exec(String(header))?.[1];
  const cookie = /(?:^|;\s*)detara_session=([^;]+)/.exec(String(req.headers?.cookie || ''))?.[1];
  const token = bearer || (cookie ? decodeURIComponent(cookie) : null);
  if (!token) return null;
  const auth = await loadAuth();
  const session = auth.sessions.find((s) => s.tokenHash === tokenHash(token) && new Date(s.expiresAt) > new Date());
  if (!session) return null;
  const user = auth.users.find((u) => u.id === session.userId && !u.disabled);
  if(user?.supabaseUid && !(await db()`select 1 from staff where uid=${user.supabaseUid}`).length)return null;
return user ? { ...publicUser(user), _token: token } : null;
}

export async function logout(token) {
  return withLock(async () => {
    const auth = await loadAuth();
    auth.sessions = auth.sessions.filter((s) => s.tokenHash !== tokenHash(token));
    await persist(auth);
  });
}

export async function changePassword(userId, currentPassword, newPassword) {
  return withLock(async () => {
    const auth = await loadAuth();
    const user = auth.users.find((u) => u.id === userId);
    if(!user)return {error:'Current password is incorrect.'};
    if(!user.supabaseUid&&!verifyPassword(currentPassword,user.passwordHash))return {error:'Current password is incorrect.'};
    if (String(newPassword || '').length < 8) return { error: 'New password must be at least 8 characters.' };
    if(user.supabaseUid){const staff=await staffLogin(user.email,currentPassword);if(!staff)return {error:'Current password is incorrect.'};const {error}=await staff.client.auth.updateUser({password:newPassword});if(error)return {error:'Password update failed.'};}
    else user.passwordHash=hashPassword(newPassword);
    user.mustChangePassword = false;
    auth.sessions = auth.sessions.filter((s) => s.userId !== userId);
    await persist(auth);
    return { ok: true };
  });
}

// Admin user management: create / disable / enable / reset / assign profile.
export async function manageUsers(body) {
  if (body.action === 'list') { const auth = await loadAuth(); return { users: auth.users.map(publicUser) }; }
  return withLock(async () => {
    const auth = await loadAuth();
    const action=body.action;
    if((action==='create'||action==='assign-profile')&&body.role&&!['Super Admin','Operations Manager','Sales Manager','Sales Executive','CAD Manager','Procurement Manager','Inventory Manager','Production Manager','Finance Manager','QC Manager','Dispatch Manager','Customer Support','Auditor','Vendor','Customer','Sales Partner'].includes(body.role))return {error:'Invalid role.'};
    if (action === 'create') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'Valid email is required.' };
      if (auth.users.some((u) => u.email === email)) return { error: 'A user with this email already exists.' };
      if (String(body.password || '').length < 8) return { error: 'Temporary password must be at least 8 characters.' };
      const user = {
        id: 'USR-' + randomBytes(4).toString('hex'), email,
        name: String(body.name || email).slice(0, 80), role: String(body.role || 'Customer Support'),
        passwordHash: hashPassword(body.password), disabled: false, mustChangePassword: true,
        linkedVendor: body.linkedVendor || null, linkedCustomerId: body.linkedCustomerId || null,
        linkedPartnerId: body.linkedPartnerId || null, linkedSalespersonId: body.linkedSalespersonId || null, createdAt: new Date().toISOString(),
      };
      auth.users.push(user); await persist(auth);
      return { users: auth.users.map(publicUser), created: publicUser(user) };
    }
    const user = auth.users.find((u) => u.id === body.userId || u.email === String(body.email || '').toLowerCase());
    if (!user) return { error: 'User not found.' };
    if(user.supabaseUid)return {error:'Manage the shared administrator through their account password.'};
    if (action === 'disable' || action === 'enable') {
      if (user.role === 'Super Admin' && action === 'disable') return { error: 'The Super Admin cannot be disabled.' };
      user.disabled = action === 'disable';
      if (user.disabled) auth.sessions = auth.sessions.filter((s) => s.userId !== user.id);
    } else if (action === 'reset-password') {
      if (String(body.password || '').length < 8) return { error: 'Temporary password must be at least 8 characters.' };
      user.passwordHash = hashPassword(body.password);
      user.mustChangePassword = true;
      auth.sessions = auth.sessions.filter((s) => s.userId !== user.id);
    } else if (action === 'assign-profile') {
      user.role = String(body.role || user.role);
      if (body.linkedVendor !== undefined) user.linkedVendor = body.linkedVendor || null;
      if (body.linkedCustomerId !== undefined) user.linkedCustomerId = body.linkedCustomerId || null;
      if (body.linkedPartnerId !== undefined) user.linkedPartnerId = body.linkedPartnerId || null;
      if (body.linkedSalespersonId !== undefined) user.linkedSalespersonId = body.linkedSalespersonId || null;
    } else return { error: 'Unknown user action.' };
    await persist(auth);
    return { users: auth.users.map(publicUser) };
  });
}
