// Simple VNPay test script
const axios = require('axios');

async function testVNPay() {
    console.log("🧪 Testing VNPay Integration...");
    
    try {
        // Test 1: Check if backend is running
        console.log("1️⃣ Testing backend connection...");
        const healthCheck = await axios.get('http://localhost:8080/api/vnpay/test-config');
        console.log("✅ Backend is running:", healthCheck.status);
        
        // Test 2: Create payment URL
        console.log("2️⃣ Testing VNPay payment URL creation...");
        const paymentData = {
            historyId: 'test_' + Date.now(),
            amount: 50000,
            orderInfo: 'Test VNPay Payment - Nha Khoa',
            patientName: 'Test Patient',
            patientEmail: 'test@example.com'
        };
        
        const response = await axios.post('http://localhost:8080/api/vnpay/create-payment-url', paymentData);
        
        if (response.data && response.data.errCode === 0) {
            console.log("✅ VNPay URL created successfully!");
            console.log("🔗 Payment URL:", response.data.data.paymentUrl);
            console.log("📋 TxnRef:", response.data.data.txnRef);
            
            // Validate URL
            const url = response.data.data.paymentUrl;
            if (url.includes('sandbox.vnpayment.vn') && url.includes('vnp_TmnCode=EB1G5UW6')) {
                console.log("✅ URL validation passed!");
            } else {
                console.log("❌ URL validation failed!");
            }
        } else {
            console.log("❌ VNPay URL creation failed:", response.data);
        }
        
    } catch (error) {
        console.error("❌ Test failed:", error.message);
        if (error.response) {
            console.error("Response status:", error.response.status);
            console.error("Response data:", error.response.data);
        }
    }
}

// Run test
testVNPay();