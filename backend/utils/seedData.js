import bcrypt from "bcryptjs";
import { generateId } from "./localStore.js";

export const DEMO_USER_ID = "660000000000000000000001";

export const getSeedUsers = () => [
  {
    _id: DEMO_USER_ID,
    id: DEMO_USER_ID,
    name: "Demo Host",
    email: "demo@homelyhub.com",
    phoneNumber: "9876543210",
    password: bcrypt.hashSync("password123", 10),
    avatar: {
      url: "https://api.dicebear.com/9.x/initials/svg?seed=Demo%20Host&backgroundColor=e11d48",
    },
    role: "user",
    wishlist: [],
    createdAt: new Date().toISOString(),
  },
];

const PHOTO_POOL = [
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1486304873000-235643847519?auto=format&fit=crop&w=1200&q=80",
];

const ALL_AMENITIES = [
  { name: "Wifi", icon: "wifi" },
  { name: "Kitchen", icon: "kitchen" },
  { name: "Free Parking", icon: "garage_home" },
  { name: "Washing Machine", icon: "local_laundry_service" },
  { name: "Tv", icon: "tv" },
  { name: "Pool", icon: "pool" },
  { name: "Ac", icon: "air" },
];

const EXTRA_CATALOG = [
  ["Lakeview Haveli Suite", "Udaipur", "Rajasthan", "Lal Ghat", 313001, "Hotel", "Room", 2, 5200],
  ["Ganges Morning Terrace", "Rishikesh", "Uttarakhand", "Tapovan", 249192, "Guest House", "Entire Home", 4, 3400],
  ["Deodar Ridge Bungalow", "Shimla", "Himachal Pradesh", "Mashobra", 171007, "House", "Entire Home", 6, 6100],
  ["Misty Tea Garden Cottage", "Darjeeling", "West Bengal", "Lebong", 734105, "Guest House", "Room", 3, 3700],
  ["Nilgiri Glasshouse", "Ooty", "Tamil Nadu", "Fernhill", 643004, "House", "Entire Home", 5, 5800],
  ["Coffee Estate Retreat", "Coorg", "Karnataka", "Madikeri", 571201, "House", "Entire Home", 6, 6400],
  ["French Quarter Courtyard", "Puducherry", "Puducherry", "White Town", 605001, "Guest House", "Room", 2, 4100],
  ["Heritage Ghat Residence", "Varanasi", "Uttar Pradesh", "Assi Ghat", 221005, "Guest House", "Room", 3, 2900],
  ["Park Street Penthouse", "Kolkata", "West Bengal", "Park Street", 700016, "Flat", "Entire Home", 4, 4600],
  ["Jubilee Hills Pool Villa", "Hyderabad", "Telangana", "Jubilee Hills", 500033, "House", "Entire Home", 8, 8900],
  ["ECR Beachfront Bungalow", "Chennai", "Tamil Nadu", "East Coast Road", 600115, "House", "Entire Home", 6, 7200],
  ["Koregaon Garden Flat", "Pune", "Maharashtra", "Koregaon Park", 411001, "Flat", "Entire Home", 3, 3500],
  ["Dal Lake Cedar House", "Srinagar", "Jammu & Kashmir", "Boulevard Road", 190001, "Guest House", "Entire Home", 4, 5900],
  ["Golden City Courtyard", "Amritsar", "Punjab", "Ranjit Avenue", 143001, "Hotel", "Room", 2, 3300],
  ["Coral Reef Beach Hut", "Havelock", "Andaman & Nicobar", "Radhanagar", 744211, "House", "Room", 2, 6700],
  ["Royal Palace View Flat", "Mysuru", "Karnataka", "Vijayanagar", 570017, "Flat", "Entire Home", 4, 2800],
  ["Misty Valley Infinity Villa", "Lonavala", "Maharashtra", "Khandala", 410301, "House", "Entire Home", 8, 9500],
  ["Cloud Nine Tea Villa", "Munnar", "Kerala", "Devikulam", 685613, "House", "Entire Home", 5, 5300],
  ["Blue City Rooftop Haven", "Jodhpur", "Rajasthan", "Navchokiya", 342001, "Guest House", "Room", 2, 3600],
  ["Boulder Ridge Eco Stay", "Hampi", "Karnataka", "Virupapur Gaddi", 583239, "Guest House", "Room", 3, 2700],
  ["Fort Kochi Colonial Loft", "Kochi", "Kerala", "Fort Kochi", 682001, "Flat", "Entire Home", 4, 4400],
  ["Strawberry Hill Chalet", "Mahabaleshwar", "Maharashtra", "Panchgani", 412805, "House", "Entire Home", 6, 6200],
  ["Mall Road Pine Studio", "Mussoorie", "Uttarakhand", "Landour", 248179, "Flat", "Entire Home", 2, 4300],
  ["Naini Lake Boutique Stay", "Nainital", "Uttarakhand", "Mallital", 263001, "Hotel", "Room", 3, 4000],
  ["Cliffside Sunset Studio", "Varkala", "Kerala", "North Cliff", 695141, "Flat", "Entire Home", 2, 3800],
  ["Palm Cove Beach Cottage", "Gokarna", "Karnataka", "Kudle Beach", 581326, "House", "Entire Home", 4, 4100],
  ["Indus Valley Retreat", "Leh", "Ladakh", "Changspa", 194101, "Guest House", "Room", 3, 4900],
  ["Desert Mirage Camp Suite", "Jaisalmer", "Rajasthan", "Sam Sand Dunes", 345001, "Hotel", "Room", 2, 5600],
  ["Vineyard View Estate", "Nashik", "Maharashtra", "Gangapur Road", 422222, "House", "Entire Home", 6, 6900],
  ["Pinewood Waterfall Cabin", "Shillong", "Meghalaya", "Laitumkhrah", 793003, "Guest House", "Entire Home", 4, 3900],
  ["Baga Lantern Loft", "Goa", "Goa", "Baga", 403516, "Flat", "Entire Home", 3, 4700],
  ["Assagao Boho Villa", "Goa", "Goa", "Assagao", 403507, "House", "Entire Home", 6, 8400],
  ["Candolim Poolside Condo", "Goa", "Goa", "Candolim", 403515, "Flat", "Entire Home", 4, 5100],
  ["Solang Snow Cabin", "Manali", "Himachal Pradesh", "Solang Valley", 175103, "House", "Entire Home", 4, 5500],
  ["Kullu Orchard Homestay", "Kullu", "Himachal Pradesh", "Naggar", 175130, "Guest House", "Room", 2, 2600],
  ["Pink City Boutique Suite", "Jaipur", "Rajasthan", "Bani Park", 302016, "Hotel", "Room", 3, 4200],
  ["Amer Hilltop Haveli", "Jaipur", "Rajasthan", "Amer Road", 302028, "House", "Entire Home", 6, 7800],
  ["Whitefield Executive Flat", "Bengaluru", "Karnataka", "Whitefield", 560066, "Flat", "Entire Home", 3, 3100],
  ["Koramangala Terrace Studio", "Bengaluru", "Karnataka", "Koramangala", 560034, "Flat", "Entire Home", 2, 3400],
  ["Bandra Art Deco Loft", "Mumbai", "Maharashtra", "Bandra West", 400050, "Flat", "Entire Home", 3, 6600],
  ["Colaba Harbor Suite", "Mumbai", "Maharashtra", "Colaba", 400001, "Hotel", "Room", 2, 7900],
  ["Juhu Sea Breeze Condo", "Mumbai", "Maharashtra", "Juhu", 400049, "Flat", "Entire Home", 4, 7100],
  ["Kovalam Ocean Terrace", "Thiruvananthapuram", "Kerala", "Kovalam", 695527, "Hotel", "Room", 2, 5400],
  ["Wayanad Bamboo Treehouse", "Wayanad", "Kerala", "Vythiri", 673576, "House", "Entire Home", 4, 5700],
  ["Kumarakom Lagoon Villa", "Kumarakom", "Kerala", "Vembanad", 686563, "House", "Entire Home", 6, 8200],
  ["Pushkar Oasis Courtyard", "Pushkar", "Rajasthan", "Varaha Ghat", 305022, "Guest House", "Room", 3, 2800],
  ["Ranthambore Safari Lodge", "Sawai Madhopur", "Rajasthan", "Ranthambore", 322001, "Hotel", "Room", 4, 6300],
  ["Kasauli Pineview Cottage", "Kasauli", "Himachal Pradesh", "Upper Mall", 173204, "House", "Entire Home", 5, 4800],
  ["Dharamshala Zen Retreat", "Dharamshala", "Himachal Pradesh", "McLeod Ganj", 176219, "Guest House", "Room", 2, 3100],
  ["Gangtok Himalayan Suite", "Gangtok", "Sikkim", "MG Marg", 737101, "Hotel", "Room", 3, 4500],
  ["Khajuraho Heritage Villa", "Khajuraho", "Madhya Pradesh", "Sevagram", 471606, "House", "Entire Home", 4, 3600],
  ["Bhopal Lakefront Apartment", "Bhopal", "Madhya Pradesh", "Shyamla Hills", 462002, "Flat", "Entire Home", 4, 3200],
  ["Auroville Quiet Studio", "Puducherry", "Puducherry", "Auroville", 605101, "Flat", "Entire Home", 2, 3500],
  ["Mahabalipuram Shore House", "Mahabalipuram", "Tamil Nadu", "Beach Road", 603104, "House", "Entire Home", 6, 5900],
  ["Kodaikanal Mist Bungalow", "Kodaikanal", "Tamil Nadu", "Coaker's Walk", 624101, "House", "Entire Home", 5, 4600],
  ["Chikmagalur Hill Villa", "Chikmagalur", "Karnataka", "Mullayanagiri", 577101, "House", "Entire Home", 6, 5200],
  ["Alibaug Palm Pool House", "Alibaug", "Maharashtra", "Kihim", 402201, "House", "Entire Home", 8, 9200],
  ["Hauz Khas Designer Flat", "New Delhi", "Delhi", "Hauz Khas", 110016, "Flat", "Entire Home", 4, 5800],
  ["Chandigarh Courtyard Home", "Chandigarh", "Chandigarh", "Sector 10", 160011, "House", "Entire Home", 5, 4400],
];

