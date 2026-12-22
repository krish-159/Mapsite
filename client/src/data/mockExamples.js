// ============================================================
// mockExamples.js — Data for the Landing Page Examples
//
// These are full mock datasets (both Apify and Gemini output)
// so visitors can click the example cards and see a live preview
// of how the generated websites look.
// ============================================================

export const MOCK_EXAMPLES = {
  1: { // Spice Garden (Restaurant)
    apifyData: {
      title: "Spice Garden Restaurant",
      phone: "+91 98765 43210",
      address: "Shop 4, Lokhandwala Complex, Andheri West, Mumbai, Maharashtra 400053",
      totalScore: 4.5,
      reviewsCount: 1248,
      imageUrls: [
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1200",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200",
        "https://images.unsplash.com/photo-1628294895950-9805252327bc?w=600",
      ],
      categories: ["North Indian Restaurant"],
      openingHours: [
        { day: "Monday", hours: "11:00 AM – 11:00 PM" },
        { day: "Tuesday", hours: "11:00 AM – 11:00 PM" },
        { day: "Wednesday", hours: "11:00 AM – 11:00 PM" },
        { day: "Thursday", hours: "11:00 AM – 11:00 PM" },
        { day: "Friday", hours: "11:00 AM – 11:30 PM" },
        { day: "Saturday", hours: "11:00 AM – 11:30 PM" },
        { day: "Sunday", hours: "11:00 AM – 11:30 PM" },
      ],
      reviews: [
        { name: "Rahul S.", text: "Best butter chicken in Andheri. Hands down.", stars: 5, publishedAtDate: "2023-10-12T00:00:00.000Z" },
        { name: "Priya M.", text: "Lovely ambiance and prompt service. The dal makhani was exceptionally good.", stars: 5, publishedAtDate: "2023-11-05T00:00:00.000Z" },
        { name: "Amit K.", text: "A bit crowded on weekends, but the food is worth the wait.", stars: 4, publishedAtDate: "2023-12-20T00:00:00.000Z" }
      ]
    },
    websiteContent: {
      businessName: "Spice Garden Restaurant",
      tagline: "Authentic North Indian Flavors in the Heart of Mumbai",
      aboutText: "For over 15 years, Spice Garden has been Mumbai's beloved destination for authentic North Indian cuisine. Our chefs bring generations of culinary tradition to every dish, from our signature slow-cooked Dal Makhani to our perfectly charred Tandoori specialties. We believe great food is the foundation of great memories.",
      primaryColor: "#c0392b",
      secondaryColor: "#e67e22",
      heroImage: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1200",
      aboutImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
      galleryImages: [
        "https://images.unsplash.com/photo-1628294895950-9805252327bc?w=800",
        "https://images.unsplash.com/photo-1567337710282-00832b415979?w=800",
        "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800",
        "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800",
        "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800",
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
      ],
      videos: [
        "https://www.w3schools.com/html/mov_bbb.mp4",
        "https://www.w3schools.com/html/movie.mp4",
      ],
      hasVideo: true,
      videoSectionTitle: "Experience The Spice Garden Ambiance",
      videoSectionSubtitle: "Step inside and feel the warmth of our kitchen and dining spaces.",
      callToAction: "Reserve Your Table",
      services: [
        { name: "Signature Thali", description: "A royal spread of 12 dishes — the complete North Indian experience", icon: "🍛" },
        { name: "Tandoori Platter", description: "Hand-marinated meats and vegetables, cooked in our authentic clay oven", icon: "🍢" },
        { name: "Biryani Specials", description: "Slow-cooked dum biryanis with aromatic basmati rice and whole spices", icon: "🍚" },
        { name: "Desserts & Sweets", description: "Traditional Indian desserts including Gulab Jamun, Rasgulla, and Kheer", icon: "🍮" },
      ],
      whyChooseUs: [
        "15+ years of authentic North Indian cooking",
        "Fresh ingredients sourced daily from local markets",
        "Award-winning chefs trained in traditional techniques",
        "Family-friendly ambiance with private dining options",
      ]
    }
  },

  2: { // Glamour Studio (Beauty Salon)
    apifyData: {
      title: "Glamour Studio",
      phone: "+91 91234 56789",
      address: "Lane 6, Koregaon Park, Pune, Maharashtra 411001",
      totalScore: 4.8,
      reviewsCount: 843,
      imageUrls: [
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200",
        "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1200",
        "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?w=600",
      ],
      categories: ["Beauty Salon", "Hair Salon", "Nail Salon"],
      openingHours: [
        { day: "Monday", hours: "10:00 AM – 8:00 PM" },
        { day: "Tuesday", hours: "10:00 AM – 8:00 PM" },
        { day: "Wednesday", hours: "10:00 AM – 8:00 PM" },
        { day: "Thursday", hours: "10:00 AM – 8:00 PM" },
        { day: "Friday", hours: "10:00 AM – 9:00 PM" },
        { day: "Saturday", hours: "9:00 AM – 9:00 PM" },
        { day: "Sunday", hours: "9:00 AM – 7:00 PM" },
      ],
      reviews: [
        { name: "Sneha T.", text: "Absolutely love my new haircut! The stylists here really know what they are doing.", stars: 5, publishedAtDate: "2024-01-10T00:00:00.000Z" },
        { name: "Kriti J.", text: "Best bridal makeup in Pune. They made me look stunning for my big day.", stars: 5, publishedAtDate: "2024-02-14T00:00:00.000Z" },
        { name: "Anjali D.", text: "Great relaxing facial. The ambiance is very soothing.", stars: 4, publishedAtDate: "2024-03-01T00:00:00.000Z" }
      ]
    },
    websiteContent: {
      businessName: "Glamour Studio",
      tagline: "Where Beauty Meets Perfection — Your Transformation Awaits",
      aboutText: "Located in the lush lanes of Koregaon Park, Glamour Studio is Pune's premier destination for luxury hair and beauty treatments. Our team of expert stylists and aestheticians are dedicated to enhancing your natural beauty in a relaxing, spa-like environment. From precision haircuts to flawless bridal makeup, we deliver perfection in every service.",
      primaryColor: "#8e44ad",
      secondaryColor: "#9b59b6",
      heroImage: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200",
      aboutImage: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800",
      galleryImages: [
        "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?w=800",
        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800",
        "https://images.unsplash.com/photo-1487412912498-0447578fcca8?w=800",
        "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800",
      ],
      videos: [
        "https://www.w3schools.com/html/mov_bbb.mp4",
      ],
      hasVideo: true,
      videoSectionTitle: "Watch Us Transform",
      videoSectionSubtitle: "See the artistry and care that goes into every Glamour Studio appointment.",
      callToAction: "Book an Appointment",
      services: [
        { name: "Hair Styling & Color", description: "Precision cuts, balayage, keratin treatments and custom color", icon: "💇" },
        { name: "Bridal Makeup", description: "Flawless, long-lasting makeup for your special day", icon: "💄" },
        { name: "Skin Care & Facials", description: "Rejuvenating treatments tailored to your unique skin type", icon: "✨" },
        { name: "Nail Artistry", description: "Manicures, pedicures, acrylics and custom nail art", icon: "💅" },
      ],
      whyChooseUs: [
        "Award-winning styling team",
        "Premium international products used exclusively",
        "Relaxing, hygienic, and luxurious environment",
        "Personalized consultations for every client",
      ]
    }
  },

  3: { // TechZone Store (Electronics)
    apifyData: {
      title: "TechZone Store",
      phone: "+91 99887 76655",
      address: "Block A, Connaught Place, New Delhi, Delhi 110001",
      totalScore: 4.3,
      reviewsCount: 567,
      imageUrls: [
        "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1200",
        "https://images.unsplash.com/photo-1531297172867-4f40f0653d9d?w=1200",
        "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600",
      ],
      categories: ["Electronics Store", "Computer Store"],
      openingHours: [
        { day: "Monday", hours: "10:30 AM – 9:00 PM" },
        { day: "Tuesday", hours: "10:30 AM – 9:00 PM" },
        { day: "Wednesday", hours: "10:30 AM – 9:00 PM" },
        { day: "Thursday", hours: "10:30 AM – 9:00 PM" },
        { day: "Friday", hours: "10:30 AM – 9:30 PM" },
        { day: "Saturday", hours: "10:30 AM – 9:30 PM" },
        { day: "Sunday", hours: "11:00 AM – 8:00 PM" },
      ],
      reviews: [
        { name: "Vikram R.", text: "Got a great deal on my new laptop. The staff was very helpful in explaining specs.", stars: 5, publishedAtDate: "2024-03-10T00:00:00.000Z" },
        { name: "Suresh P.", text: "Good collection of accessories but prices are slightly high.", stars: 4, publishedAtDate: "2024-03-22T00:00:00.000Z" },
        { name: "Neha W.", text: "Excellent after-sales service when my headphones had an issue.", stars: 5, publishedAtDate: "2024-04-05T00:00:00.000Z" }
      ]
    },
    websiteContent: {
      businessName: "TechZone Store",
      tagline: "Your One-Stop Destination for All Things Tech",
      aboutText: "TechZone Store has been Delhi's trusted hub for electronics for over a decade. Located conveniently in Connaught Place, we offer a curated selection of the latest laptops, smartphones, and accessories from top global brands. Our tech-savvy staff is dedicated to helping you find exactly what you need with honest advice and unbeatable after-sales support.",
      primaryColor: "#2980b9",
      secondaryColor: "#3498db",
      heroImage: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1200",
      aboutImage: "https://images.unsplash.com/photo-1531297172867-4f40f0653d9d?w=800",
      galleryImages: [
        "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800",
        "https://images.unsplash.com/photo-1491933382434-500287f9b54b?w=800",
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800",
        "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800",
      ],
      videos: [
        "https://www.w3schools.com/html/mov_bbb.mp4",
        "https://www.w3schools.com/html/movie.mp4",
      ],
      hasVideo: true,
      videoSectionTitle: "See Our Products In Action",
      videoSectionSubtitle: "Browse our live demos and discover the technology that's changing the way you work and play.",
      callToAction: "Explore Products",
      services: [
        { name: "Laptops & PCs", description: "Latest models from Apple, Dell, HP, Lenovo and more", icon: "💻" },
        { name: "Smartphones", description: "Flagship and budget phones with live demo units", icon: "📱" },
        { name: "Premium Audio", description: "Headphones, speakers, and home theater systems", icon: "🎧" },
        { name: "Tech Support", description: "In-house repair and software troubleshooting", icon: "🔧" },
      ],
      whyChooseUs: [
        "Authorized dealer for major brands",
        "Price match guarantee in Delhi NCR",
        "Expert staff with unbiased recommendations",
        "Dedicated repair and service desk",
      ]
    }
  }
};
