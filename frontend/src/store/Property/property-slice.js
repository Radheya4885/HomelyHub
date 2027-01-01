import { createSlice } from "@reduxjs/toolkit";

const defaultSearchParams = {
  city: "",
  guests: "",
  propertyType: "",
  roomType: "",
  minPrice: "",
  maxPrice: "",
  amenities: [],
  page: 1,
  limit: 30,
};

const propertySlice = createSlice({
  name: "property",
  initialState: {
    properties: [],
    totalProperties: 0,
    totalCount: 0,
    page: 1,
    limit: 30,
    totalPages: 1,
    searchParams: { ...defaultSearchParams },
    error: null,
    loading: false,
  },
  reducers: {
    getRequest(state) {
      state.loading = true;
      state.error = null;
    },
    getProperties(state, action) {
      state.properties = action.payload.data || [];
      state.totalProperties =
        action.payload.no_of_responses ?? state.properties.length;
      state.totalCount =
        action.payload.totalCount ?? state.properties.length;
      state.page = action.payload.page ?? state.searchParams.page;
      state.limit = action.payload.limit ?? state.searchParams.limit;
      state.totalPages = action.payload.totalPages ?? 1;
      state.loading = false;
    },
    updateSearchParams(state, action) {
      state.searchParams = {
        ...state.searchParams,
        ...action.payload,
        // Reset to page 1 when filters change unless page is explicitly specified
        page: action.payload.page !== undefined ? action.payload.page : 1,
      };
    },
    resetSearchParams(state) {
      state.searchParams = { ...defaultSearchParams };
    },
    getErrors(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const propertyAction = propertySlice.actions;
export default propertySlice;