const buildImages = (offset) =>
  Array.from({ length: 5 }, (_, i) => ({
    url: PHOTO_POOL[(offset + i) % PHOTO_POOL.length],
    public_id: `seed_${offset}_${i}`,
  }));

const pickAmenities = (idx) => {
  const result = [ALL_AMENITIES[0]];
  if (idx % 2 === 0) result.push(ALL_AMENITIES[1]);
  if (idx % 3 === 0) result.push(ALL_AMENITIES[2]);
  if (idx % 4 === 0) result.push(ALL_AMENITIES[3]);
  if (idx % 2 === 1) result.push(ALL_AMENITIES[4]);
  if (idx % 3 === 1) result.push(ALL_AMENITIES[5]);
  result.push(ALL_AMENITIES[6]);
  return result;
};

export const buildExtraSeedProperties = () =>
  EXTRA_CATALOG.map(
    ([name, city, state, area, pincode, propertyType, roomType, maxGuest, price], idx) => ({
      _id: generateId(),
      propertyName: name,
      description: `Enjoy a memorable stay at ${name} in ${area}, ${city}. Designed for comfort with sunlit spaces, fast Wi-Fi, and easy access to local cafés and sights.`,
      propertyType,
      roomType,
      extraInfo: "Valid government ID required at check-in. Quiet hours after 10:30 PM.",
      address: { area, city, state, pincode },
      amenities: pickAmenities(idx),
      checkInTime: idx % 2 === 0 ? "14:00" : "13:00",
      checkOutTime: "11:00",
      maximumGuest: maxGuest,
      price,
      images: buildImages((idx * 3 + 5) % PHOTO_POOL.length),
      userId: DEMO_USER_ID,
      currentBookings: [],
      createdAt: new Date(Date.now() - (idx + 1) * 3600 * 1000).toISOString(),
    })
  );

