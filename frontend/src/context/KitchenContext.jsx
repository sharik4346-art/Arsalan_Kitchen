import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

const API_BASE = '/api';
const BACKEND_FALLBACK = 'http://localhost:8000/api';

const STORAGE_TABLES = 'arsalan_tables_cache_v1';
const STORAGE_RESERVATIONS = 'arsalan_reservations_cache_v1';
const STORAGE_WAITLIST = 'arsalan_waitlist_cache_v1';
const STORAGE_THEME = 'arsalan_theme_v1';

const todayStr = () => new Date().toISOString().split('T')[0];

export const SIGNATURE_DISHES = [
  { id: 'biryani', name: 'Royal Mutton Dum Biryani', note: 'Slow-cooked saffron basmati' },
  { id: 'galouti', name: 'Awadhi Galouti Platter', note: 'Melt-in-mouth smoked kebabs' },
  { id: 'reshmi', name: 'Murgh Reshmi Kebab', note: 'Charcoal-grilled silk chicken' },
  { id: 'nihari', name: 'Nihari Khas', note: 'Overnight spiced lamb shank' },
  { id: 'firni', name: 'Shahi Zafrani Firni', note: 'Earthenware saffron pudding' },
];

export const DINING_ZONES = [
  { id: 'Diwan Hall', label: 'Diwan Hall', desc: 'Grand main dining under brass pendants' },
  { id: 'Zaffran Veranda', label: 'Zaffran Veranda', desc: 'Breezy courtyard terrace with lantern light' },
  { id: 'Shahi Dastarkhwan', label: 'Shahi Dastarkhwan', desc: 'Private royal alcoves for celebratory dining' },
];

const DEFAULT_TABLES = [
  { id: 1, table_number: 'A-1', capacity: 2, zone: 'Diwan Hall', shape: 'round', status: 'available', current_guest: null, guest_preorder_items: [] },
  { id: 2, table_number: 'A-2', capacity: 4, zone: 'Diwan Hall', shape: 'square', status: 'reserved', current_guest: 'Farhan Siddiqui', current_booking_time: '19:30', guest_special_requests: 'Corner booth near brass lamps', guest_preorder_items: ['Royal Mutton Dum Biryani', 'Awadhi Galouti Platter'] },
  { id: 3, table_number: 'A-3', capacity: 4, zone: 'Diwan Hall', shape: 'square', status: 'occupied', current_guest: 'Zoya Rahman', current_booking_time: '19:00', guest_special_requests: 'Halal Certified, Mild / Kids Friendly', guest_preorder_items: ['Murgh Reshmi Kebab'] },
  { id: 4, table_number: 'A-4', capacity: 6, zone: 'Diwan Hall', shape: 'banquet', status: 'occupied', current_guest: 'Devansh Banerjee', current_booking_time: '19:15', guest_special_requests: 'Signature Dum Platter for the table', guest_preorder_items: ['Royal Mutton Dum Biryani', 'Awadhi Galouti Platter'] },
  { id: 5, table_number: 'A-5', capacity: 2, zone: 'Zaffran Veranda', shape: 'round', status: 'reserved', current_guest: 'Meera Chatterjee', current_booking_time: '20:00', guest_special_requests: 'Anniversary Setup, Quiet Alcove', guest_preorder_items: ['Murgh Reshmi Kebab', 'Shahi Zafrani Firni'] },
  { id: 6, table_number: 'A-6', capacity: 4, zone: 'Zaffran Veranda', shape: 'square', status: 'available', current_guest: null, guest_preorder_items: [] },
  { id: 7, table_number: 'A-7', capacity: 6, zone: 'Zaffran Veranda', shape: 'banquet', status: 'available', current_guest: null, guest_preorder_items: [] },
  { id: 8, table_number: 'A-8', capacity: 8, zone: 'Zaffran Veranda', shape: 'majlis', status: 'available', current_guest: null, guest_preorder_items: [] },
  { id: 9, table_number: 'A-9', capacity: 4, zone: 'Shahi Dastarkhwan', shape: 'square', status: 'available', current_guest: null, guest_preorder_items: [] },
  { id: 10, table_number: 'A-10', capacity: 6, zone: 'Shahi Dastarkhwan', shape: 'banquet', status: 'reserved', current_guest: 'Kabir Malhotra', current_booking_time: '20:30', guest_special_requests: 'Family celebration, Birthday Dessert', guest_preorder_items: ['Royal Mutton Dum Biryani', 'Nihari Khas', 'Shahi Zafrani Firni'] },
  { id: 11, table_number: 'A-11', capacity: 8, zone: 'Shahi Dastarkhwan', shape: 'majlis', status: 'occupied', current_guest: 'Nadia Qureshi', current_booking_time: '13:00', guest_special_requests: 'Corporate lunch, Shahi Dastarkhwan', guest_preorder_items: ['Royal Mutton Dum Biryani', 'Nihari Khas'] },
  { id: 12, table_number: 'A-12', capacity: 8, zone: 'Shahi Dastarkhwan', shape: 'majlis', status: 'available', current_guest: null, guest_preorder_items: [] },
];

