# 💳 VNPay Sandbox - Hướng dẫn hoàn chỉnh

## 🎯 Mục tiêu:
Sử dụng VNPay Sandbox chính thức thay vì Mock để test thanh toán

## ⚡ Setup nhanh (5 phút):

### Bước 1: Chạy tunnel
```bash
# Chạy script tự động
./start-vnpay-tunnel.bat

# Hoặc thủ công:
npm install -g localtunnel
lt --port 8080 --subdomain vnpay-test
```

### Bước 2: Kiểm tra .env
```env
# File .env đã được cấu hình sẵn:
VNPAY_RETURN_URL=https://vnpay-test.loca.lt/api/vnpay/return
```

### Bước 3: Restart backend
```bash
npm start
```

### Bước 4: Test VNPay
1. Vào **Quản lý hóa đơn**
2. Chọn **Thanh toán** → **VNPay**
3. Sử dụng thông tin NCB test:
   - Số thẻ: `9704198526191432198`
   - Tên: `NGUYEN VAN A`
   - Ngày: `07/15`
   - Mật khẩu: `123456`

## 🔧 Troubleshooting:

### Lỗi "Không tìm thấy website" (Error Code 72):
- ✅ Kiểm tra tunnel đang chạy
- ✅ Kiểm tra VNPAY_RETURN_URL trong .env
- ✅ Restart backend sau khi thay đổi .env

### Lỗi "Failed to fetch":
- ✅ Kiểm tra backend đang chạy port 8080
- ✅ Kiểm tra frontend đang chạy port 3000

### Lỗi "Invalid signature":
- ✅ Kiểm tra VNPAY_HASH_SECRET = "SECRETKEY"
- ✅ Kiểm tra VNPAY_TMN_CODE = "2QXUI4B4"

## 🎉 Kết quả mong đợi:
✅ VNPay mở thành công
✅ Nhập thông tin NCB test
✅ Thanh toán thành công
✅ Redirect về trang quản lý
✅ Trạng thái hóa đơn được cập nhật

## 📋 VNPay Test Data:
```
Bank: NCB (Ngân hàng Quốc Dân)
Card: 9704198526191432198
Name: NGUYEN VAN A
Issue: 07/15
Password: 123456
OTP: 123456 (hoặc 111111)
```

## 🔗 Tài liệu tham khảo:
- [VNPay Sandbox](https://sandbox.vnpayment.vn/)
- [LocalTunnel](https://localtunnel.github.io/www/)
- [Ngrok](https://ngrok.com/)

---
**Lưu ý**: Giữ tunnel chạy trong suốt quá trình test VNPay!