import { axiosInstance } from "../../utils/axios";
import { userActions } from "./user-slice";

export const getSignup = (user) => async (dispatch) => {
  try {
    dispatch(userActions.getSignupRequest());
    const { data } = await axiosInstance.post("/v1/rent/user/signup", user);
    if (data.token) localStorage.setItem("homelyhub_token", data.token);
    dispatch(userActions.getSignupDetails(data.user));
    return data.user;
  } catch (error) {
    const msg = error.response?.data?.message || error.message;
    dispatch(userActions.getError(msg));
    throw new Error(msg);
  }
};

export const getLogin = (credentials) => async (dispatch) => {
  try {
    dispatch(userActions.getLoginRequest());
    const { data } = await axiosInstance.post("/v1/rent/user/login", credentials);
    if (data.token) localStorage.setItem("homelyhub_token", data.token);
    dispatch(userActions.getLoginDetails(data.user));
    return data.user;
  } catch (error) {
    const msg = error.response?.data?.message || error.message;
    dispatch(userActions.getError(msg));
    throw new Error(msg);
  }
};

export const currentUser = () => async (dispatch) => {
  const token = localStorage.getItem("homelyhub_token");
  if (!token) {
    dispatch(userActions.getCurrentUser(null));
    return;
  }
  try {
    dispatch(userActions.getCurrentUserRequest());
    const { data } = await axiosInstance.get("/v1/rent/user/me");
    dispatch(userActions.getCurrentUser(data.user));
  } catch {
    localStorage.removeItem("homelyhub_token");
    dispatch(userActions.getCurrentUser(null));
  }
};

export const updateUser = (updateData) => async (dispatch) => {
  try {
    dispatch(userActions.getUpdateUserRequest());
    const { data } = await axiosInstance.patch("/v1/rent/user/updateMe", updateData);
    dispatch(userActions.getCurrentUser(data.user));
    return data.user;
  } catch (error) {
    const msg = error.response?.data?.message || error.message;
    dispatch(userActions.getError(msg));
    throw new Error(msg);
  }
};

export const updatePassword = (passwords) => async (dispatch) => {
  try {
    dispatch(userActions.getUpdateUserRequest());
    const { data } = await axiosInstance.patch(
      "/v1/rent/user/updateMyPassword",
      passwords
    );
    if (data.token) localStorage.setItem("homelyhub_token", data.token);
    dispatch(userActions.getCurrentUser(data.user));
    return data;
  } catch (error) {
    const msg = error.response?.data?.message || error.message;
    dispatch(userActions.getError(msg));
    throw new Error(msg);
  }
};

export const forgotPassword = (email) => async () => {
  try {
    const { data } = await axiosInstance.post("/v1/rent/user/forgotPassword", {
      email,
    });
    return data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
};

export const resetPassword = (token, passwords) => async (dispatch) => {
  try {
    const { data } = await axiosInstance.patch(
      `/v1/rent/user/resetPassword/${token}`,
      passwords
    );
    if (data.token) localStorage.setItem("homelyhub_token", data.token);
    dispatch(userActions.getLoginDetails(data.user));
    return data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
};

export const toggleWishlist = (propertyId) => async (dispatch, getState) => {
  const pid = String(propertyId);
  const { isAuthenticated, wishlist } = getState().user;

  if (!isAuthenticated) {
    const exists = wishlist.includes(pid);
    const next = exists ? wishlist.filter((id) => id !== pid) : [pid, ...wishlist];
    localStorage.setItem("homelyhub_wishlist", JSON.stringify(next));
    dispatch(userActions.setWishlist(next));
    return !exists;
  }

  try {
    const { data } = await axiosInstance.post(`/v1/rent/user/wishlist/${pid}`);
    dispatch(userActions.setWishlist(data.wishlist));
    return data.saved;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
};

export const Logout = () => async (dispatch) => {
  try {
    await axiosInstance.get("/v1/rent/user/logout");
  } catch {
    // ignore logout error
  } finally {
    localStorage.removeItem("homelyhub_token");
    dispatch(userActions.getLogout());
  }
};