export const getSeedProperties = () => {
  const hero = [
    {
      _id: generateId(),
      propertyName: "Sunlit Sea-View Villa",
      description:
        "Wake up to the sound of waves in this breezy coastal villa featuring wide verandas, a private plunge pool, and fast Wi-Fi for remote work.",
      propertyType: "House",
      roomType: "Entire Home",
      extraInfo: "Check-in after 2:00 PM. Quiet hours after 10:30 PM. Pets welcome with prior notice.",
      address: { area: "Anjuna Beach Road", city: "Goa", state: "Goa", pincode: 403509 },
      amenities: [ALL_AMENITIES[0], ALL_AMENITIES[5], ALL_AMENITIES[1], ALL_AMENITIES[6], ALL_AMENITIES[2]],
      checkInTime: "14:00",
      checkOutTime: "11:00",
      maximumGuest: 6,
      price: 6800,
      images: buildImages(0),
      userId: DEMO_USER_ID,
      currentBookings: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: generateId(),
      propertyName: "Himalayan Cedar Cabin",
      description:
        "A cozy timber cabin nestled among pine forests with sweeping valley views, wood interiors, and peaceful mountain mornings.",
      propertyType: "Guest House",
      roomType: "Entire Home",
      extraInfo: "Ideal for couples and writers. Extra blankets and heater provided.",
      address: { area: "Old Manali", city: "Manali", state: "Himachal Pradesh", pincode: 175131 },
      amenities: [ALL_AMENITIES[0], ALL_AMENITIES[1], ALL_AMENITIES[4], ALL_AMENITIES[2]],
      checkInTime: "13:00",
      checkOutTime: "11:00",
      maximumGuest: 4,
      price: 4200,
      images: buildImages(5),
      userId: DEMO_USER_ID,
      currentBookings: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: generateId(),
      propertyName: "Royal Courtyard Heritage Stay",
      description:
        "Hand-painted arches, sunlit sandstone courtyards, and modern comforts just minutes from the historic palaces and vibrant bazaars of Jaipur.",
      propertyType: "Hotel",
      roomType: "Room",
      extraInfo: "Complimentary morning masala chai on the rooftop terrace.",
      address: { area: "C-Scheme", city: "Jaipur", state: "Rajasthan", pincode: 302001 },
      amenities: [ALL_AMENITIES[0], ALL_AMENITIES[6], ALL_AMENITIES[4], ALL_AMENITIES[5], ALL_AMENITIES[2]],
      checkInTime: "12:00",
      checkOutTime: "10:30",
      maximumGuest: 3,
      price: 3900,
      images: buildImages(10),
      userId: DEMO_USER_ID,
      currentBookings: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: generateId(),
      propertyName: "Minimalist Indiranagar Loft",
      description:
        "Bright, airy design apartment walking distance from cafes, breweries, and the metro. Dedicated workspace and sunlit balcony.",
      propertyType: "Flat",
      roomType: "Entire Home",
      extraInfo: "No smoking indoors. Self check-in via smart lock.",
      address: { area: "100 Feet Road, Indiranagar", city: "Bengaluru", state: "Karnataka", pincode: 560038 },
      amenities: [ALL_AMENITIES[0], ALL_AMENITIES[1], ALL_AMENITIES[3], ALL_AMENITIES[6], ALL_AMENITIES[4]],
      checkInTime: "14:00",
      checkOutTime: "11:00",
      maximumGuest: 2,
      price: 3200,
      images: buildImages(15),
      userId: DEMO_USER_ID,
      currentBookings: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: generateId(),
      propertyName: "Backwater Palm Retreat",
      description:
        "Serene waterfront house framed by coconut palms. Enjoy traditional Kerala architecture, shaded hammocks, and gentle evening breezes.",
      propertyType: "House",
      roomType: "Entire Home",
      extraInfo: "Kayak rental and home-cooked breakfast available on request.",
      address: { area: "Alleppey Boat Jetty", city: "Alappuzha", state: "Kerala", pincode: 688011 },
      amenities: [ALL_AMENITIES[0], ALL_AMENITIES[1], ALL_AMENITIES[6], ALL_AMENITIES[2], ALL_AMENITIES[3]],
      checkInTime: "13:00",
      checkOutTime: "11:00",
      maximumGuest: 5,
      price: 5400,
      images: buildImages(20),
      userId: DEMO_USER_ID,
      currentBookings: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: generateId(),
      propertyName: "Marine Drive Skyline Suite",
      description:
        "Elevated high-floor apartment overlooking the Arabian Sea with floor-to-ceiling windows, plush bedding, and seamless access to South Mumbai.",
      propertyType: "Flat",
      roomType: "Room",
      extraInfo: "Valid government ID required at check-in.",
      address: { area: "Nariman Point", city: "Mumbai", state: "Maharashtra", pincode: 400021 },
      amenities: [ALL_AMENITIES[0], ALL_AMENITIES[6], ALL_AMENITIES[4], ALL_AMENITIES[3]],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      maximumGuest: 2,
      price: 7500,
      images: buildImages(25),
      userId: DEMO_USER_ID,
      currentBookings: [],
      createdAt: new Date().toISOString(),
    },
  ];

  return [...hero, ...buildExtraSeedProperties()];
};
