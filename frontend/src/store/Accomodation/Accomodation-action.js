import { accomodationActions } from "./Accomodation-slice";
import { axiosInstance } from "../../utils/axios";
import { invalidatePropertiesCache } from "../Property/property-action";
import { invalidatePropertyDetailCache } from "../PropertyDetails/propertyDetails-action";

export const createAccomodation = (accomodationData) => async (dispatch) => {
  try {
    dispatch(accomodationActions.getAccomodationRequest());

    const response = await axiosInstance.post(
      "/v1/rent/user/newAccommodation",
      accomodationData
    );

    if (!response) {
      throw new Error("Could not create accommodation");
    }

    invalidatePropertiesCache();
    return response.data;
  } catch (error) {
    dispatch(
      accomodationActions.getErrors(
        error.response?.data?.message || error.message
      )
    );

    throw error;
  }
};

export const getAllAccomodation = () => async (dispatch) => {
  try {
    dispatch(accomodationActions.getAccomodationRequest());

    const { data } = await axiosInstance.get(
      "/v1/rent/user/myAccommodation"
    );

    const accom = data.data;

    dispatch(accomodationActions.getAccomodation(accom));

    return accom;
  } catch (error) {
    dispatch(
      accomodationActions.getErrors(
        error.response?.data?.message || error.message
      )
    );

    throw error;
  }
};

export const updateAccomodation = (id, accomodationData) => async (dispatch) => {
  try {
    dispatch(accomodationActions.getAccomodationRequest());
    const { data } = await axiosInstance.patch(
      `/v1/rent/listing/${id}`,
      accomodationData
    );
    invalidatePropertiesCache();
    invalidatePropertyDetailCache(id);
    return data.data;
  } catch (error) {
    dispatch(
      accomodationActions.getErrors(
        error.response?.data?.message || error.message
      )
    );
    throw error;
  }
};

export const deleteAccomodation = (id) => async (dispatch, getState) => {
  try {
    await axiosInstance.delete(`/v1/rent/listing/${id}`);
    invalidatePropertiesCache();
    invalidatePropertyDetailCache(id);
    const current = getState().accomodation.accomodation || [];
    dispatch(
      accomodationActions.getAccomodation(
        current.filter((item) => String(item._id) !== String(id))
      )
    );
  } catch (error) {
    dispatch(
      accomodationActions.getErrors(
        error.response?.data?.message || error.message
      )
    );
    throw error;
  }
};
