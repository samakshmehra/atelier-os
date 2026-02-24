import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from "firebase/auth";
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy
} from "firebase/firestore";
import { auth, db } from "/utils/firebase/client";

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  topMeasurements: {
    length: string;
    chest: string;
    upperChest: string;
    waist: string;
    hip: string;
    sleeveLength: string;
    armhole: string;
    tira: string;
    neckDepthFront: string;
    backNeckDepth: string;
  };
  bottomMeasurements: {
    pantLength: string;
    mori: string;
    knee: string;
    thigh: string;
    pantWaist: string;
    pantHipLeft: string;
    pantHipRight: string;
  };
}

export interface Order {
  id: string;
  customerId: string;
  title: string;
  deliveryDate: string;
  comment: string;
  totalAmount: number;
  paidAmount: number;
  status: "in-progress" | "ready" | "delivered";
  assignedTo?: string | null;
}

export interface Employee {
  id: string;
  name: string;
  phone: string;
}

interface AppState {
  isLoggedIn: boolean;
  isLoading: boolean;
  authError: string;
  token: string;
  businessName: string;
  username: string;
  customers: Customer[];
  orders: Order[];
  employees: Employee[];
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  addCustomer: (c: Omit<Customer, "id">) => Customer;
  updateCustomer: (c: Customer) => void;
  deleteCustomer: (id: string) => void;
  addOrder: (o: Omit<Order, "id">) => void;
  updateOrder: (o: Order) => void;
  addEmployee: (name: string, phone: string) => void;
  removeEmployee: (id: string) => void;
}

const defaultTop = { length: "", chest: "", upperChest: "", waist: "", hip: "", sleeveLength: "", armhole: "", tira: "", neckDepthFront: "", backNeckDepth: "" };
const defaultBottom = { pantLength: "", mori: "", knee: "", thigh: "", pantWaist: "", pantHipLeft: "", pantHipRight: "" };

const noop = (() => { }) as any;
const noopAsync = (async () => false) as any;

const AppContext = createContext<AppState>({
  isLoggedIn: false, isLoading: false, authError: "", token: "",
  businessName: "", username: "", customers: [], orders: [], employees: [],
  login: noopAsync, logout: noop,
  addCustomer: noop, updateCustomer: noop, deleteCustomer: noop,
  addOrder: noop, updateOrder: noop, addEmployee: noop, removeEmployee: noop,
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [username, setUsername] = useState("");

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  // Monitor auth state natively by Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        setUsername(user.email || "");
        setBusinessName(user.displayName || user.email || "My Boutique");
        setIsLoggedIn(true);
      } else {
        setCurrentUser(null);
        setUsername("");
        setBusinessName("");
        setIsLoggedIn(false);
        setCustomers([]);
        setOrders([]);
        setEmployees([]);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Listen to Firestore real-time updates when logged in
  useEffect(() => {
    if (!currentUser) return;

    const businessId = currentUser.uid;

    const customersRef = query(collection(db, "customers"), where("business_id", "==", businessId));
    const unsubCustomers = onSnapshot(customersRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Customer[];
      setCustomers(data);
    });

    const ordersRef = query(collection(db, "orders"), where("business_id", "==", businessId));
    const unsubOrders = onSnapshot(ordersRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[];
      setOrders(data);
    });

    const empRef = query(collection(db, "employees"), where("business_id", "==", businessId));
    const unsubEmployees = onSnapshot(empRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Employee[];
      setEmployees(data);
    });

    return () => {
      unsubCustomers();
      unsubOrders();
      unsubEmployees();
    };
  }, [currentUser]);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setAuthError("");
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return true;
    } catch (e: any) {
      console.error(e);
      setAuthError(e.message || "Invalid email or password");
      setIsLoading(false);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  // ─── CUSTOMERS ───

  const addCustomer = useCallback((c: Omit<Customer, "id">) => {
    if (!currentUser) return c as Customer;
    const newId = doc(collection(db, "customers")).id;
    const newC = { ...c, id: newId };

    // Create optimistic update, firestore handles it locally instantly
    setDoc(doc(db, "customers", newId), { ...newC, business_id: currentUser.uid, created_at: Date.now() })
      .catch(e => console.error(e));

    return newC;
  }, [currentUser]);

  const updateCustomer = useCallback((c: Customer) => {
    if (!currentUser) return;
    updateDoc(doc(db, "customers", c.id), { ...c })
      .catch(e => console.error(e));
  }, [currentUser]);

  const deleteCustomer = useCallback((id: string) => {
    if (!currentUser) return;
    deleteDoc(doc(db, "customers", id)).catch(e => console.error(e));
  }, [currentUser]);

  // ─── ORDERS ───

  const addOrder = useCallback((o: Omit<Order, "id">) => {
    if (!currentUser) return;
    const newId = doc(collection(db, "orders")).id;
    const newO = { ...o, id: newId };

    setDoc(doc(db, "orders", newId), { ...newO, business_id: currentUser.uid, created_at: Date.now() })
      .catch(e => console.error(e));
  }, [currentUser]);

  const updateOrder = useCallback((o: Order) => {
    if (!currentUser) return;
    updateDoc(doc(db, "orders", o.id), { ...o })
      .catch(e => console.error(e));
  }, [currentUser]);

  // ─── EMPLOYEES ───

  const addEmployee = useCallback((name: string, phone: string) => {
    if (!currentUser) return;
    const newId = doc(collection(db, "employees")).id;
    const newE = { id: newId, name, phone };

    setDoc(doc(db, "employees", newId), { ...newE, business_id: currentUser.uid, created_at: Date.now() })
      .catch(e => console.error(e));
  }, [currentUser]);

  const removeEmployee = useCallback((id: string) => {
    if (!currentUser) return;
    deleteDoc(doc(db, "employees", id)).catch(e => console.error(e));

    // Also remove from orders
    orders.forEach(o => {
      if (o.assignedTo === id) {
        updateOrder({ ...o, assignedTo: null });
      }
    });
  }, [currentUser, orders, updateOrder]);

  return (
    <AppContext.Provider value={{
      isLoggedIn, isLoading, authError, token: "", businessName, username,
      customers, orders, employees,
      login, logout,
      addCustomer, updateCustomer, deleteCustomer,
      addOrder, updateOrder, addEmployee, removeEmployee,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() { return useContext(AppContext); }
export const emptyTopMeasurements = () => ({ ...defaultTop });
export const emptyBottomMeasurements = () => ({ ...defaultBottom });