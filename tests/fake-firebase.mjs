// An in-page stand-in for the three Firebase SDK modules bulut.js imports. Its "project" lives in
// localStorage['fake-cloud']: users {email: {uid, password, provider}}, current (email), docs {path: data},
// fail [{op, code, times, after}] (after: the operation takes effect, then the answer is lost).
const STORE = `
const read = () => JSON.parse(localStorage.getItem('fake-cloud') || '{"users":{},"current":null,"docs":{},"fail":[],"log":[]}');
const write = (c) => localStorage.setItem('fake-cloud', JSON.stringify(c));
const error = (code) => Object.assign(new Error(code), { code });
export async function op(name, effect = () => {}) {
  const c = read();
  c.log.push(name);
  const rule = c.fail.find((f) => f.op === name && f.times !== 0);
  if (rule) {
    if (rule.times) rule.times--;
    if (rule.after) effect(c);
    write(c);
    throw rule.code === 'plain' ? new Error('something odd') : error(rule.code);
  }
  const result = effect(c);
  write(c);
  return result;
}
export { read, write, error };
`;

const AUTH = `
import { op, read, error } from './firebase-app.js';
const listeners = new Set();
const user = (email) => {
  const u = email && read().users[email];
  return u ? { uid: u.uid, email, providerData: [{ providerId: u.provider || 'password' }] } : null;
};
let current = user(read().current);
const emit = () => listeners.forEach((f) => f(current));
const sign = (c, email) => { c.current = email; };
const done = (email) => { current = user(email); emit(); return { user: current }; };
export const indexedDBLocalPersistence = 1, browserLocalPersistence = 2, browserPopupRedirectResolver = 3;
export const initializeAuth = () => ({});
export function onAuthStateChanged(auth, f) { listeners.add(f); setTimeout(() => f(current), 20); }
export async function createUserWithEmailAndPassword(auth, email, password) {
  await op('signUp', (c) => {
    if (c.users[email]) throw error('auth/email-already-in-use');
    c.users[email] = { uid: 'uid-' + email.split('@')[0], password };
    sign(c, email);
  });
  return done(email);
}
export async function signInWithEmailAndPassword(auth, email, password) {
  await op('signIn', (c) => {
    if (c.users[email]?.password !== password) throw error('auth/invalid-credential');
    sign(c, email);
  });
  return done(email);
}
export const sendPasswordResetEmail = (auth, email) => op('reset', () => {});
export class GoogleAuthProvider {}
export async function signInWithPopup() {
  await op('popup', (c) => { c.users['g@example.test'] = { uid: 'uid-g', provider: 'google.com' }; sign(c, 'g@example.test'); });
  return done('g@example.test');
}
export async function signOut() { await op('signOut', (c) => sign(c, null)); current = null; emit(); }
export const EmailAuthProvider = { credential: (email, password) => ({ email, password }) };
export const reauthenticateWithCredential = (u, cred) => op('reauth', (c) => {
  if (c.users[cred.email]?.password !== cred.password) throw error('auth/wrong-password');
});
export const reauthenticateWithPopup = () => op('reauthPopup');
export const reload = (u) => op('reload', (c) => { if (!c.users[u.email]) throw error('auth/user-token-expired'); });
export const deleteUser = (u) => op('deleteUser', (c) => { delete c.users[u.email]; });
`;

const FIRESTORE = `
import { op, read } from './firebase-app.js';
export const getFirestore = () => ({});
export const serverTimestamp = () => 'now';
export const doc = (db, ...parts) => ({ path: parts.join('/') });
export const collection = doc;
export const where = (field, _, value) => ({ field, value });
export const limit = (n) => ({ n });
export const query = (source, ...parts) => ({ path: source.path, where: parts.find((p) => p.field) || source.where, limit: parts.find((p) => p.n)?.n });
const snapshot = (docs, path) => ({ exists: () => path in docs, id: path.split('/').pop(), ref: { path }, data: () => docs[path] });
export const getDoc = (ref) => op('getDoc', (c) => snapshot(c.docs, ref.path));
export const getDocFromServer = (ref) => op('getDocFromServer', (c) => snapshot(c.docs, ref.path));
export const setDoc = (ref, data) => op('setDoc', (c) => { c.docs[ref.path] = { ...c.docs[ref.path], ...data }; });
export const deleteDoc = (ref) => op('deleteDoc', (c) => { delete c.docs[ref.path]; });
export const getDocsFromServer = (q) => op('getDocsFromServer', (c) => {
  const depth = q.path.split('/').length + 1;
  const docs = Object.keys(c.docs).filter((p) => p.startsWith(q.path + '/') && p.split('/').length === depth
    && (!q.where || c.docs[p][q.where.field] === q.where.value)).slice(0, q.limit || Infinity).map((p) => snapshot(c.docs, p));
  return { docs };
});
`;

export const FAKE_SDK = {
  'firebase-app.js': STORE + 'export const initializeApp = () => ({});',
  'firebase-auth.js': AUTH,
  'firebase-firestore.js': FIRESTORE,
};
