import React, { useState, useEffect } from "react";
import ReactApexChart from "react-apexcharts";
// material
import { Card, CardHeader, Box } from "@mui/material";
//
import { BaseOptionChart } from "../../../components/charts";
import { getTopThreeDoctorOfTheYear } from "../../../../../services/userService";

export default function AppTopThreeDoctorsOfTheYear() {
  const [chartData, setChartData] = useState([]);
  const [chartLabels, setChartLabels] = useState([]);

  useEffect(() => {
    fetchTopDoctorsData();
  }, []);

  const fetchTopDoctorsData = async () => {
    try {
      const res = await getTopThreeDoctorOfTheYear();
      if (res && res.errCode === 0) {
        const doctorsData = res.data.dataRevenueThreeDoctor || [];
        
        if (doctorsData.length > 0) {
          // Tạo labels cho các tháng
          const months = [
            'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
            'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
          ];
          
          // Tạo series data cho từng bác sĩ
          const series = doctorsData.map((doctor, index) => {
            const monthlyRevenue = [];
            for (let i = 0; i < 12; i++) {
              const revenueKey = `revenueMonth${i}`;
              monthlyRevenue.push(doctor.dataRevenue12Month[revenueKey] || 0);
            }
            
            return {
              name: `${doctor.lastName} ${doctor.firstName}`,
              data: monthlyRevenue
            };
          });
          
          setChartData(series);
          setChartLabels(months);
        }
      }
    } catch (error) {
      console.error("Error fetching top doctors data:", error);
    }
  };

  const baseOptions = typeof BaseOptionChart === 'function' ? BaseOptionChart() : {};
  const chartOptions = {
    ...baseOptions,
    chart: {
      ...(baseOptions.chart || {}),
      type: 'line',
      zoom: { enabled: false },
    },
    stroke: { 
      ...(baseOptions.stroke || {}), 
      width: 3,
      curve: 'smooth'
    },
    xaxis: { 
      ...(baseOptions.xaxis || {}), 
      categories: chartLabels 
    },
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
          y ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(y) : y,
      },
    },
    colors: ['#00AB55', '#FF4842', '#1890FF'],
    legend: {
      position: 'top',
      horizontalAlign: 'right',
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
        title="Top 3 Bác Sĩ Có Doanh Thu Cao Nhất"
        subheader="Doanh thu theo từng tháng trong năm"
        sx={{
          '& .MuiCardHeader-title': {
            background: 'linear-gradient(45deg, #00AB55 30%, #007B55 90%)',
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
      <Box sx={{ p: 3, pb: 2 }} dir="ltr">
        {chartData.length > 0 ? (
          <ReactApexChart 
            type="line" 
            series={chartData} 
            options={chartOptions} 
            height={364} 
          />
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
