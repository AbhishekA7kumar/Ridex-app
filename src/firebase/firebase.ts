import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  DEFAULT_SAVED_PLACES,
  INITIAL_RIDE_HISTORY,
} from '../data/presets';
import type {
  RideRecord,
  SavedPlace,
  SupportClaim,
  UserProfile,
} from '../types/ride';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

const DEFAULT_GUEST_PROFILE: UserProfile = {
  uid: 'guest',
  displayName: 'OM Prakash Sah',
  phone: '9135906042',
  email: 'commuter@rydex.app',
  rating: 4.5,
  walletBalance: 240,
  coins: 120,
  preferredPayment: 'upi',
  language: 'en',
  activePowerPass: 'none',
  emergencyName: 'Family Emergency',
  emergencyPhone: '112',
};

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile;
  savedPlaces: SavedPlace[];
  rideHistory: RideRecord[];
  claims: SupportClaim[];
  authBusy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (
    name: string,
    phone: string,
    email: string,
    password: string
  ) => Promise<void>;
  resendVerificationEmail: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  updateProfileState: (patch: Partial<UserProfile>) => Promise<void>;
  addSavedPlace: (place: Omit<SavedPlace, 'id' | 'userId'>) => Promise<void>;
  removeSavedPlace: (placeId: string) => Promise<void>;
  recordRide: (ride: Omit<RideRecord, 'id' | 'userId'>) => Promise<RideRecord>;
  submitClaim: (claim: Omit<SupportClaim, 'id' | 'userId' | 'status' | 'createdAtIso'>) => Promise<SupportClaim>;
}

function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Console yet. Use Continue with Google below, or enable Email/Password under Authentication → Sign-in method.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please switch to Sign In.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing. Please try again.';
    case 'auth/network-request-failed':
      return 'Network error while contacting authentication server. Please retry.';
    default:
      return err instanceof Error ? err.message : 'Unable to authenticate right now.';
  }
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

function sanitizeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_GUEST_PROFILE);
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>(DEFAULT_SAVED_PLACES);
  const [rideHistory, setRideHistory] = useState<RideRecord[]>(INITIAL_RIDE_HISTORY);
  const [claims, setClaims] = useState<SupportClaim[]>([]);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserWorkspace = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    let pendingName = '';
    let pendingPhone = '';
    try {
      const raw = window.localStorage.getItem(`rydex_pending_profile_${uid}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { displayName?: string; phone?: string };
        pendingName = parsed.displayName || '';
        pendingPhone = parsed.phone || '';
      }
    } catch {
      // Ignore storage read issues
    }

    if (!firebaseUser.emailVerified) {
      setProfile({
        uid,
        displayName: (pendingName || firebaseUser.displayName || 'rydex Commuter').slice(0, 100),
        phone: (pendingPhone || '9135906042').slice(0, 20),
        email: (firebaseUser.email || 'commuter@rydex.app').slice(0, 160),
        rating: 4.5,
        walletBalance: 240,
        coins: 120,
        preferredPayment: 'upi',
        language: 'en',
        activePowerPass: 'none',
        emergencyName: 'Family Emergency',
        emergencyPhone: '112',
      });
      setSavedPlaces(DEFAULT_SAVED_PLACES.map((p) => ({ ...p, userId: uid })));
      setRideHistory(INITIAL_RIDE_HISTORY.map((r) => ({ ...r, userId: uid })));
      setClaims([]);
      return;
    }

    const userDocRef = doc(db, 'users', uid);

    try {
      const snap = await getDoc(userDocRef);
      if (snap.exists()) {
        const data = snap.data();
        setProfile({
          uid,
          displayName: String(data.displayName || firebaseUser.displayName || 'rydex Commuter').slice(0, 100),
          phone: String(data.phone || '9135906042').slice(0, 20),
          email: String(data.email || firebaseUser.email || 'commuter@rydex.app').slice(0, 160),
          rating: typeof data.rating === 'number' ? data.rating : 4.5,
          walletBalance: typeof data.walletBalance === 'number' ? data.walletBalance : 240,
          coins: typeof data.coins === 'number' ? data.coins : 120,
          preferredPayment: data.preferredPayment || 'upi',
          language: data.language === 'hi' ? 'hi' : 'en',
          activePowerPass: data.activePowerPass || 'none',
          emergencyName: String(data.emergencyName || 'Family Emergency').slice(0, 80),
          emergencyPhone: String(data.emergencyPhone || '112').slice(0, 20),
        });
      } else {
        const freshProfile: UserProfile = {
          uid,
          displayName: (pendingName || firebaseUser.displayName || 'rydex Commuter').slice(0, 100),
          phone: (pendingPhone || '9135906042').slice(0, 20),
          email: (firebaseUser.email || 'commuter@rydex.app').slice(0, 160),
          rating: 4.5,
          walletBalance: 240,
          coins: 120,
          preferredPayment: 'upi',
          language: 'en',
          activePowerPass: 'none',
          emergencyName: 'Family Emergency',
          emergencyPhone: '112',
        };
        await setDoc(userDocRef, {
          ...freshProfile,
          updatedAt: serverTimestamp(),
        });
        setProfile(freshProfile);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }

    // Load saved places
    try {
      const placesRef = collection(db, 'users', uid, 'savedPlaces');
      const placesQ = query(placesRef, where('userId', '==', uid), limit(20));
      const placesSnap = await getDocs(placesQ);
      if (!placesSnap.empty) {
        const loaded: SavedPlace[] = placesSnap.docs.map((d) => {
          const v = d.data();
          return {
            id: d.id,
            userId: uid,
            label: String(v.label || ''),
            address: String(v.address || ''),
            lat: Number(v.lat),
            lng: Number(v.lng),
            iconType: v.iconType === 'home' || v.iconType === 'work' ? v.iconType : 'pin',
          };
        });
        setSavedPlaces(loaded);
      } else {
        setSavedPlaces(DEFAULT_SAVED_PLACES.map((p) => ({ ...p, userId: uid })));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}/savedPlaces`);
    }

    // Load ride history
    try {
      const ridesRef = collection(db, 'users', uid, 'rides');
      const ridesQ = query(
        ridesRef,
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(30)
      );
      const ridesSnap = await getDocs(ridesQ);
      if (!ridesSnap.empty) {
        const loaded: RideRecord[] = ridesSnap.docs.map((d) => {
          const v = d.data();
          const created = v.createdAt?.toDate ? v.createdAt.toDate().toISOString() : new Date().toISOString();
          return {
            id: d.id,
            userId: uid,
            serviceType: v.serviceType || 'bike',
            pickupAddress: String(v.pickupAddress || ''),
            pickupLat: Number(v.pickupLat || 0),
            pickupLng: Number(v.pickupLng || 0),
            dropAddress: String(v.dropAddress || ''),
            dropLat: Number(v.dropLat || 0),
            dropLng: Number(v.dropLng || 0),
            distanceKm: Number(v.distanceKm || 0),
            durationMin: Number(v.durationMin || 0),
            totalFare: Number(v.totalFare || 0),
            paymentMethod: v.paymentMethod || 'upi',
            otp: String(v.otp || '0000'),
            captainName: String(v.captainName || 'Captain'),
            vehicleModel: String(v.vehicleModel || ''),
            vehiclePlate: String(v.vehiclePlate || ''),
            status: v.status === 'cancelled' ? 'cancelled' : 'completed',
            passengerRating: Number(v.passengerRating || 5),
            promoCode: v.promoCode ? String(v.promoCode) : undefined,
            createdAtIso: created,
          };
        });
        setRideHistory(loaded);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}/rides`);
    }

    // Load support claims
    try {
      const claimsRef = collection(db, 'users', uid, 'claims');
      const claimsQ = query(
        claimsRef,
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(20)
      );
      const claimsSnap = await getDocs(claimsQ);
      const loaded: SupportClaim[] = claimsSnap.docs.map((d) => {
        const v = d.data();
        const created = v.createdAt?.toDate ? v.createdAt.toDate().toISOString() : new Date().toISOString();
        return {
          id: d.id,
          userId: uid,
          rideId: v.rideId ? String(v.rideId) : undefined,
          topic: String(v.topic || ''),
          description: String(v.description || ''),
          status: v.status === 'resolved' ? 'resolved' : 'open',
          createdAtIso: created,
        };
      });
      setClaims(loaded);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}/claims`);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void loadUserWorkspace(nextUser);
      } else {
        setProfile(DEFAULT_GUEST_PROFILE);
        setSavedPlaces(DEFAULT_SAVED_PLACES);
        setRideHistory(INITIAL_RIDE_HISTORY);
        setClaims([]);
      }
    });
    return unsub;
  }, [loadUserWorkspace]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signUpWithEmail = useCallback(
    async (name: string, phone: string, email: string, password: string) => {
      setAuthBusy(true);
      setAuthError(null);
      try {
        const cleanName = name.trim().slice(0, 100) || 'rydex Commuter';
        const cleanPhone = phone.trim().slice(0, 20) || '9135906042';
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        try {
          window.localStorage.setItem(
            `rydex_pending_profile_${cred.user.uid}`,
            JSON.stringify({ displayName: cleanName, phone: cleanPhone })
          );
        } catch {
          // Ignore storage error
        }
        await updateProfile(cred.user, { displayName: cleanName });
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Ignore if verification email throttled
        }
        setProfile((prev) => ({
          ...prev,
          uid: cred.user.uid,
          displayName: cleanName,
          phone: cleanPhone,
          email: cred.user.email || email.trim(),
        }));
      } catch (err) {
        setAuthError(formatAuthError(err));
      } finally {
        setAuthBusy(false);
      }
    },
    []
  );

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) return false;
    try {
      await sendEmailVerification(auth.currentUser);
      return true;
    } catch {
      return false;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const updateProfileState = useCallback(
    async (patch: Partial<UserProfile>) => {
      setProfile((prev) => {
        const merged: UserProfile = {
          ...prev,
          ...patch,
          displayName: (patch.displayName ?? prev.displayName).slice(0, 100),
          phone: (patch.phone ?? prev.phone).slice(0, 20),
          walletBalance: Math.max(0, Math.min(100000, patch.walletBalance ?? prev.walletBalance)),
          coins: Math.max(0, Math.min(100000, patch.coins ?? prev.coins)),
          emergencyName: (patch.emergencyName ?? prev.emergencyName).slice(0, 80),
          emergencyPhone: (patch.emergencyPhone ?? prev.emergencyPhone).slice(0, 20),
        };
        return merged;
      });

      if (!user || !user.emailVerified) return;
      const uid = user.uid;
      const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (patch.displayName !== undefined) payload.displayName = patch.displayName.slice(0, 100);
      if (patch.phone !== undefined) payload.phone = patch.phone.slice(0, 20);
      if (patch.walletBalance !== undefined) {
        payload.walletBalance = Math.max(0, Math.min(100000, patch.walletBalance));
      }
      if (patch.coins !== undefined) {
        payload.coins = Math.max(0, Math.min(100000, patch.coins));
      }
      if (patch.preferredPayment !== undefined) payload.preferredPayment = patch.preferredPayment;
      if (patch.language !== undefined) payload.language = patch.language;
      if (patch.activePowerPass !== undefined) payload.activePowerPass = patch.activePowerPass;
      if (patch.emergencyName !== undefined) payload.emergencyName = patch.emergencyName.slice(0, 80);
      if (patch.emergencyPhone !== undefined) payload.emergencyPhone = patch.emergencyPhone.slice(0, 20);

      try {
        await updateDoc(doc(db, 'users', uid), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [user]
  );

  const addSavedPlace = useCallback(
    async (place: Omit<SavedPlace, 'id' | 'userId'>) => {
      const placeId = sanitizeId('place');
      const uid = user?.uid ?? 'guest';
      const newPlace: SavedPlace = {
        id: placeId,
        userId: uid,
        label: place.label.trim().slice(0, 60) || 'Saved Place',
        address: place.address.trim().slice(0, 240),
        lat: place.lat,
        lng: place.lng,
        iconType: place.iconType,
      };
      setSavedPlaces((prev) => [newPlace, ...prev]);

      if (!user || !user.emailVerified) return;
      try {
        await setDoc(doc(db, 'users', uid, 'savedPlaces', placeId), {
          ...newPlace,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}/savedPlaces/${placeId}`);
      }
    },
    [user]
  );

  const removeSavedPlace = useCallback(
    async (placeId: string) => {
      setSavedPlaces((prev) => prev.filter((p) => p.id !== placeId));
      if (!user || !user.emailVerified || placeId.startsWith('saved_')) return;
      const uid = user.uid;
      try {
        await deleteDoc(doc(db, 'users', uid, 'savedPlaces', placeId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${uid}/savedPlaces/${placeId}`);
      }
    },
    [user]
  );

  const recordRide = useCallback(
    async (ride: Omit<RideRecord, 'id' | 'userId'>): Promise<RideRecord> => {
      const rideId = sanitizeId('ride');
      const uid = user?.uid ?? 'guest';
      const fullRide: RideRecord = {
        ...ride,
        id: rideId,
        userId: uid,
        pickupAddress: ride.pickupAddress.slice(0, 240),
        dropAddress: ride.dropAddress.slice(0, 240),
        captainName: ride.captainName.slice(0, 80),
        vehicleModel: ride.vehicleModel.slice(0, 80),
        vehiclePlate: ride.vehiclePlate.slice(0, 24),
        otp: ride.otp.slice(0, 4).padEnd(4, '0'),
      };

      setRideHistory((prev) => [fullRide, ...prev]);

      if (!user || !user.emailVerified) return fullRide;

      try {
        const firestoreData: Record<string, unknown> = {
          id: fullRide.id,
          userId: fullRide.userId,
          serviceType: fullRide.serviceType,
          pickupAddress: fullRide.pickupAddress,
          pickupLat: fullRide.pickupLat,
          pickupLng: fullRide.pickupLng,
          dropAddress: fullRide.dropAddress,
          dropLat: fullRide.dropLat,
          dropLng: fullRide.dropLng,
          distanceKm: fullRide.distanceKm,
          durationMin: fullRide.durationMin,
          totalFare: fullRide.totalFare,
          paymentMethod: fullRide.paymentMethod,
          otp: fullRide.otp,
          captainName: fullRide.captainName,
          vehicleModel: fullRide.vehicleModel,
          vehiclePlate: fullRide.vehiclePlate,
          status: fullRide.status,
          passengerRating: fullRide.passengerRating,
          createdAt: serverTimestamp(),
        };
        if (fullRide.promoCode) {
          firestoreData.promoCode = fullRide.promoCode.slice(0, 32);
        }
        await setDoc(doc(db, 'users', uid, 'rides', rideId), firestoreData);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}/rides/${rideId}`);
      }
      return fullRide;
    },
    [user]
  );

  const submitClaim = useCallback(
    async (
      claim: Omit<SupportClaim, 'id' | 'userId' | 'status' | 'createdAtIso'>
    ): Promise<SupportClaim> => {
      const claimId = sanitizeId('claim');
      const uid = user?.uid ?? 'guest';
      const newClaim: SupportClaim = {
        id: claimId,
        userId: uid,
        rideId: claim.rideId?.slice(0, 128),
        topic: claim.topic.trim().slice(0, 100),
        description: claim.description.trim().slice(0, 600),
        status: 'open',
        createdAtIso: new Date().toISOString(),
      };
      setClaims((prev) => [newClaim, ...prev]);

      if (!user || !user.emailVerified) return newClaim;
      try {
        const payload: Record<string, unknown> = {
          id: newClaim.id,
          userId: newClaim.userId,
          topic: newClaim.topic,
          description: newClaim.description,
          status: newClaim.status,
          createdAt: serverTimestamp(),
        };
        if (newClaim.rideId) {
          payload.rideId = newClaim.rideId;
        }
        await setDoc(doc(db, 'users', uid, 'claims', claimId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}/claims/${claimId}`);
      }
      return newClaim;
    },
    [user]
  );

  return React.createElement(
    FirebaseContext.Provider,
    {
      value: {
        authReady,
        user,
        profile,
        savedPlaces,
        rideHistory,
        claims,
        authBusy,
        authError,
        clearAuthError,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resendVerificationEmail,
        signOutUser,
        updateProfileState,
        addSavedPlace,
        removeSavedPlace,
        recordRide,
        submitClaim,
      },
    },
    children
  );
}

export function useFirebaseWorkspace() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebaseWorkspace must be used inside FirebaseProvider');
  }
  return ctx;
}
