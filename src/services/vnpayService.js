import axios from "axios";

// Create axios instance with explicit base URL
const vnpayAxios = axios.create({
    baseURL: 'http://localhost:8080',
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 10000
});

// Add response interceptor for better error handling
vnpayAxios.interceptors.response.use(
    (response) => {
        console.log("✅ VNPay API Response:", response);
        return response;
    },
    (error) => {
        console.error("❌ VNPay API Error:", error);
        if (error.response) {
            console.error("Response data:", error.response.data);
            console.error("Response status:", error.response.status);
        }
        return Promise.reject(error);
    }
);

// Tạo URL thanh toán VNPay
const createVnpayPaymentUrl = (data) => {
    console.log("📤 VNPay Service - Sending data:", data);
    return vnpayAxios.post("/api/vnpay/create-payment-url", data);
};

// Kiểm tra trạng thái thanh toán
const checkVnpayPaymentStatus = (historyId) => {
    return vnpayAxios.get(`/api/vnpay/check-payment-status?historyId=${historyId}`);
};

export {
    createVnpayPaymentUrl,
    checkVnpayPaymentStatus
};
