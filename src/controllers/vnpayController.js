import vnpayService from '../services/vnpayService';

// Tạo URL thanh toán VNPay
const createPaymentUrl = async (req, res) => {
    try {
        console.log("=== VNPay Controller Debug ===");
        console.log("📥 Received request to create VNPay payment URL");
        console.log("Request method:", req.method);
        console.log("Request URL:", req.url);
        console.log("Request headers:", req.headers);
        console.log("Request body:", req.body);
        console.log("Request params:", req.params);
        console.log("Request query:", req.query);

        console.log("🔄 Calling VNPay service...");
        const result = await vnpayService.createPaymentUrl(req, res);

        console.log("✅ VNPay service result:", result);
        console.log("=== End VNPay Controller Debug ===");

        return res.status(200).json(result);
    } catch (error) {
        console.error("=== VNPay Controller Error ===");
        console.error("❌ Error in createPaymentUrl controller:");
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
        console.error("Request body:", req.body);
        console.error("=== End VNPay Controller Error ===");

        return res.status(500).json({
            errCode: -1,
            errMessage: "Error from server",
            error: error.message
        });
    }
};

// Xử lý callback từ VNPay
const handleVnpayReturn = async (req, res) => {
    try {
        console.log("VNPay return callback:", req.query);

        const result = await vnpayService.handleVnpayReturn(req, res);

        // Redirect về frontend với kết quả
        const { errCode, data } = result;
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

        if (errCode === 0) {
            // Thanh toán thành công - chuyển về trang quản lý hóa đơn
            console.log("✅ VNPay payment successful, redirecting to ManageBill...");
            const redirectUrl = `${frontendUrl}/admin-dashboard/receptionist/manage-bills?vnpay=success&historyId=${data.historyId}&message=${encodeURIComponent('Thanh toán VNPay thành công!')}`;
            return res.redirect(redirectUrl);
        } else {
            // Thanh toán thất bại - cũng chuyển về trang quản lý hóa đơn
            console.log("❌ VNPay payment failed, redirecting to ManageBill...");
            const redirectUrl = `${frontendUrl}/admin-dashboard/receptionist/manage-bills?vnpay=failed&code=${data?.code || 'unknown'}&message=${encodeURIComponent(data?.message || result.errMessage || 'Thanh toán VNPay thất bại!')}`;
            return res.redirect(redirectUrl);
        }

    } catch (error) {
        console.error("Error in handleVnpayReturn controller:", error);

        // Redirect về frontend với lỗi
        const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment-result?status=error&message=${encodeURIComponent('Có lỗi xảy ra trong quá trình xử lý thanh toán')}`;
        return res.redirect(redirectUrl);
    }
};

// API để kiểm tra trạng thái thanh toán
const checkPaymentStatus = async (req, res) => {
    try {
        const { historyId } = req.query;

        if (!historyId) {
            return res.status(400).json({
                errCode: 1,
                errMessage: "Missing historyId parameter"
            });
        }

        // Import db ở đây để tránh circular dependency
        const db = require('../models/index');

        const history = await db.History.findOne({
            where: { id: historyId },
            attributes: ['id', 'paymentStatus', 'paymentMethod', 'totalFee'],
            raw: true
        });

        if (!history) {
            return res.status(404).json({
                errCode: 2,
                errMessage: "History not found"
            });
        }

        return res.status(200).json({
            errCode: 0,
            errMessage: "Get payment status success",
            data: {
                historyId: history.id,
                paymentStatus: history.paymentStatus,
                paymentMethod: history.paymentMethod,
                totalFee: history.totalFee
            }
        });

    } catch (error) {
        console.error("Error in checkPaymentStatus controller:", error);
        return res.status(500).json({
            errCode: -1,
            errMessage: "Error from server",
            error: error.message
        });
    }
};

// Test VNPay Sandbox configuration
const testVnpayConfig = async (req, res) => {
    try {
        console.log("=== VNPay Sandbox Config Test ===");
        
        const returnUrl = process.env.VNPAY_RETURN_URL || "Not set";
        const isLocalhost = returnUrl.includes('localhost');
        const isNgrok = returnUrl.includes('ngrok');
        
        // Test data
        const testData = {
            historyId: 'test_' + Date.now(),
            amount: 50000,
            orderInfo: 'Test VNPay Sandbox - Nha Khoa',
            patientName: 'Test Patient',
            patientEmail: 'test@example.com'
        };
        
        console.log("Test data:", testData);
        
        // Create test request object
        const testReq = {
            body: testData,
            headers: {
                'x-forwarded-for': '127.0.0.1'
            },
            connection: {
                remoteAddress: '127.0.0.1'
            },
            ip: '127.0.0.1'
        };
        
        const result = await vnpayService.createPaymentUrl(testReq, res);
        
        console.log("Test result:", result);
        console.log("=== End VNPay Sandbox Config Test ===");
        
        return res.status(200).json({
            success: true,
            message: "VNPay Sandbox configuration test completed",
            testData: testData,
            result: result,
            config: {
                vnpayUrl: process.env.VNPAY_URL || "Not set",
                tmnCode: process.env.VNPAY_TMN_CODE || "Not set",
                returnUrl: returnUrl,
                hashSecretSet: !!process.env.VNPAY_HASH_SECRET,
                isLocalhost: isLocalhost,
                isNgrok: isNgrok
            },
            warnings: isLocalhost ? [
                "⚠️ ReturnUrl is localhost - will cause Error Code 72",
                "📋 Solution: Use ngrok to create public URL",
                "🔗 See setup-ngrok.md for instructions"
            ] : [],
            recommendations: isNgrok ? [
                "✅ Using ngrok URL - should work correctly",
                "🏦 Test with NCB: 9704198526191432198 | NGUYEN VAN A | 07/15 | 123456"
            ] : [
                "🔧 For localhost testing, use ngrok",
                "🏦 Test with NCB: 9704198526191432198 | NGUYEN VAN A | 07/15 | 123456"
            ]
        });
        
    } catch (error) {
        console.error("VNPay config test error:", error);
        return res.status(500).json({
            success: false,
            message: "VNPay Sandbox configuration test failed",
            error: error.message
        });
    }
};

export default {
    createPaymentUrl,
    handleVnpayReturn,
    checkPaymentStatus,
    testVnpayConfig
};