const DEFAULT_RESERVATIONS = [
  {
    id: 1,
    customer_name: 'Farhan Siddiqui',
    phone: '9830145620',
    email: 'farhan.siddiqui@example.com',
    reservation_date: todayStr(),
    reservation_time: '19:30',
    party_size: 4,
    special_requests: 'Corner booth near brass lamps, extra mirchi salan',
    preorder_items: ['Royal Mutton Dum Biryani', 'Awadhi Galouti Platter'],
    table_id: 2,
    table_number: 'A-2',
    table_zone: 'Diwan Hall',
    status: 'confirmed',
  },
  {
    id: 2,
    customer_name: 'Meera Chatterjee',
    phone: '9831290441',
    email: 'meera.chatterjee@example.com',
    reservation_date: todayStr(),
    reservation_time: '20:00',
    party_size: 2,
    special_requests: 'Anniversary Setup, Quiet Alcove',
    preorder_items: ['Murgh Reshmi Kebab', 'Shahi Zafrani Firni'],
    table_id: 5,
    table_number: 'A-5',
    table_zone: 'Zaffran Veranda',
    status: 'confirmed',
  },
  {
    id: 3,
    customer_name: 'Kabir Malhotra',
    phone: '9874512098',
    email: 'kabir.m@example.com',
    reservation_date: todayStr(),
    reservation_time: '20:30',
    party_size: 6,
    special_requests: 'Family celebration, Birthday Dessert',
    preorder_items: ['Royal Mutton Dum Biryani', 'Nihari Khas', 'Shahi Zafrani Firni'],
    table_id: 10,
    table_number: 'A-10',
    table_zone: 'Shahi Dastarkhwan',
    status: 'confirmed',
  },
  {
    id: 4,
    customer_name: 'Zoya Rahman',
    phone: '9903122487',
    email: 'zoya.rahman@example.com',
    reservation_date: todayStr(),
    reservation_time: '19:00',
    party_size: 4,
    special_requests: 'Halal Certified, Mild / Kids Friendly',
    preorder_items: ['Murgh Reshmi Kebab'],
    table_id: 3,
    table_number: 'A-3',
    table_zone: 'Diwan Hall',
    status: 'seated',
  },
  {
    id: 5,
    customer_name: 'Devansh Banerjee',
    phone: '9830077211',
    email: 'devansh.b@example.com',
    reservation_date: todayStr(),
    reservation_time: '19:15',
    party_size: 6,
    special_requests: 'Signature Dum Platter for the table',
    preorder_items: ['Royal Mutton Dum Biryani', 'Awadhi Galouti Platter'],
    table_id: 4,
    table_number: 'A-4',
    table_zone: 'Diwan Hall',
    status: 'seated',
  },
  {
    id: 6,
    customer_name: 'Nadia Qureshi',
    phone: '9836411890',
    email: 'nadia.qureshi@example.com',
    reservation_date: todayStr(),
    reservation_time: '13:00',
    party_size: 8,
    special_requests: 'Corporate lunch, Shahi Dastarkhwan',
    preorder_items: ['Royal Mutton Dum Biryani', 'Nihari Khas'],
    table_id: 11,
    table_number: 'A-11',
    table_zone: 'Shahi Dastarkhwan',
    status: 'seated',
  },
];

const DEFAULT_WAITLIST = [
  { id: 1, guest_name: 'Riya Sen', phone: '9831044512', party_size: 4, preferred_zone: 'Diwan Hall', quoted_wait: 15, notes: 'Prefers window table if opening soon', status: 'waiting' },
  { id: 2, guest_name: 'Imran Akhtar', phone: '9830881920', party_size: 2, preferred_zone: 'Zaffran Veranda', quoted_wait: 10, notes: 'Walk-in for kebabs & biryani', status: 'waiting' },
  { id: 3, guest_name: 'Samarth Roy', phone: '9874099231', party_size: 6, preferred_zone: 'Shahi Dastarkhwan', quoted_wait: 25, notes: 'Celebrating promotion with family', status: 'waiting' },
];

