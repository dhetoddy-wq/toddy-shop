// Sample content. Everything here can be changed later from /admin.
export const sampleSettings = {
  name: "Dhe... Toddy Family Restaurant",
  name_ml: "ദേ... ടോഡി ഫാമിലി റെസ്റ്റോറന്റ്",
  tagline: "Nadan Kerala flavours for families and friends — Near NSS College, Ayalur Road, Thalavattampara, Palakkad.",
  story:
    "Dhe... Toddy Family Restaurant brings authentic nadan Kerala flavours to Ayalur Road, Thalavattampara, Palakkad. Opened on December 3, 2026, our kitchen is built as a warm gathering place for families and friends.\n\nOur fish and seafood arrive fresh from the market each morning, and every meat, kappa, and curry dish is slow-cooked with traditional spices.\n\nWe have a welcoming family dining area. Come hungry.",
  phone: "7356292599",
  whatsapp: "7356292599",
  address: "Near NSS College, Ayalur Road, Thalavattampara, Palakkad, Kerala",
  landmark: "Near NSS College, Thalavattampara",
  directions:
    "Located on Ayalur Road near NSS College, Thalavattampara, Palakkad. Easy road access with parking nearby.",
  latitude: 10.654,
  longitude: 76.597,
};

// [category, name, Malayalam name, description, price, image_url]
export const sampleMenu = [
  // Toddy / കള്ള് (editable from /admin)
  ["Toddy / കള്ള്", "Fresh Coconut Toddy (1 Litre)", "തെങ്ങിൻ കള്ള് (1 ലിറ്റർ)", "Tapped fresh each morning from local coconut palms.", 140, "/images/fresh-coconut-toddy.jpg"],
  ["Toddy / കള്ള്", "Fresh Coconut Toddy (500 ml)", "തെങ്ങിൻ കള്ള് (500 മില്ലി)", "Served chilled in earthen pots.", 75, "/images/fresh-coconut-toddy.jpg"],

  // Meats (from uploaded menu card)
  ["Meats", "Duck", "താറാവ്", "Slow-cooked nadan duck curry / roast.", 220, "/images/menu-duck.jpg"],
  ["Meats", "Pork", "പോർക്ക്", "Traditional Kerala style pork.", 220, "/images/menu-pork.jpg"],
  ["Meats", "Rabbit", "മുയൽ", "Spiced nadan rabbit preparation.", 300, "/images/menu-rabbit.jpg"],
  ["Meats", "Beef", "ബീഫ്", "Slow-roasted Kerala style beef.", 200, "/images/shop-beef-fry.jpg"],
  ["Meats", "Beef Liver", "ബീഫ് ലിവർ", "Pepper-fried beef liver.", 150, "/images/menu-beef-liver.jpg"],
  ["Meats", "Mutton Head (Attinthala)", "ആട്ടിൻതല", "Traditional slow-cooked mutton head curry.", 300, "/images/menu-mutton-head.jpg"],
  ["Meats", "Quail (Kada)", "കാട", "Spiced fried / roasted quail.", 130, "/images/menu-quail.jpg"],
  ["Meats", "Chicken Chilli", "ചിക്കൻ ചില്ലി", "Spicy Kerala style chilli chicken.", 150, "/images/menu-chicken-chilli.jpg"],
  ["Meats", "Chicken Roast", "ചിക്കൻ റോസ്", "Rich masala chicken roast.", 170, "/images/menu-chicken-roast.jpg"],
  ["Meats", "Chicken Parts", "ചിക്കൻപാർട്ട്", "Crispy spiced chicken parts fry.", 80, "/images/menu-chicken-parts.jpg"],
  ["Meats", "Boti", "ബോട്ടി", "Traditional spiced boti.", null, "/images/menu-boti.jpg"],
  ["Meats", "Pidikozhi (Country Chicken)", "പിടിക്കോഴി", "വലുപ്പം അനുസരിച്ച് (Price according to size).", null, "/images/menu-pidikozhi.jpg"],

  // Kappa & Breads (from uploaded menu card)
  ["Kappa & Breads", "Chapathi", "ചപ്പാത്തി", "Soft wheat flatbread.", 10, "/images/shop-porotta.jpg"],
  ["Kappa & Breads", "Nice Pathiri", "നൈസ് പത്തിരി", "Thin Malabar rice pathiri.", 10, "/images/shop-porotta.jpg"],
  ["Kappa & Breads", "Kappa", "കപ്പ", "Steamed seasoned tapioca.", 30, "/images/kappa-meen-curry.jpg"],

  // Fish & Seafood (from uploaded menu card)
  ["Fish & Seafood", "Kallummakkaya (Mussels)", "കല്ലുമ്മക്കായ", "Spiced mussels roast / fry.", 300, "/images/kallummakkaya-mussels.jpg"],
  ["Fish & Seafood", "Chemmeen (Prawns)", "ചെമ്മീൻ", "Prawns roasted with shallots and curry leaves.", 220, "/images/chemmeen-prawns.jpg"],
  ["Fish & Seafood", "Erunthu (Clams)", "എരുന്ത്", "Nadan clam meat fry.", 180, "/images/erunthu-clams.jpg"],
  ["Fish & Seafood", "Podi Meen (Small Fish)", "പൊടി മീൻ", "Crispy fried small fish.", 180, "/images/podi-meen.jpg"],
  ["Fish & Seafood", "Koonthal (Squid)", "കൂന്തൾ", "Pepper-spiced squid rings.", 250, "/images/koonthal-squid.jpg"],
  ["Fish & Seafood", "Crab Lollipop", "ഞണ്ട് ലോലിപോപ്പ്", "Crispy spiced crab lollipop.", 200, "/images/crab-lollipop.jpg"],
  ["Fish & Seafood", "Karimeen Pollichathu", "കരിമീൻ പൊള്ളിച്ചത്", "വലുപ്പം അനുസരിച്ച് (Price according to size).", null, "/images/karimeen-pollichathu.jpg"],
  ["Fish & Seafood", "Njandu (Crab)", "ഞണ്ട്", "മാർക്കറ്റ് വില അനുസരിച്ച് (According to market price).", null, ""],
  ["Fish & Seafood", "Ayala (Mackerel)", "അയല", "മാർക്കറ്റ് വില അനുസരിച്ച് (According to market price).", null, "/images/shop-fish-clams.jpg"],
  ["Fish & Seafood", "Meen Thalakari (Fish Head Curry)", "മീൻ തലക്കറി", "മാർക്കറ്റ് വില അനുസരിച്ച് (According to market price).", null, ""],
  ["Fish & Seafood", "Nutter Pollichathu", "നട്ടർ പൊള്ളിച്ചത്", "മാർക്കറ്റ് വില അനുസരിച്ച് (According to market price).", null, ""],
  ["Fish & Seafood", "Meen Mutta (Fish Roe)", "മീൻമുട്ട", "മാർക്കറ്റ് വില അനുസരിച്ച് (According to market price).", null, ""],
  ["Fish & Seafood", "Manthal (Sole Fish)", "മാന്തൾ", "മാർക്കറ്റ് വില അനുസരിച്ച് (According to market price).", null, ""],
  ["Fish & Seafood", "Chemballi (Red Snapper)", "ചെമ്പല്ലി", "മാർക്കറ്റ് വില അനുസരിച്ച് (According to market price).", null, ""],
  ["Fish & Seafood", "Kalanji (Sea Bass)", "കാളാഞ്ചി", "മാർക്കറ്റ് വില അനുസരിച്ച് (According to market price).", null, ""],
];

export const sampleGallery = [
  ["Dhe... Toddy Family Restaurant", "Illuminated entrance at Ayalur Road, Thalavattampara, Palakkad.", "/images/restaurant-exterior.jpg"],
  ["Nadan Specials & Seafood", "Karimeen, crab, prawns, beef, kappa, biriyani, and fresh juices.", "/images/specials-collage.jpg"],
  ["Menu & Rate Card", "Today's Meats, Kappa & Breads, and fresh Fish rates.", "/images/menu-rate-card.jpg"],
  ["Grand Opening Celebration", "Opened December 3, 2026 near NSS College, Thalavattampara.", "/images/grand-opening-poster.jpg"],
];

export const sampleReviews = [
  ["Rajesh & Family, Palakkad", "Stopped by with family near NSS College. The duck, beef, and kappa were unforgettable.", 5],
  ["Meera Nair, Thrissur", "Clean family seating area, friendly staff, and fresh seafood straight from the market.", 5],
  ["Thomas Varghese, Ottapalam", "Easy to find on Ayalur Road. Great nadan flavours and reasonable prices.", 5],
];
