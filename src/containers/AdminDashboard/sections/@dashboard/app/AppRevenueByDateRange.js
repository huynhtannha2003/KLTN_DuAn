import React, { useState, useEffect } from "react";
import ReactApexChart from "react-apexcharts";
// material
import { Card, CardHeader, Box } from "@mui/material";
// antd
import { DatePicker, message } from "antd";
import dayjs from "dayjs";
//
import { BaseOptionChart } from "../../../components/charts";
import { getRevenueByDateRange } from "../../../../../services/userService";

const { RangePicker } = DatePicker;

export default function AppRevenueByDateRange() {
  const [chartData, setChartData] = useState([]);
  const [labels, setLabels] = useState([]);
  const [selectedDateRange, setSelectedDateRange] = useState([
    dayjs().subtract(7, "days"),
    dayjs(),
  ]);

  // Fetch data based on date range
  const fetchRevenueData = async (startDate, endDate) => {
    try {
      const formattedStartDate = startDate.format("YYYY-MM-DD");
      const formattedEndDate = endDate.format("YYYY-MM-DD");

      const res = await getRevenueByDateRange(
        formattedStartDate,
        formattedEndDate
      );
      if (res && res.errCode === 0) {
        const data = res.data;
        console.debug("fetchRevenueData: received data:", data);

        // Helper to normalize formatted currency strings into numbers
        const parseNumber = (v) => {
          if (v === null || v === undefined) return 0;
          if (typeof v === "number") return v;
          const cleaned = String(v).replace(/[^0-9.-]+/g, "");
          const n = parseFloat(cleaned);
          return Number.isFinite(n) ? n : 0;
        };

        // Normalize to array and ensure numeric values
        const arr = Array.isArray(data) ? data : [];
        
        // Handle new format with invoices array or old format
        const revenueData = arr.map((item) => {
          if (!item) return 0;
          
          // New format: item has revenue field directly
          if (item.revenue !== undefined) {
            return parseNumber(item.revenue);
          }
          
          // Fallback to other possible fields
          const raw = item.totalRevenue || item.total || item.value;
          return parseNumber(raw);
        });
        
        const dateLabels = arr.map((item) => (item && item.date ? dayjs(item.date).format("DD/MM/YYYY") : ""));

        console.debug("fetchRevenueData: API response:", data);
        console.debug("fetchRevenueData: processed revenueData:", revenueData, "labels:", dateLabels);

        // Validate series numeric data before setting state to avoid ApexCharts runtime errors
        const isNumericSeries = revenueData.every((v) => Number.isFinite(v));
        const hasValidData = revenueData.length > 0 && revenueData.some(v => v > 0);
        
        if (!isNumericSeries || dateLabels.length !== revenueData.length) {
          console.warn("fetchRevenueData: invalid chart data, skipping chart render", { revenueData, dateLabels });
          message.warning("Dữ liệu biểu đồ không hợp lệ.");
          setChartData([]);
          setLabels([]);
          return;
        }

        if (!hasValidData) {
          console.warn("fetchRevenueData: no revenue data found for selected period");
          message.info("Không có doanh thu trong khoảng thời gian được chọn.");
          setChartData([]);
          setLabels([]);
          return;
        }

        // Always render as bar so single datapoints remain visible as bars
        setChartData([{ name: "Doanh thu", data: revenueData, type: "bar" }]);
        setLabels(dateLabels);
        
        console.log("✅ Chart data updated successfully:", { revenueData, dateLabels });
      } else {
        console.warn("API returned error or no data:", res);
        message.warning("Không có dữ liệu doanh thu trong khoảng thời gian này.");
        setChartData([]);
        setLabels([]);
      }
    } catch (error) {
      console.error("Error fetching revenue data:", error);
      message.error("Lỗi khi tải dữ liệu.");
    }
  };

  useEffect(() => {
    const [startDate, endDate] = selectedDateRange;
    fetchRevenueData(startDate, endDate);
  }, [selectedDateRange]);

  // Build chart options safely
  const baseOptions = typeof BaseOptionChart === 'function' ? BaseOptionChart() : {};
  const chartOptions = {
    ...baseOptions,
    chart: {
      ...(baseOptions.chart || {}),
      type: 'bar',
      zoom: { enabled: false },
    },
    stroke: { ...(baseOptions.stroke || {}), width: [2] },
    plotOptions: {
      ...(baseOptions.plotOptions || {}),
      bar: { ...(baseOptions.plotOptions && baseOptions.plotOptions.bar ? baseOptions.plotOptions.bar : {}), columnWidth: '30%', borderRadius: 4 },
    },
    xaxis: { ...(baseOptions.xaxis || {}), categories: labels },
    yaxis: {
      ...(baseOptions.yaxis || {}),
      labels: {
        formatter: (value) =>
          new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value),
      },
    },
    tooltip: {
      ...(baseOptions.tooltip || {}),
      shared: true,
      intersect: false,
      y: {
        formatter: (y) =>
          y
            ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(y)
            : y,
      },
    },
  };

  return (
    <Card 
      sx={{
        background: 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(10px)',
        borderRadius: 3,
        border: '1px solid rgba(255, 255, 255, 0.5)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
        }
      }}
    >
      <CardHeader
        title={"Doanh thu theo khoảng thời gian"}
        subheader="Chọn khoảng ngày để xem doanh thu"
        sx={{
          '& .MuiCardHeader-title': {
            background: 'linear-gradient(45deg, #55a3ff 30%, #003d82 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontWeight: 700,
          },
          '& .MuiCardHeader-subheader': {
            color: '#666',
            fontWeight: 500,
          }
        }}
      />
      <Box sx={{ p: 3 }}>
        <RangePicker
          value={selectedDateRange}
          onChange={(dates) => {
            if (dates && dates[0] && dates[1]) {
              setSelectedDateRange(dates);
            } else {
              message.warning("Vui lòng chọn khoảng ngày hợp lệ.");
            }
          }}
          format="YYYY-MM-DD"
          style={{
            borderRadius: '8px',
            border: '2px solid #e3f2fd',
            padding: '8px 12px',
          }}
        />
      </Box>
      <Box sx={{ p: 3, pb: 2 }} dir="ltr">
        {chartData.length !== 0 && labels.length !== 0 ? (
          <ReactApexChart type="bar" series={chartData} options={chartOptions} height={220} />
        ) : (
          <Box 
            sx={{ 
              padding: 3, 
              color: '#666', 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
              borderRadius: 2,
              fontWeight: 500,
            }}
          >
            Không có dữ liệu để hiển thị biểu đồ.
          </Box>
        )}
      </Box>
    </Card>
  );
}