function loadCache(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const initialState = {
  tables: loadCache(STORAGE_TABLES, DEFAULT_TABLES),
  reservations: loadCache(STORAGE_RESERVATIONS, DEFAULT_RESERVATIONS),
  waitlist: loadCache(STORAGE_WAITLIST, DEFAULT_WAITLIST),
  theme: (() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qTheme = params.get('theme');
      if (qTheme === 'light' || qTheme === 'dark') return qTheme;
      return localStorage.getItem(STORAGE_THEME) || 'dark';
    } catch {
      return 'dark';
    }
  })(),
  loading: false,
  toast: null,
  backendConnected: false,
};

function persistAll(tables, reservations, waitlist) {
  try {
    localStorage.setItem(STORAGE_TABLES, JSON.stringify(tables));
    localStorage.setItem(STORAGE_RESERVATIONS, JSON.stringify(reservations));
    localStorage.setItem(STORAGE_WAITLIST, JSON.stringify(waitlist));
  } catch {
    // Ignore storage quota errors
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_DATA': {
      const tables = action.payload.tables ?? state.tables;
      const reservations = action.payload.reservations ?? state.reservations;
      const waitlist = action.payload.waitlist ?? state.waitlist;
      persistAll(tables, reservations, waitlist);
      return {
        ...state,
        tables,
        reservations,
        waitlist,
        backendConnected: action.payload.connected ?? state.backendConnected,
        loading: false,
      };
    }

    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_THEME':
      try {
        localStorage.setItem(STORAGE_THEME, action.payload);
      } catch {
        // ignore
      }
      return { ...state, theme: action.payload };

    case 'SHOW_TOAST':
      return {
        ...state,
        toast: {
          id: Date.now(),
          message: action.payload.message,
          type: action.payload.type || 'success',
        },
      };

    case 'HIDE_TOAST':
      return { ...state, toast: null };

    case 'ADD_RESERVATION': {
      const res = action.payload;
      const reservations = [res, ...state.reservations];
      const tables = state.tables.map(t =>
        t.id === res.table_id
          ? {
              ...t,
              status: res.status === 'seated' ? 'occupied' : 'reserved',
              current_guest: res.customer_name,
              current_booking_time: res.reservation_time,
              guest_special_requests: res.special_requests,
              guest_preorder_items: res.preorder_items || [],
            }
          : t
      );
      persistAll(tables, reservations, state.waitlist);
      return { ...state, tables, reservations };
    }

    case 'UPDATE_RESERVATION': {
      const updated = action.payload;
      const prev = state.reservations.find(r => r.id === updated.id);
      const reservations = state.reservations.map(r => (r.id === updated.id ? { ...r, ...updated } : r));
      let tables = [...state.tables];

      if (prev?.table_id && prev.table_id !== updated.table_id) {
        tables = tables.map(t =>
          t.id === prev.table_id
            ? { ...t, status: 'available', current_guest: null, guest_preorder_items: [], guest_special_requests: '' }
            : t
        );
      }

      if (['completed', 'cancelled'].includes(updated.status)) {
        const freeId = updated.table_id || prev?.table_id;
        if (freeId) {
          tables = tables.map(t =>
            t.id === freeId
              ? { ...t, status: 'available', current_guest: null, guest_preorder_items: [], guest_special_requests: '' }
              : t
          );
        }
      } else if (updated.table_id) {
        tables = tables.map(t =>
          t.id === updated.table_id
            ? {
                ...t,
                status: updated.status === 'seated' ? 'occupied' : 'reserved',
                current_guest: updated.customer_name,
                current_booking_time: updated.reservation_time,
                guest_special_requests: updated.special_requests,
                guest_preorder_items: updated.preorder_items || [],
              }
            : t
        );
      }

      persistAll(tables, reservations, state.waitlist);
      return { ...state, tables, reservations };
    }

    case 'DELETE_RESERVATION': {
      const resId = action.payload;
      const target = state.reservations.find(r => r.id === resId);
      const reservations = state.reservations.filter(r => r.id !== resId);
      let tables = state.tables;
      if (target?.table_id) {
        tables = state.tables.map(t =>
          t.id === target.table_id
            ? { ...t, status: 'available', current_guest: null, guest_preorder_items: [], guest_special_requests: '' }
            : t
        );
      }
      persistAll(tables, reservations, state.waitlist);
      return { ...state, tables, reservations };
    }

    case 'UPDATE_TABLE_STATUS': {
      const { tableId, status } = action.payload;
      const tables = state.tables.map(t =>
        t.id === tableId
          ? {
              ...t,
              status,
              current_guest: status === 'available' ? null : t.current_guest,
              guest_preorder_items: status === 'available' ? [] : t.guest_preorder_items,
            }
          : t
      );
      const reservations =
        status === 'available'
          ? state.reservations.map(r =>
              r.table_id === tableId && ['confirmed', 'seated'].includes(r.status)
                ? { ...r, status: 'completed' }
                : r
            )
          : status === 'occupied'
          ? state.reservations.map(r =>
              r.table_id === tableId && r.status === 'confirmed' ? { ...r, status: 'seated' } : r
            )
          : state.reservations;

      persistAll(tables, reservations, state.waitlist);
      return { ...state, tables, reservations };
    }

    case 'ADD_WAITLIST': {
      const waitlist = [...state.waitlist, action.payload];
      persistAll(state.tables, state.reservations, waitlist);
      return { ...state, waitlist };
    }

    case 'REMOVE_WAITLIST': {
      const waitlist = state.waitlist.filter(w => w.id !== action.payload);
      persistAll(state.tables, state.reservations, waitlist);
      return { ...state, waitlist };
    }

    default:
      return state;
  }
}

