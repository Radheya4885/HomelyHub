import { axiosInstance } from "../../utils/axios";
import { propertyAction } from "./property-slice";

const CACHE_TTL_MS = 30 * 1000;
const listCache = new Map();

export const invalidatePropertiesCache = () => {
  listCache.clear();
};

export const getAllProperties = (options = {}) => async (dispatch, getState) => {
  const { force = false } = options;
  const { searchParams } = getState().properties;

  const params = {
    page: searchParams.page || 1,
    limit: searchParams.limit || 30,
  };
  if (searchParams.city) params.city = searchParams.city;
  if (searchParams.guests) params.guests = searchParams.guests;
  if (searchParams.propertyType) params.propertyType = searchParams.propertyType;
  if (searchParams.roomType) params.roomType = searchParams.roomType;
  if (searchParams.minPrice) params.minPrice = searchParams.minPrice;
  if (searchParams.maxPrice) params.maxPrice = searchParams.maxPrice;
  if (Array.isArray(searchParams.amenities) && searchParams.amenities.length > 0) {
    params.amenities = [...searchParams.amenities].sort().join(",");
  }

  const cacheKey = JSON.stringify(params);
  const cached = listCache.get(cacheKey);
  if (!force && cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    dispatch(propertyAction.getProperties(cached.data));
    return;
  }

  try {
    dispatch(propertyAction.getRequest());
    const response = await axiosInstance.get("/v1/rent/listing", { params });
    listCache.set(cacheKey, { data: response.data, ts: Date.now() });
    dispatch(propertyAction.getProperties(response.data));
  } catch (error) {
    dispatch(
      propertyAction.getErrors(
        error.response?.data?.message || error.message || "Failed to load listings"
      )
    );
  }
};
