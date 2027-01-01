import { createSlice } from "@reduxjs/toolkit";

const loadGuestWishlist = () => {
  try {
    const raw = localStorage.getItem("homelyhub_wishlist");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const userSlice = createSlice({
  name: "user",
  initialState: {
    isAuthenticated: false,
    loading: false,
    user: null,
    wishlist: loadGuestWishlist(),
    errors: null,
    success: false,
  },
  reducers: {
    getSignupRequest(state) {
      state.loading = true;
      state.errors = null;
    },
    getSignupDetails(state, action) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.wishlist = (action.payload?.wishlist || []).map(String);
      state.loading = false;
    },
    getLoginRequest(state) {
      state.loading = true;
      state.errors = null;
    },
    getLoginDetails(state, action) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.wishlist = (action.payload?.wishlist || []).map(String);
      state.loading = false;
    },
    getError(state, action) {
      state.errors = action.payload;
      state.loading = false;
    },
    getCurrentUserRequest(state) {
      state.loading = true;
    },
    getCurrentUser(state, action) {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      if (action.payload) {
        state.wishlist = (action.payload.wishlist || []).map(String);
      } else {
        state.wishlist = loadGuestWishlist();
      }
      state.loading = false;
    },
    getUpdateUserRequest(state) {
      state.loading = true;
      state.errors = null;
    },
    setWishlist(state, action) {
      state.wishlist = (action.payload || []).map(String);
    },
    getLogout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.wishlist = loadGuestWishlist();
      state.loading = false;
    },
    clearError(state) {
      state.errors = null;
    },
  },
});

export const userActions = userSlice.actions;
export default userSlice;
