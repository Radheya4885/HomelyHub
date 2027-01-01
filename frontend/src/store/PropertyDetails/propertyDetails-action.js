import { axiosInstance } from "../../utils/axios";
import { propertyDetailsAction } from "./propertyDetails-slice";

const CACHE_TTL_MS = 30 * 1000;
const detailsCache = new Map();

export const invalidatePropertyDetailCache = (id) => {
  if (id) detailsCache.delete(String(id));
  else detailsCache.clear();
};

export const getPropertyDetails = (id, options = {}) => async (dispatch) => {
  const { force = false } = options;
  const key = String(id);
  const cached = detailsCache.get(key);
  if (!force && cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    dispatch(propertyDetailsAction.getPropertyDetails(cached.data));
    return;
  }

  try {
    dispatch(propertyDetailsAction.getListRequest());
    const { data } = await axiosInstance.get(`/v1/rent/listing/${id}`);
    detailsCache.set(key, { data: data.data, ts: Date.now() });
    dispatch(propertyDetailsAction.getPropertyDetails(data.data));
  } catch (error) {
    dispatch(
      propertyDetailsAction.getErrors(
        error.response?.data?.message || error.message || "Property not found"
      )
    );
  }
};
