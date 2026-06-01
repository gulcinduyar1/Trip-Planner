import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './firebase'

export async function saveUserProfile(userId, profileData) {
  await setDoc(
    doc(db, 'users', userId),
    {
      ...profileData,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

export async function getUserProfile(userId) {
  const snap = await getDoc(doc(db, 'users', userId))
  return snap.exists() ? snap.data() : null
}

export async function createTravelPlan(userId, criteria) {
  const ref = await addDoc(collection(db, 'travelPlans'), {
    userId,
    criteria,
    status: 'draft',
    currentPlan: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

export async function updateTravelPlan(planId, data) {
  await updateDoc(doc(db, 'travelPlans', planId), {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export async function getTravelPlan(planId) {
  const snap = await getDoc(doc(db, 'travelPlans', planId))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export function subscribeToTravelPlan(planId, callback) {
  return onSnapshot(doc(db, 'travelPlans', planId), (snap) => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() })
  })
}

export function subscribeToUserPlans(userId, callback) {
  const q = query(
    collection(db, 'travelPlans'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, (snapshot) => {
    const plans = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
    callback(plans)
  })
}

export async function addRevision(planId, userId, feedback, updatedPlan) {
  await addDoc(collection(db, 'travelPlans', planId, 'revisions'), {
    userId,
    feedback,
    plan: updatedPlan,
    createdAt: serverTimestamp(),
  })
  await updateTravelPlan(planId, { currentPlan: updatedPlan })
}
