import { redirect } from "react-router";
import axios from "axios";

const API_URL = "http://localhost:3000/api/buyer";

const buyerLoader = async () => {
  // 1. Authentication check
  const token = localStorage.getItem("token");

  if (!token) {
    return redirect("/login");
  }

  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    // 2. Fetch buyer profile and addresses
    const [profileResponse, addressResponse] = await Promise.all([
      axios.get(`${API_URL}/profile`, config),
      axios.get(`${API_URL}/addresses`, config),
    ]);

    // 3. Extract buyer data
    const buyerData = profileResponse.data.data;
    const addresses = addressResponse.data.addresses || [];

    // 4. Return combined data
    return {
      ...buyerData,
      addresses,
    };
  } catch (error) {
    console.error("Buyer loader error:", error);

    // 5. Handle unauthorized access
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      return redirect("/login");
    }

    throw error;
  }
};

export default buyerLoader;
