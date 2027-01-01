import { axiosInstance } from "../utils/axios";

export const getAiDescription = async (values) => {
  const { data } = await axiosInstance.post(
    "/v1/rent/user/generateDescription",
    values
  );
  return data.description;
};