const KitchenContext = createContext(null);

export function KitchenProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  const apiFetch = useCallback(async (endpoint, options = {}) => {
    const parseJsonIfValid = async (res) => {
      const contentType = res.headers.get('content-type') || '';
      if ((res.ok || res.status < 500) && contentType.includes('application/json')) {
        return await res.json();
      }
      return null;
    };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, options);
      const data = await parseJsonIfValid(res);
      if (data) return data;
    } catch {
      // Fall through to local fallback when running locally
    }

    const isLocalHost =
      typeof window !== 'undefined' &&
      ['localhost', '127.0.0.1'].includes(window.location.hostname);

    if (isLocalHost) {
      try {
        const res = await fetch(`${BACKEND_FALLBACK}${endpoint}`, options);
        const data = await parseJsonIfValid(res);
        if (data) return data;
      } catch {
        // Offline fallback
      }
    }

    return null;
  }, []);

  const refreshData = useCallback(
    async (showFeedback = false) => {
      dispatch({ type: 'SET_LOADING', payload: true });
      const [tablesRes, resRes, waitRes] = await Promise.all([
        apiFetch('/tables'),
        apiFetch('/reservations'),
        apiFetch('/waitlist'),
      ]);

      if (tablesRes?.success && resRes?.success) {
        dispatch({
          type: 'SET_DATA',
          payload: {
            tables: tablesRes.data,
            reservations: resRes.data,
            waitlist: waitRes?.success ? waitRes.data : state.waitlist,
            connected: true,
          },
        });
        if (showFeedback) {
          dispatch({
            type: 'SHOW_TOAST',
            payload: { message: 'Synced live floor & bookings with SQLite API.', type: 'success' },
          });
        }
      } else {
        dispatch({ type: 'SET_DATA', payload: { connected: false } });
        if (showFeedback) {
          dispatch({
            type: 'SHOW_TOAST',
            payload: { message: 'API offline — operating seamlessly on local cache.', type: 'info' },
          });
        }
      }
    },
    [apiFetch, state.waitlist]
  );

  useEffect(() => {
    refreshData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const findBestTable = useCallback(
    (partySize, preferredZone = 'Any Zone') => {
      const candidates = state.tables
        .filter(t => t.status === 'available' && t.capacity >= Number(partySize))
        .sort((a, b) => a.capacity - b.capacity || a.id - b.id);

      if (preferredZone && preferredZone !== 'Any Zone') {
        const zoneMatch = candidates.find(t => t.zone === preferredZone);
        if (zoneMatch) return zoneMatch;
      }
      return candidates[0] || null;
    },
    [state.tables]
  );

  const createReservation = async (payload) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const response = await apiFetch('/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response) {
      if (response.success) {
        dispatch({ type: 'ADD_RESERVATION', payload: response.data });
        dispatch({ type: 'SHOW_TOAST', payload: { message: response.message, type: 'success' } });
        await refreshData(false);
        return { success: true, data: response.data };
      }
      dispatch({ type: 'SHOW_TOAST', payload: { message: response.message, type: 'error' } });
      dispatch({ type: 'SET_LOADING', payload: false });
      return { success: false, message: response.message };
    }

    // Offline fallback
    const partySize = Number(payload.party_size);
    let assignedTable = null;
    if (payload.table_id) {
      assignedTable = state.tables.find(t => t.id === Number(payload.table_id));
      if (!assignedTable || assignedTable.capacity < partySize) {
        const msg = 'Selected table cannot accommodate this party size.';
        dispatch({ type: 'SHOW_TOAST', payload: { message: msg, type: 'error' } });
        dispatch({ type: 'SET_LOADING', payload: false });
        return { success: false, message: msg };
      }
    } else {
      assignedTable = findBestTable(partySize);
      if (!assignedTable) {
        const msg = `No available table fits a party of ${partySize}. Add them to the Walk-in Waitlist.`;
        dispatch({ type: 'SHOW_TOAST', payload: { message: msg, type: 'error' } });
        dispatch({ type: 'SET_LOADING', payload: false });
        return { success: false, message: msg };
      }
    }

    const newRes = {
      ...payload,
      id: Date.now(),
      party_size: partySize,
      table_id: assignedTable.id,
      table_number: assignedTable.table_number,
      table_zone: assignedTable.zone,
      status: payload.status || 'confirmed',
      preorder_items: payload.preorder_items || [],
    };
    dispatch({ type: 'ADD_RESERVATION', payload: newRes });
    dispatch({
      type: 'SHOW_TOAST',
      payload: {
        message: `Reservation confirmed for ${payload.customer_name} — Table ${assignedTable.table_number} (${assignedTable.zone}).`,
        type: 'success',
      },
    });
    dispatch({ type: 'SET_LOADING', payload: false });
    return { success: true, data: newRes };
  };

  const updateReservation = async (payload) => {
    const response = await apiFetch(`/reservations/${payload.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response?.success) {
      dispatch({ type: 'UPDATE_RESERVATION', payload: response.data });
      dispatch({ type: 'SHOW_TOAST', payload: { message: response.message, type: 'success' } });
      await refreshData(false);
      return { success: true };
    }

    dispatch({ type: 'UPDATE_RESERVATION', payload });
    dispatch({
      type: 'SHOW_TOAST',
      payload: { message: `Reservation #${payload.id} updated.`, type: 'success' },
    });
    return { success: true };
  };

  const deleteReservation = async (resId) => {
    const response = await apiFetch(`/reservations/${resId}`, { method: 'DELETE' });
    if (response?.success) {
      dispatch({ type: 'DELETE_RESERVATION', payload: resId });
      dispatch({ type: 'SHOW_TOAST', payload: { message: response.message, type: 'info' } });
      await refreshData(false);
      return { success: true };
    }

    dispatch({ type: 'DELETE_RESERVATION', payload: resId });
    dispatch({
      type: 'SHOW_TOAST',
      payload: { message: `Reservation #${resId} removed and table released.`, type: 'info' },
    });
    return { success: true };
  };

  const updateTableStatus = async (tableId, status) => {
    const response = await apiFetch(`/tables/${tableId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: tableId, status }),
    });

    if (response?.success) {
      dispatch({ type: 'UPDATE_TABLE_STATUS', payload: { tableId, status } });
      dispatch({ type: 'SHOW_TOAST', payload: { message: response.message, type: 'success' } });
      await refreshData(false);
      return { success: true };
    }

    dispatch({ type: 'UPDATE_TABLE_STATUS', payload: { tableId, status } });
    const tbl = state.tables.find(t => t.id === tableId);
    dispatch({
      type: 'SHOW_TOAST',
      payload: { message: `Table ${tbl?.table_number || tableId} set to ${status}.`, type: 'success' },
    });
    return { success: true };
  };

  const addWaitlistEntry = async (payload) => {
    const response = await apiFetch('/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response?.success) {
      dispatch({ type: 'ADD_WAITLIST', payload: response.data });
      dispatch({ type: 'SHOW_TOAST', payload: { message: response.message, type: 'success' } });
      await refreshData(false);
      return { success: true };
    }

    const entry = { ...payload, id: Date.now(), status: 'waiting' };
    dispatch({ type: 'ADD_WAITLIST', payload: entry });
    dispatch({
      type: 'SHOW_TOAST',
      payload: { message: `${payload.guest_name} added to walk-in queue.`, type: 'success' },
    });
    return { success: true };
  };

  const seatWaitlistParty = async (waitId) => {
    const response = await apiFetch(`/waitlist/${waitId}/seat`, { method: 'POST' });
    if (response) {
      if (response.success) {
        dispatch({ type: 'REMOVE_WAITLIST', payload: waitId });
        dispatch({ type: 'ADD_RESERVATION', payload: response.data });
        dispatch({ type: 'SHOW_TOAST', payload: { message: response.message, type: 'success' } });
        await refreshData(false);
        return { success: true };
      }
      dispatch({ type: 'SHOW_TOAST', payload: { message: response.message, type: 'error' } });
      return { success: false };
    }

    const entry = state.waitlist.find(w => w.id === waitId);
    if (!entry) return { success: false };
    const best = findBestTable(entry.party_size, entry.preferred_zone);
    if (!best) {
      dispatch({
        type: 'SHOW_TOAST',
        payload: { message: `No available table fits a party of ${entry.party_size} right now.`, type: 'error' },
      });
      return { success: false };
    }
    const now = new Date();
    const resObj = {
      id: Date.now(),
      customer_name: entry.guest_name,
      phone: entry.phone,
      email: 'walkin@arsalankitchen.com',
      reservation_date: todayStr(),
      reservation_time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      party_size: entry.party_size,
      special_requests: entry.notes ? `Walk-in: ${entry.notes}` : 'Walk-in seated from queue',
      preorder_items: [],
      table_id: best.id,
      table_number: best.table_number,
      table_zone: best.zone,
      status: 'seated',
    };
    dispatch({ type: 'REMOVE_WAITLIST', payload: waitId });
    dispatch({ type: 'ADD_RESERVATION', payload: resObj });
    dispatch({
      type: 'SHOW_TOAST',
      payload: { message: `${entry.guest_name} seated at Table ${best.table_number} (${best.zone}).`, type: 'success' },
    });
    return { success: true };
  };

  const removeWaitlistEntry = async (waitId) => {
    const response = await apiFetch(`/waitlist/${waitId}`, { method: 'DELETE' });
    dispatch({ type: 'REMOVE_WAITLIST', payload: waitId });
    dispatch({
      type: 'SHOW_TOAST',
      payload: { message: response?.message || 'Removed from walk-in waitlist.', type: 'info' },
    });
  };

  const toggleTheme = () => {
    dispatch({ type: 'SET_THEME', payload: state.theme === 'dark' ? 'light' : 'dark' });
  };

  const closeToast = useCallback(() => dispatch({ type: 'HIDE_TOAST' }), []);

  // Derived metrics
  const totalTables = state.tables.length || 12;
  const availableCount = state.tables.filter(t => t.status === 'available').length;
  const occupiedCount = state.tables.filter(t => t.status === 'occupied').length;
  const reservedCount = state.tables.filter(t => t.status === 'reserved').length;
  const openSeats = state.tables
    .filter(t => t.status === 'available')
    .reduce((sum, t) => sum + Number(t.capacity || 0), 0);
  const totalSeats = state.tables.reduce((sum, t) => sum + Number(t.capacity || 0), 0);
  const expectedGuestsToday = state.reservations
    .filter(r => r.status !== 'cancelled')
    .reduce((sum, r) => sum + (Number(r.party_size) || 0), 0);
  const occupancyRate = Math.round(((occupiedCount + reservedCount) / totalTables) * 100);
  const waitingCount = state.waitlist.length;

  const value = {
    ...state,
    totalTables,
    availableCount,
    occupiedCount,
    reservedCount,
    openSeats,
    totalSeats,
    expectedGuestsToday,
    occupancyRate,
    waitingCount,
    findBestTable,
    createReservation,
    updateReservation,
    deleteReservation,
    updateTableStatus,
    addWaitlistEntry,
    seatWaitlistParty,
    removeWaitlistEntry,
    refreshData,
    toggleTheme,
    closeToast,
  };

  return <KitchenContext.Provider value={value}>{children}</KitchenContext.Provider>;
}

export function useKitchen() {
  const ctx = useContext(KitchenContext);
  if (!ctx) throw new Error('useKitchen must be used within KitchenProvider');
  return ctx;
}
