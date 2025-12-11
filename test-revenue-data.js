const db = require('./src/models');
const moment = require('moment');

async function testRevenueData() {
    try {
        console.log("=== Testing Revenue Data ===");
        
        // Kiểm tra tổng số History records
        const totalHistories = await db.History.count();
        console.log(`📊 Total History records: ${totalHistories}`);
        
        // Kiểm tra số History records đã thanh toán
        const paidHistories = await db.History.count({
            where: { paymentStatus: true }
        });
        console.log(`💰 Paid History records: ${paidHistories}`);
        
        // Lấy một vài records gần nhất để xem
        const recentHistories = await db.History.findAll({
            limit: 5,
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'createdAt', 'totalFee', 'paymentStatus', 'paymentMethod'],
            raw: true
        });
        
        console.log("\n📋 Recent History records:");
        recentHistories.forEach((history, index) => {
            console.log(`${index + 1}. ID: ${history.id}, Date: ${moment(history.createdAt).format('YYYY-MM-DD')}, Fee: ${history.totalFee}, Paid: ${history.paymentStatus}, Method: ${history.paymentMethod || 'N/A'}`);
        });
        
        // Test API call với khoảng thời gian rộng hơn
        const startDate = moment().subtract(30, 'days').format('YYYY-MM-DD');
        const endDate = moment().format('YYYY-MM-DD');
        
        console.log(`\n🔍 Testing revenue API for range: ${startDate} to ${endDate}`);
        
        const adminService = require('./src/services/adminService');
        const result = await adminService.getRevenueByDateRange(startDate, endDate);
        
        console.log("📈 API Result:", JSON.stringify(result, null, 2));
        
        process.exit(0);
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
}

testRevenueData();