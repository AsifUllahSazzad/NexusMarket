import axios from "axios";

const merchantDashboardLoader = async () => {
  try {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Response("Unauthorized. Please log in again.", {
        status: 401,
      });
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    const [productsResponse, storeResponse, merchantProfileResponse] = await Promise.all([
      axios.get("http://localhost:3000/api/merchant/products", config),

      axios.get("http://localhost:3000/api/merchant/store/profile", config),

      axios.get("http://localhost:3000/api/merchant/profile", config),
    ]);

    // console.log(merchantProfileResponse.data?.application)

    return {
      products: productsResponse.data.products || [],
      storeProfile: storeResponse.data.hasStore || null,
      merchantProfile: merchantProfileResponse.data.application || null,
    };
  } catch (error) {
    console.error("Failed to load merchant dashboard:", error);

    if (error.response?.status === 401) {
      throw new Response("Your session has expired. Please log in again.", {
        status: 401,
      });
    }

    throw new Response(
      error.response?.data?.message || "Failed to load merchant dashboard.",
      {
        status: error.response?.status || 500,
      },
    );
  }
};

export default merchantDashboardLoader;
