import React, { Component } from "react";
import { connect } from "react-redux";
import "./Chatbot.scss";
import { searchServicesForChatbot } from "../../services/specialtyService";

class Chatbot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isOpen: false,
      messages: [],
      inputMessage: "",
      isTyping: false,
    };
  }

  componentDidMount() {
    // Tạo tin nhắn chào mừng cá nhân hóa
    this.createWelcomeMessage();
  }

  createWelcomeMessage = () => {
    const { userInfo } = this.props;
    let welcomeText = "Xin chào! Tôi là trợ lý ảo của Nha Khoa được hỗ trợ bởi Gemini AI. Tôi có thể giúp bạn những gì? 🤖✨";

    if (userInfo && (userInfo.firstName || userInfo.lastName)) {
      const name = userInfo.firstName || userInfo.lastName;
      welcomeText = `Xin chào ${name}! Tôi là trợ lý ảo thông minh của Nha Khoa. Rất vui được hỗ trợ bạn hôm nay! 😊🦷`;
    }

    const welcomeMessage = {
      id: 1,
      text: welcomeText,
      isBot: true,
      timestamp: new Date(),
    };

    this.setState({
      messages: [welcomeMessage]
    });
  };

  // Danh sách câu hỏi và trả lời cố định
  botResponses = [
    {
      keywords: ["giờ", "mở", "đóng", "cửa", "hoạt động", "làm việc"],
      response: "Nha khoa hoạt động từ 8:00 - 17:30 từ thứ 2 đến thứ 7. Chủ nhật nghỉ. Bạn có thể đặt lịch online 24/7!",
    },
    {
      keywords: ["giá", "chi phí", "phí", "tiền", "bao nhiêu"],
      response: "Chi phí điều trị phụ thuộc vào từng trường hợp cụ thể. Bạn có thể đặt lịch tư vấn miễn phí để được báo giá chính xác nhất!",
    },
    {
      keywords: ["đặt lịch", "hẹn", "booking", "appointment"],
      response: "Bạn có thể đặt lịch ngay trên website này! Chọn dịch vụ, bác sĩ và thời gian phù hợp. Rất đơn giản!",
    },
    {
      keywords: ["địa chỉ", "ở đâu", "vị trí", "location"],
      response: "Nha khoa tọa lạc tại trung tâm thành phố, giao thông thuận lợi. Bạn có thể xem địa chỉ chi tiết trong phần liên hệ!",
    },
    {
      keywords: ["dịch vụ", "service", "làm gì", "điều trị"],
      response: "Chúng tôi cung cấp đầy đủ dịch vụ: Khám tổng quát, Nhổ răng, Trám răng, Tẩy trắng, Niềng răng, Implant... Tất cả với công nghệ hiện đại!",
    },
    {
      keywords: ["bác sĩ", "doctor", "chuyên gia"],
      response: "Đội ngũ bác sĩ giàu kinh nghiệm, tốt nghiệp từ các trường đại học y khoa hàng đầu. Bạn có thể xem thông tin chi tiết từng bác sĩ trên website!",
    },
    {
      keywords: ["đau", "pain", "nhức", "khó chịu"],
      response: "Nếu bạn đang gặp vấn đề về răng miệng, hãy đặt lịch khám ngay! Chúng tôi sẽ giúp bạn giảm đau và điều trị hiệu quả.",
    },
    {
      keywords: ["bảo hiểm", "insurance", "thanh toán"],
      response: "Chúng tôi chấp nhận nhiều hình thức thanh toán: tiền mặt, thẻ, chuyển khoản. Một số dịch vụ có thể sử dụng bảo hiểm y tế.",
    },
    {
      keywords: ["hello", "hi", "xin chào", "chào"],
      response: "Xin chào! Rất vui được hỗ trợ bạn. Bạn có câu hỏi gì về dịch vụ nha khoa không?",
    },
    {
      keywords: ["cảm ơn", "thank", "thanks"],
      response: "Không có gì! Rất vui được giúp đỡ bạn. Nếu cần hỗ trợ thêm, đừng ngại hỏi nhé! 😊",
    },
    {
      keywords: ["niềng răng", "niềng", "orthodontic", "thẳng răng"],
      response: "Niềng răng giúp răng thẳng đẹp, cải thiện nụ cười! Chúng tôi có niềng kim loại và niềng trong suốt. Thời gian điều trị 12-24 tháng tùy trường hợp.",
    },
    {
      keywords: ["implant", "cấy ghép", "răng giả"],
      response: "Implant là giải pháp tối ưu thay thế răng mất! Độ bền cao, ăn nhai tự nhiên như răng thật. Tỷ lệ thành công 98%!",
    },
    {
      keywords: ["tẩy trắng", "trắng răng", "whitening"],
      response: "Tẩy trắng răng an toàn, hiệu quả! Răng trắng sáng ngay sau 1 lần điều trị. Kết quả duy trì 1-2 năm với chế độ chăm sóc đúng cách.",
    },
    {
      keywords: ["nhổ răng", "rút răng", "extraction"],
      response: "Nhổ răng không đau với công nghệ hiện đại! Quy trình nhanh chóng, an toàn. Bác sĩ sẽ tư vấn chi tiết trước khi thực hiện.",
    },
    {
      keywords: ["trẻ em", "children", "kid", "bé"],
      response: "Chúng tôi có chuyên khoa nha khoa trẻ em! Bác sĩ giàu kinh nghiệm, không gian thân thiện. Bé sẽ không sợ khám răng nữa! 👶",
    },
    {
      keywords: ["cấp cứu", "emergency", "đau quá", "khẩn cấp"],
      response: "Trường hợp cấp cứu răng miệng, hãy liên hệ ngay hotline! Chúng tôi sẵn sàng hỗ trợ 24/7 cho các ca khẩn cấp.",
    },
    {
      keywords: ["covid", "an toàn", "vệ sinh"],
      response: "Nha khoa tuân thủ nghiêm ngặt quy định phòng chống COVID-19! Khử trùng thiết bị, đeo khẩu trang, đo thân nhiệt. An toàn 100%!",
    },
    {
      keywords: ["FB", "liên hệ", "contact"],
      response: "Bạn có thể liên hệ qua FaceBook: https://www.facebook.com/profile.php?id=61581415480033  để được tư vấn trực tiếp và nhanh chóng nhất! 📞",
    },
    {
      keywords: ["1+1", "2+2", "3+3", "toán", "math", "tính", "bằng mấy", "bằng bao nhiêu"],
      response: "Haha! Tôi là bot nha khoa chứ không phải máy tính đâu! 😄 Bạn có câu hỏi gì về răng miệng không?",
    },
    {
      keywords: ["bot", "robot", "ai", "máy"],
      response: "Đúng rồi! Tôi là trợ lý ảo của nha khoa. Tôi có thể giúp bạn tư vấn về các dịch vụ răng miệng! 🤖",
    },
    {
      keywords: ["tên", "name", "gọi", "là ai"],
      response: "Tôi là trợ lý ảo của Nha Khoa! Bạn có thể gọi tôi là Bot Nha Khoa. Tôi ở đây để hỗ trợ bạn! 😊",
    },
  ];

  // Thêm một số câu trả lời vui nhộn
  funnyResponses = [
    "Hmm... tôi đang suy nghĩ... 🤔 Bạn có thể hỏi rõ hơn được không?",
    "Ối! Câu này hơi khó với tôi 😅 Thử hỏi về dịch vụ nha khoa xem?",
    "Tôi là bot nha khoa chứ không phải bot toàn năng đâu! 😄 Hỏi về răng miệng nhé!",
    "Câu này làm tôi bối rối quá! 🤖 Bạn có thể hỏi về giờ làm việc, dịch vụ, bác sĩ không?",
  ];

  defaultResponse = "Xin lỗi, tôi chưa hiểu câu hỏi của bạn. Bạn có thể hỏi về: giờ làm việc, dịch vụ, bác sĩ, đặt lịch hẹn, địa chỉ, giá cả... Hoặc liên hệ trực tiếp qua FaceBook để được hỗ trợ tốt nhất!";

  toggleChatbot = () => {
    this.setState({ isOpen: !this.state.isOpen });
  };

  handleInputChange = (e) => {
    this.setState({ inputMessage: e.target.value });
  };

  handleKeyPress = (e) => {
    if (e.key === "Enter") {
      this.sendMessage();
    }
  };

  sendMessage = async () => {
    const { inputMessage, messages } = this.state;
    if (!inputMessage.trim()) return;

    // Thêm tin nhắn của user
    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      isBot: false,
      timestamp: new Date(),
    };

    this.setState({
      messages: [...messages, userMessage],
      inputMessage: "",
      isTyping: true,
    });

    // Gọi AI API (có thể mất thời gian)
    try {
      const botResponse = await this.getBotResponse(inputMessage);
      const botMessage = {
        id: Date.now() + 1,
        text: botResponse,
        isBot: true,
        timestamp: new Date(),
      };

      this.setState({
        messages: [...this.state.messages, botMessage],
        isTyping: false,
      });
    } catch (error) {
      console.error("Error getting bot response:", error);

      // Fallback nếu có lỗi
      const errorMessage = {
        id: Date.now() + 1,
        text: "Xin lỗi, tôi đang gặp sự cố kỹ thuật. Vui lòng thử lại sau! 😅",
        isBot: true,
        timestamp: new Date(),
      };

      this.setState({
        messages: [...this.state.messages, errorMessage],
        isTyping: false,
      });
    }
  };

  // Gemini AI phân tích câu hỏi và extract parameters
  analyzeQueryWithGemini = async (userInput) => {
    const API_KEY = "AIzaSyDgJMO1279fRM8i6ajOhjPmiHBD_ewJmvE";

    try {
      console.log("🧠 Analyzing query with Gemini:", userInput);

      const analysisPrompt = `PHÂN TÍCH CÂU HỎI NHA KHOA - CHỈ TRẢ VỀ JSON

Phân tích câu hỏi: "${userInput}"

Trả về JSON với format chính xác:
{
  "needsDatabase": true/false,
  "serviceType": "tên dịch vụ hoặc null",
  "priceRange": "khoảng giá hoặc null",
  "searchKeywords": "từ khóa search",
  "questionType": "price/price_comparison/service_list/specific_service/general_advice/non_dental"
}

RULES:
- needsDatabase: true nếu hỏi về dịch vụ nha khoa, false nếu không
- serviceType: niềng răng, trám răng, nhổ răng, implant, tẩy trắng, khám tổng quát, etc.
- questionType:
  * "price" nếu hỏi giá tiền chung
  * "price_comparison" nếu hỏi so sánh giá (đắt nhất, rẻ nhất, cao nhất, thấp nhất)
  * "service_list" nếu hỏi danh sách/tất cả dịch vụ
  * "specific_service" nếu hỏi về 1 dịch vụ cụ thể
- searchKeywords: từ khóa chính để search database

VÍ DỤ:
"niềng răng bao nhiêu tiền?" → {"needsDatabase": true, "serviceType": "niềng răng", "priceRange": null, "searchKeywords": "niềng răng", "questionType": "price"}
"có những dịch vụ nào?" → {"needsDatabase": true, "serviceType": null, "priceRange": null, "searchKeywords": null, "questionType": "service_list"}
"dịch vụ nào đắt nhất?" → {"needsDatabase": true, "serviceType": null, "priceRange": null, "searchKeywords": null, "questionType": "price_comparison"}
"dịch vụ nào rẻ nhất?" → {"needsDatabase": true, "serviceType": null, "priceRange": null, "searchKeywords": null, "questionType": "price_comparison"}

CHỈ TRẢ VỀ JSON, KHÔNG GIẢI THÍCH:`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: analysisPrompt }]
          }],
          generationConfig: {
            temperature: 0.1, // Thấp để có kết quả nhất quán
            maxOutputTokens: 200,
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log("🔍 Full Gemini response:", data);

        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
          let analysisText = data.candidates[0].content.parts[0].text.trim();
          console.log("📝 Raw analysis text:", analysisText);

          // Làm sạch và parse JSON
          analysisText = analysisText.replace(/```json|```/g, '').trim();
          console.log("🧹 Cleaned text:", analysisText);

          try {
            const analysis = JSON.parse(analysisText);
            console.log("✅ Gemini Analysis parsed successfully:", analysis);
            return analysis;
          } catch (parseError) {
            console.error("❌ JSON parse error:", parseError);
            console.error("❌ Raw text that failed to parse:", analysisText);

            // Thử fallback parsing
            try {
              // Tìm JSON trong text
              const jsonMatch = analysisText.match(/\{.*\}/s);
              if (jsonMatch) {
                const extractedJson = jsonMatch[0];
                console.log("🔧 Trying to parse extracted JSON:", extractedJson);
                const analysis = JSON.parse(extractedJson);
                console.log("✅ Fallback parsing successful:", analysis);
                return analysis;
              }
            } catch (fallbackError) {
              console.error("❌ Fallback parsing also failed:", fallbackError);
            }
          }
        } else {
          console.log("❌ No content in Gemini response");
        }
      } else {
        console.error("❌ Gemini API error:", response.status, response.statusText);
      }
    } catch (error) {
      console.error("❌ Gemini analysis failed:", error);
    }

    return null;
  };

  // Search services trong database với filters từ Gemini analysis
  searchDatabaseServices = async (analysis, userInput) => {
    try {
      console.log("🔍 Searching database with analysis:", analysis);

      // Sử dụng searchKeywords từ Gemini analysis
      let searchQuery;
      if (analysis?.searchKeywords === null || analysis?.questionType === 'service_list') {
        // Nếu searchKeywords là null hoặc questionType là service_list -> lấy tất cả
        searchQuery = ""; // Gửi empty string để backend hiểu là lấy tất cả
      } else {
        searchQuery = analysis?.searchKeywords || userInput;
      }

      console.log("🔎 Search query:", searchQuery);
      console.log("🔎 Question type:", analysis?.questionType);

      const response = await searchServicesForChatbot(searchQuery);
      console.log("📡 Database response:", response);

      console.log("🔍 Checking response structure:", {
        hasResponse: !!response,
        hasData: !!response?.data,
        errCode: response?.errCode,
        errMessage: response?.errMessage,
        hasDataData: !!response?.data
      });

      // Fix: errCode nằm ở response.errCode, không phải response.data.errCode
      if (response && response.errCode === 0) {
        const { specialties, doctors } = response.data;
        console.log("📋 Raw specialties from DB:", specialties?.length, "items");
        console.log("👨‍⚕️ Raw doctors from DB:", doctors?.length, "items");

        if (specialties && specialties.length > 0) {
          console.log(`✅ Found ${specialties.length} services in database`);

          // Nếu là service_list (hỏi tất cả dịch vụ), không filter
          if (analysis?.questionType === 'service_list') {
            console.log("📋 Service list query - showing all services");
            try {
              const formattedResponse = this.formatAllServicesResponse(specialties, doctors);
              console.log("✅ All services response ready:", formattedResponse ? formattedResponse.substring(0, 200) + "..." : "null");
              if (formattedResponse) {
                return formattedResponse;
              } else {
                console.log("❌ formatAllServicesResponse returned null");
              }
            } catch (error) {
              console.error("❌ formatAllServicesResponse error:", error);
              // Fallback: dùng formatServiceResponse
              const fallbackResponse = this.formatServiceResponse(specialties, doctors, analysis, userInput);
              console.log("🔄 Using fallback formatServiceResponse");
              return fallbackResponse;
            }
          } else if (analysis?.questionType === 'price_comparison') {
            console.log("💰 Price comparison query - using smart response");
            try {
              const smartResponse = await this.generateSmartResponse(specialties, doctors, analysis, userInput);
              console.log("✅ Smart response ready:", smartResponse ? smartResponse.substring(0, 200) + "..." : "null");
              return smartResponse;
            } catch (error) {
              console.error("❌ generateSmartResponse error:", error);
              // Fallback: dùng formatServiceResponse
              const fallbackResponse = this.formatServiceResponse(specialties, doctors, analysis, userInput);
              console.log("🔄 Using fallback formatServiceResponse");
              return fallbackResponse;
            }
          } else {
            // Filter results dựa trên analysis cho các query cụ thể
            let filteredSpecialties = this.filterServicesByAnalysis(specialties, analysis);
            console.log(`🎯 After filtering: ${filteredSpecialties.length} services`);
            console.log("🎯 Filtered services:", filteredSpecialties);

            if (filteredSpecialties.length > 0) {
              const formattedResponse = this.formatServiceResponse(filteredSpecialties, doctors, analysis, userInput);
              console.log("✅ Filtered response ready:", formattedResponse.substring(0, 200) + "...");
              return formattedResponse;
            } else {
              console.log("⚠️ No services after filtering, returning all services");
              const formattedResponse = this.formatServiceResponse(specialties, doctors, analysis, userInput);
              return formattedResponse;
            }
          }
        } else {
          console.log("❌ No specialties found in database");
        }
      } else {
        console.log("❌ Database response error:", response?.errCode, response?.errMessage);
        console.log("❌ Full response structure:", response);
      }

      return null;
    } catch (error) {
      console.error("❌ Database search failed:", error);
      return null;
    }
  };

  // Filter services dựa trên Gemini analysis
  filterServicesByAnalysis = (specialties, analysis) => {
    console.log("🎯 Starting filter with analysis:", analysis);
    console.log("🎯 Input specialties:", specialties.map(s => ({ name: s.name, description: s.description })));

    if (!analysis) {
      console.log("🎯 No analysis, returning all specialties");
      return specialties;
    }

    let filtered = [...specialties];

    // Filter theo serviceType
    if (analysis.serviceType) {
      const serviceType = analysis.serviceType.toLowerCase();
      console.log("🔍 Filtering by serviceType:", serviceType);

      const beforeFilter = filtered.length;
      filtered = filtered.filter(service => {
        const nameMatch = service.name.toLowerCase().includes(serviceType);
        const descMatch = service.description?.toLowerCase().includes(serviceType);
        const match = nameMatch || descMatch;

        console.log(`🔍 Service "${service.name}": nameMatch=${nameMatch}, descMatch=${descMatch}, match=${match}`);
        return match;
      });

      console.log(`🔍 ServiceType filter: ${beforeFilter} → ${filtered.length} services`);
    }

    // Filter theo priceRange
    if (analysis.priceRange && filtered.length > 0) {
      console.log("💰 Filtering by priceRange:", analysis.priceRange);
      const beforePriceFilter = filtered.length;
      filtered = this.filterByPriceRange(filtered, analysis.priceRange);
      console.log(`💰 PriceRange filter: ${beforePriceFilter} → ${filtered.length} services`);
    }

    console.log(`🎯 Final filter result: ${specialties.length} → ${filtered.length} services`);
    console.log("🎯 Final filtered services:", filtered.map(s => s.name));
    return filtered;
  };

  // Filter theo khoảng giá
  filterByPriceRange = (services, priceRange) => {
    const ranges = {
      'dưới 1 triệu': [0, 1000000],
      '1-5 triệu': [1000000, 5000000],
      '5-10 triệu': [5000000, 10000000],
      'trên 10 triệu': [10000000, Infinity]
    };

    const range = ranges[priceRange];
    if (!range) return services;

    return services.filter(service => {
      const price = service.price || 0;
      return price >= range[0] && price <= range[1];
    });
  };

  // Format response từ database search với analysis context và price analysis
  formatServiceResponse = (specialties, doctors, analysis, userInput) => {
    if (!specialties || specialties.length === 0) {
      return `Hiện tại chúng tôi đang cập nhật thông tin dịch vụ. Vui lòng liên hệ FaceBook để được tư vấn chi tiết: https://www.facebook.com/profile.php?id=61581415480033`;
    }

    // Phân tích giá để đưa ra insights
    const priceAnalysis = this.analyzePrices(specialties);

    // Tùy chỉnh response theo questionType
    let response = "";

    if (analysis?.questionType === 'price') {
      response = `💰 **Bảng giá dịch vụ ${analysis.serviceType || 'nha khoa'} (${specialties.length} dịch vụ):**\n\n`;
    } else if (analysis?.questionType === 'service_list') {
      response = `🏥 **Danh sách ${specialties.length} dịch vụ nha khoa:**\n\n`;
    } else {
      response = `🔍 **Tìm thấy ${specialties.length} dịch vụ phù hợp:**\n\n`;
    }

    // Hiển thị TẤT CẢ services cho price questions, giới hạn cho các loại khác
    const maxServices = analysis?.questionType === 'price' ? specialties.length :
                       analysis?.questionType === 'service_list' ? 8 : 5;

    const servicesToShow = specialties.slice(0, maxServices);

    servicesToShow.forEach((service, index) => {
      response += `${index + 1}. **${service.name}**\n`;

      if (service.price && service.price > 0) {
        response += `   💰 ${this.formatCurrency(service.price)}\n`;
      } else {
        response += `   💰 Liên hệ để biết giá\n`;
      }

      if (service.descriptionHTML && analysis?.questionType === 'specific_service') {
        // Lấy text từ HTML và cắt ngắn
        const plainText = service.descriptionHTML.replace(/<[^>]*>/g, '');
        response += `   📝 ${plainText.substring(0, 80)}...\n`;
      }

      response += `   🦷 ${service.isDental ? 'Dịch vụ nha khoa chuyên nghiệp' : 'Dịch vụ y tế tổng quát'}\n\n`;
    });

    // Hiển thị thêm nếu có nhiều services
    if (specialties.length > maxServices) {
      response += `... và ${specialties.length - maxServices} dịch vụ khác\n\n`;
    }

    // THÊM PHÂN TÍCH GIÁ cho price questions
    if (analysis?.questionType === 'price' && priceAnalysis.hasValidPrices) {
      response += `📊 **Phân tích giá:**\n`;
      response += `• 💸 **Rẻ nhất:** ${priceAnalysis.cheapest.name} - ${this.formatCurrency(priceAnalysis.cheapest.price)}\n`;
      response += `• 💎 **Đắt nhất:** ${priceAnalysis.expensive.name} - ${this.formatCurrency(priceAnalysis.expensive.price)}\n`;
      response += `• 📈 **Giá trung bình:** ${this.formatCurrency(priceAnalysis.average)}\n\n`;
    }

    // Thông tin bác sĩ (chỉ cho specific service)
    if (doctors && doctors.length > 0 && analysis?.questionType === 'specific_service') {
      response += `👨‍⚕️ **Bác sĩ chuyên khoa:**\n`;
      doctors.slice(0, 2).forEach(doctor => {
        response += `• BS. ${doctor.doctorData.firstName} ${doctor.doctorData.lastName}\n`;
      });
      response += `\n`;
    }

    // Call-to-action phù hợp
    if (analysis?.questionType === 'price') {
      response += `📞 **Đặt lịch tư vấn giá:** https://www.facebook.com/profile.php?id=61581415480033\n`;
      response += `💡 **Lưu ý:** Giá có thể thay đổi tùy tình trạng cụ thể của răng`;
    } else {
      response += `📞 **Đặt lịch ngay:** https://www.facebook.com/profile.php?id=61581415480033\n`;
      response += `⏰ **Giờ làm việc:** 8:00-17:30 (T2-T7)`;
    }

    return response;
  };

  // Phân tích giá để đưa ra insights
  analyzePrices = (services) => {
    const validPrices = services.filter(s => s.price && s.price > 0);

    if (validPrices.length === 0) {
      return { hasValidPrices: false };
    }

    const prices = validPrices.map(s => s.price);
    const cheapest = validPrices.reduce((min, service) =>
      service.price < min.price ? service : min
    );
    const expensive = validPrices.reduce((max, service) =>
      service.price > max.price ? service : max
    );
    const average = prices.reduce((sum, price) => sum + price, 0) / prices.length;

    return {
      hasValidPrices: true,
      cheapest,
      expensive,
      average,
      count: validPrices.length
    };
  };

  // Fallback: Search tất cả dịch vụ khi không có keyword cụ thể
  getAllServicesFromDB = async () => {
    try {
      console.log("📋 Getting all services from database...");

      // Search với empty string để lấy tất cả
      const response = await searchServicesForChatbot("");

      if (response && response.errCode === 0) {
        const { specialties, doctors } = response.data;
        console.log("📋 All services response:", specialties?.length, "specialties");

        if (specialties && specialties.length > 0) {
          return this.formatAllServicesResponse(specialties, doctors);
        }
      } else {
        console.log("❌ Get all services error:", response?.errCode, response?.errMessage);
      }

      return null;
    } catch (error) {
      console.error("❌ Get all services failed:", error);
      return null;
    }
  };

  // Generate smart response using AI với database context
  generateSmartResponse = async (specialties, doctors, analysis, userInput) => {
    const API_KEY = "AIzaSyAzcR2B2lO0hn7ZgoEVCeqSa8a5vBOAlos";

    try {
      // Chuẩn bị data context cho AI
      const priceAnalysis = this.analyzePrices(specialties);

      // Tạo context về dịch vụ
      const servicesContext = specialties.slice(0, 10).map(service =>
        `${service.name}: ${service.price ? this.formatCurrency(service.price) : 'Liên hệ'}`
      ).join('\n');

      const contextPrompt = `Bạn là trợ lý nha khoa thông minh. Trả lời câu hỏi dựa trên dữ liệu thực tế.

CÂUHỎI: "${userInput}"

DỮ LIỆU DỊCH VỤ:
${servicesContext}

THỐNG KÊ GIÁ:
${priceAnalysis.hasValidPrices ? `
- Rẻ nhất: ${priceAnalysis.cheapest.name} - ${this.formatCurrency(priceAnalysis.cheapest.price)}
- Đắt nhất: ${priceAnalysis.expensive.name} - ${this.formatCurrency(priceAnalysis.expensive.price)}
- Giá trung bình: ${this.formatCurrency(priceAnalysis.average)}
` : '- Chưa có thông tin giá đầy đủ'}

YÊU CẦU:
- Trả lời NGẮN GỌN, CHÍNH XÁC dựa trên dữ liệu thực tế
- Sử dụng emoji phù hợp 💰🏆💸💎
- Kết thúc với: "📞 Đặt lịch: https://www.facebook.com/profile.php?id=61581415480033"
- Tối đa 3-4 câu

Trả lời:`;

      console.log("🤖 Sending smart prompt to Gemini...");

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: contextPrompt }]
          }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 300,
          }
        })
      });

      if (response.ok) {
        const data = await response.json();

        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
          let aiResponse = data.candidates[0].content.parts[0].text.trim();
          console.log("🤖 Smart AI response:", aiResponse);

          // Làm sạch response
          aiResponse = aiResponse.replace(/^(Trả lời:|Answer:)/i, '').trim();

          if (aiResponse && aiResponse.length > 10) {
            return aiResponse;
          }
        }
      }

      console.log("❌ Smart response failed, using fallback");
      return null;

    } catch (error) {
      console.error("❌ generateSmartResponse error:", error);
      return null;
    }
  };

  // Format response cho tất cả dịch vụ với price analysis
  formatAllServicesResponse = (specialties, doctors) => {
    const priceAnalysis = this.analyzePrices(specialties);

    let response = `🏥 **Danh sách ${specialties.length} dịch vụ nha khoa của chúng tôi:**\n\n`;

    // Hiển thị nhiều services hơn
    const maxServices = Math.min(specialties.length, 8);

    specialties.slice(0, maxServices).forEach((service, index) => {
      response += `${index + 1}. **${service.name}**`;
      if (service.price && service.price > 0) {
        response += ` - ${this.formatCurrency(service.price)}`;
      } else {
        response += ` - Liên hệ để biết giá`;
      }
      response += `\n`;
    });

    if (specialties.length > maxServices) {
      response += `... và ${specialties.length - maxServices} dịch vụ khác\n`;
    }

    // Thêm price analysis nếu có giá
    if (priceAnalysis.hasValidPrices) {
      response += `\n📊 **Thông tin giá:**\n`;
      response += `• 💸 **Rẻ nhất:** ${priceAnalysis.cheapest.name} - ${this.formatCurrency(priceAnalysis.cheapest.price)}\n`;
      response += `• 💎 **Đắt nhất:** ${priceAnalysis.expensive.name} - ${this.formatCurrency(priceAnalysis.expensive.price)}\n`;
      response += `• 📈 **Giá trung bình:** ${this.formatCurrency(priceAnalysis.average)}\n`;
    }

    response += `\n📞 **Liên hệ tư vấn:** https://www.facebook.com/profile.php?id=61581415480033\n`;
    response += `⏰ **Giờ làm việc:** 8:00-17:30 (T2-T7)`;

    return response;
  };

  // Format currency
  formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  // Smart Analysis → Database Search → Gemini AI → Hardcode
  getBotResponse = async (userInput) => {
    const input = userInput.toLowerCase();

    // 1. BƯỚC 1: Gemini phân tích câu hỏi trước
    console.log("🧠 Step 1: Analyzing query with Gemini...");
    const analysis = await this.analyzeQueryWithGemini(userInput);

    // 2. BƯỚC 2: Nếu cần database, search với filters
    if (analysis?.needsDatabase) {
      try {
        console.log("🔍 Step 2: Searching database with filters...");
        const dbResponse = await this.searchDatabaseServices(analysis, userInput);

        if (dbResponse) {
          console.log("✅ Database returned response, using it");
          return dbResponse + " 🏥✨";
        } else {
          console.log("⚠️ Database search returned null, trying getAllServicesFromDB...");
          // Fallback: Search tổng quát
          const allServices = await this.getAllServicesFromDB();
          if (allServices) {
            console.log("✅ getAllServicesFromDB returned response");
            return allServices + " 🏥✨";
          } else {
            console.log("❌ getAllServicesFromDB also returned null");
          }
        }
      } catch (error) {
        console.error("❌ Database search failed:", error);
      }
    }

    // 3. BƯỚC 3: Nếu không cần database hoặc database fail → Gemini AI
    if (!analysis?.needsDatabase || analysis?.questionType === 'non_dental') {
      try {
        console.log("🤖 Step 3: Calling Gemini AI for general response...");
        const geminiResponse = await this.callGeminiAI(userInput);
        console.log("🤖 Gemini response:", geminiResponse);

        if (geminiResponse && geminiResponse.length > 10) {
          return geminiResponse;
        } else {
          console.log("🤖 Gemini response too short or null");
        }
      } catch (error) {
        console.error("❌ Gemini AI failed:", error);
      }
    }

    // 4. BƯỚC 4: Fallback cho dental questions nếu database fail
    if (analysis?.needsDatabase) {
      try {
        console.log("🤖 Step 4: Gemini AI as fallback for dental questions...");
        const geminiResponse = await this.callGeminiAI(userInput);

        if (geminiResponse && geminiResponse.length > 10) {
          // Thêm disclaimer cho dental advice
          return geminiResponse + "\n\n💡 *Để được tư vấn chính xác, vui lòng đặt lịch khám: https://www.facebook.com/profile.php?id=61581415480033*";
        }
      } catch (error) {
        console.error("❌ Gemini AI fallback failed:", error);
      }
    }

    // 2. Fallback: Kiểm tra hardcode (cho các câu hỏi cơ bản)
    for (let response of this.botResponses) {
      if (response.keywords.some(keyword => input.includes(keyword))) {
        return response.response + " (Backup Mode 🔄)";
      }
    }

    // 3. Fallback: Smart AI pattern matching
    try {
      const smartResponse = await this.smartFallbackAI(userInput);
      if (smartResponse) {
        return smartResponse + " (Backup Mode 🔄)";
      }
    } catch (error) {
      console.log("Smart AI failed:", error);
    }

    // 4. Fallback cuối cùng: Không có câu trả lời
    const noAnswerResponses = [
      "Xin lỗi, tôi không có câu trả lời cho câu hỏi này. Bạn có thể liên hệ trực tiếp qua FaceBook để được tư vấn: https://www.facebook.com/profile.php?id=61581415480033",
      "Tôi chưa hiểu rõ câu hỏi của bạn. Vui lòng liên hệ bác sĩ qua FaceBook để được hỗ trợ tốt nhất: https://www.facebook.com/profile.php?id=61581415480033",
      "Câu hỏi này hơi phức tạp với tôi. Hãy chat trực tiếp với chuyên gia qua FaceBook nhé: https://www.facebook.com/profile.php?id=61581415480033"
    ];

    return noAnswerResponses[Math.floor(Math.random() * noAnswerResponses.length)];
  };

  // Gọi Gemini AI - Thông minh thật sự!
  callGeminiAI = async (userInput) => {
    const API_KEY = "AIzaSyAzcR2B2lO0hn7ZgoEVCeqSa8a5vBOAlos";
    const { userInfo } = this.props;

    try {
      // Tạo context về user nếu có
      let userContext = "";
      if (userInfo && (userInfo.firstName || userInfo.lastName)) {
        const name = userInfo.firstName || userInfo.lastName;
        userContext = `\n👤 THÔNG TIN KHÁCH HÀNG: Bạn đang trò chuyện với ${name}, một khách hàng đã đăng ký tài khoản.`;
      }

      // System prompt cho Gemini
      const systemPrompt = `Bạn là trợ lý ảo thân thiện và chuyên nghiệp của một nha khoa hàng đầu tại Việt Nam.${userContext}

🎯 NHIỆM VỤ CHÍNH:
- Tư vấn về các dịch vụ nha khoa: khám tổng quát, nhổ răng, trám răng, niềng răng, implant, tẩy trắng răng
- Giải đáp thắc mắc về sức khỏe răng miệng
- Hướng dẫn chăm sóc răng miệng tại nhà
- Cung cấp thông tin về nha khoa

📋 THÔNG TIN NHA KHOA:
- Giờ làm việc: 8:00-17:30, Thứ 2 đến Thứ 7 (Chủ nhật nghỉ)
- Liên hệ FaceBook: https://www.facebook.com/profile.php?id=61581415480033
- Đội ngũ bác sĩ giàu kinh nghiệm
- Công nghệ hiện đại, an toàn 100%
- Dịch vụ đầy đủ từ cơ bản đến cao cấp

💬 PHONG CÁCH TRẢI LỜI:
- Thân thiện, ấm áp nhưng chuyên nghiệp
- Trả lời ngắn gọn 1-2 câu (tối đa 50 từ)
- Sử dụng emoji phù hợp 😊🦷
- Luôn khuyến khích đặt lịch tư vấn trực tiếp khi cần
- Nếu câu hỏi nghiêm trọng về sức khỏe, khuyên gặp bác sĩ ngay

⚠️ LƯU Ý:
- Nếu câu hỏi KHÔNG liên quan đến nha khoa/răng miệng, hãy lịch sự chuyển hướng về chủ đề nha khoa
- Không đưa ra chẩn đoán y khoa cụ thể, chỉ tư vấn chung
- Luôn nhấn mạnh tầm quan trọng của việc khám trực tiếp

Hãy trả lời câu hỏi sau:`;

      // Tạo prompt đơn giản hơn
      const simplePrompt = `Bạn là trợ lý nha khoa thân thiện. Trả lời ngắn gọn bằng tiếng Việt (tối đa 2 câu):

Câu hỏi: ${userInput}
Trả lời:`;

      console.log("🚀 Sending request to Gemini API...");
      console.log("📝 Prompt:", simplePrompt);

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: simplePrompt }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 200,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        })
      });

      console.log("📡 Response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("📦 Full API response:", data);

        if (data.candidates && data.candidates[0]) {
          const candidate = data.candidates[0];
          console.log("🎯 Candidate:", candidate);

          if (candidate.content && candidate.content.parts && candidate.content.parts[0]) {
            let aiText = candidate.content.parts[0].text.trim();
            console.log("✨ Raw AI text:", aiText);

            // Làm sạch response
            aiText = aiText.replace(/^(Trả lời:|Answer:|Bot:)/i, '').trim();

            // Kiểm tra độ dài hợp lý
            if (aiText && aiText.length > 5 && aiText.length < 1000) {
              console.log("✅ Returning Gemini response:", aiText);
              return aiText + " 🤖✨";
            } else {
              console.log("❌ AI text invalid length:", aiText.length);
            }
          } else {
            console.log("❌ No content in candidate");
          }
        } else {
          console.log("❌ No candidates in response");

          // Kiểm tra nếu bị block bởi safety filter
          if (data.promptFeedback) {
            console.log("🛡️ Prompt feedback:", data.promptFeedback);
          }
        }
      } else {
        const errorText = await response.text();
        console.error("❌ Gemini API error:", response.status, response.statusText, errorText);
      }
    } catch (error) {
      console.error("Gemini API call failed:", error);
    }

    return null; // Trả về null nếu API fail
  };

  // Gọi AI API miễn phí (Hugging Face) - Backup
  callFreeAI = async (userInput) => {
    try {
      // Tạo context về nha khoa
      const context = `Bạn là trợ lý ảo của một nha khoa. Hãy trả lời câu hỏi sau một cách thân thiện và chuyên nghiệp về nha khoa. Nếu câu hỏi không liên quan đến nha khoa, hãy lịch sự chuyển hướng về chủ đề nha khoa. Trả lời bằng tiếng Việt, ngắn gọn trong 1-2 câu.

Câu hỏi: ${userInput}
Trả lời:`;

      const response = await fetch('https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: context,
          parameters: {
            max_length: 100,
            temperature: 0.7,
            do_sample: true,
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data[0] && data[0].generated_text) {
          let aiText = data[0].generated_text.replace(context, '').trim();

          // Làm sạch response
          aiText = aiText.replace(/^(Trả lời:|Answer:)/i, '').trim();

          if (aiText && aiText.length > 10) {
            return aiText + " (Để được tư vấn chính xác, vui lòng liên hệ FaceBook!)";
          }
        }
      }
    } catch (error) {
      console.log("Hugging Face API error:", error);
    }

    // Thử API khác nếu Hugging Face fail
    return await this.callBackupAI(userInput);
  };

  // API backup khác - thử với OpenAI-compatible API miễn phí
  callBackupAI = async (userInput) => {
    try {
      // Thử với Together AI (miễn phí, không cần key cho một số model)
      const response = await fetch('https://api.together.xyz/inference', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'togethercomputer/RedPajama-INCITE-Chat-3B-v1',
          prompt: `Bạn là trợ lý nha khoa thân thiện. Trả lời ngắn gọn bằng tiếng Việt:\n\nCâu hỏi: ${userInput}\nTrả lời:`,
          max_tokens: 100,
          temperature: 0.7,
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.output && data.output.choices && data.output.choices[0]) {
          let aiText = data.output.choices[0].text.trim();
          if (aiText && aiText.length > 5) {
            return aiText + " (AI Beta 🤖)";
          }
        }
      }
    } catch (error) {
      console.log("Together AI error:", error);
    }

    // Nếu tất cả API đều fail, dùng AI giả lập thông minh
    try {
      return await this.smartFallbackAI(userInput);
    } catch (error) {
      console.log("Smart fallback error:", error);
    }

    return null; // Không có AI nào hoạt động
  };

  // AI giả lập thông minh dựa trên pattern
  smartFallbackAI = async (userInput) => {
    const input = userInput.toLowerCase();

    // Các pattern cụ thể hơn cho nha khoa
    const dentalPatterns = {
      // Toán học đơn giản
      math: {
        patterns: ['1+1', '2+2', '3+3', 'bằng mấy', 'bằng bao nhiêu'],
        responses: [
          "Haha, tôi là bot nha khoa chứ không phải máy tính! 😄 Bạn có câu hỏi gì về răng miệng không?",
          "Toán học à? Tôi chỉ giỏi tính số răng thôi! 🦷 Bạn muốn hỏi gì về nha khoa?",
        ]
      },

      // Câu hỏi về sức khỏe răng miệng
      dental_health: {
        patterns: ['răng', 'nướu', 'miệng', 'nhai', 'ăn', 'dental', 'tooth'],
        responses: [
          "Về vấn đề răng miệng này, tôi khuyên bạn nên đặt lịch tư vấn với bác sĩ để được khám và tư vấn cụ thể!",
          "Đây là vấn đề quan trọng về sức khỏe răng miệng. Bạn nên gặp bác sĩ để được điều trị đúng cách!",
          "Mỗi trường hợp răng miệng đều khác nhau. Hãy đặt lịch khám để bác sĩ tư vấn chính xác nhất!"
        ]
      },

      // Câu hỏi về đau đớn
      pain: {
        patterns: ['đau', 'nhức', 'khó chịu', 'pain', 'hurt', 'ache'],
        responses: [
          "Đau răng rất khó chịu! Bạn nên đặt lịch khám ngay để được điều trị kịp thời và giảm đau hiệu quả!",
          "Tôi hiểu cảm giác đau răng rất khó chịu. Hãy liên hệ nha khoa ngay để được hỗ trợ khẩn cấp!",
          "Đừng chịu đựng đau đớn! Nha khoa có nhiều phương pháp giảm đau an toàn và hiệu quả."
        ]
      },

      // Lời khen, cảm ơn
      positive: {
        patterns: ['cảm ơn', 'thank', 'tốt', 'giỏi', 'hay', 'thông minh', 'good'],
        responses: [
          "Cảm ơn bạn! Tôi luôn cố gắng hỗ trợ tốt nhất. Còn câu hỏi nào về nha khoa không? 😊",
          "Bạn thật tử tế! Rất vui được giúp đỡ bạn về các vấn đề răng miệng!",
          "Cảm ơn lời khen! Tôi hy vọng có thể hỗ trợ bạn tốt hơn nữa!"
        ]
      },

      // Câu hỏi chung
      question: {
        patterns: ['?', 'sao', 'tại sao', 'như thế nào', 'how', 'why', 'what'],
        responses: [
          "Đó là câu hỏi hay! Để có câu trả lời chính xác nhất, bạn nên tham khảo ý kiến bác sĩ chuyên khoa.",
          "Câu hỏi thú vị! Mỗi trường hợp có thể khác nhau, bạn nên đặt lịch tư vấn để được giải đáp chi tiết.",
          "Tôi hiểu mối quan tâm của bạn. Hãy liên hệ trực tiếp với nha khoa để được tư vấn cụ thể!"
        ]
      }
    };

    // Kiểm tra từng pattern
    for (const [category, data] of Object.entries(dentalPatterns)) {
      if (data.patterns.some(pattern => input.includes(pattern))) {
        const responses = data.responses;
        return responses[Math.floor(Math.random() * responses.length)];
      }
    }

    // Nếu không match pattern nào, trả về null để thử API
    return null;
  };

  formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  render() {
    const { isLoggedIn } = this.props;
    const { isOpen, messages, inputMessage, isTyping } = this.state;

    // Chỉ hiển thị cho user đã đăng nhập
    if (!isLoggedIn) {
      return null;
    }

    return (
      <div className="chatbot-container">
        {/* Chatbot Button */}
        <div
          className={`chatbot-button ${isOpen ? 'active' : ''}`}
          onClick={this.toggleChatbot}
        >
          {isOpen ? '✕' : '💬'}
        </div>

        {/* Chatbot Window */}
        {isOpen && (
          <div className="chatbot-window">
            <div className="chatbot-header">
              <div className="header-info">
                <div className="bot-avatar">🤖</div>
                <div className="bot-details">
                  <h4>Trợ lý Nha Khoa</h4>
                  <span className="status">Đang hoạt động</span>
                </div>
              </div>
              <button className="close-btn" onClick={this.toggleChatbot}>
                ✕
              </button>
            </div>

            <div className="chatbot-messages">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`message ${message.isBot ? 'bot' : 'user'}`}
                >
                  {message.isBot && <div className="message-avatar">🤖</div>}
                  <div className="message-content">
                    <div className="message-text">{message.text}</div>
                    <div className="message-time">
                      {this.formatTime(message.timestamp)}
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="message bot">
                  <div className="message-avatar">🤖</div>
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="chatbot-input">
              <input
                type="text"
                value={inputMessage}
                onChange={this.handleInputChange}
                onKeyPress={this.handleKeyPress}
                placeholder="Nhập tin nhắn..."
                disabled={isTyping}
              />
              <button
                onClick={this.sendMessage}
                disabled={!inputMessage.trim() || isTyping}
              >
                ➤
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  isLoggedIn: state.user.isLoggedIn,
  userInfo: state.user.userInfo,
});

export default connect(mapStateToProps)(Chatbot);
