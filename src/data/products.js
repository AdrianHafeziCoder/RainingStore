/* ------------------------------------------------------------------
   All store products live in this array.
   The first time the app runs, it is copied into localStorage so the
   admin panel can add, edit and delete products without a server.
   Fields: id, name, category, price, oldPrice, rating, reviews, stock,
   icon (see ProductArt), hue (0-360 card tint), tag, colors, sizes,
   description, features, featured, createdAt
------------------------------------------------------------------- */

export const CATEGORIES = [
  { name: "Rainwear", blurb: "Jackets, ponchos and umbrellas", icon: "umbrella" },
  { name: "Footwear", blurb: "Boots made for puddles", icon: "boots" },
  { name: "Bags", blurb: "Dry bags and packs", icon: "backpack" },
  { name: "Cozy Home", blurb: "Candles, throws and lamps", icon: "candle" },
  { name: "Tech", blurb: "Sound and gear for wet days", icon: "headphones" },
  { name: "Accessories", blurb: "Small things that matter", icon: "bottle" },
];

export const COLORS = {
  night: { name: "Night", hex: "#1e2a4a" },
  sky: { name: "Sky", hex: "#38bdf8" },
  mint: { name: "Mint", hex: "#2dd4bf" },
  sand: { name: "Sand", hex: "#d6c4a1" },
  rose: { name: "Rose", hex: "#fb7185" },
  amber: { name: "Amber", hex: "#fbbf24" },
  slate: { name: "Slate", hex: "#64748b" },
  forest: { name: "Forest", hex: "#166534" },
  white: { name: "Cloud", hex: "#e2e8f0" },
  black: { name: "Black", hex: "#0f172a" },
};
const SIZES_CLOTH = ["XS", "S", "M", "L", "XL"];
const SIZES_SHOE = ["38", "39", "40", "41", "42", "43", "44"];
const SIZES_KIDS = ["26", "28", "30", "32", "34"];

let n = 0;
const P = (name, category, price, oldPrice, rating, reviews, stock, icon, hue, tag, colors, sizes, description, features, featured = false) => ({
  id: `p${++n}`,
  name,
  category,
  price,
  oldPrice,
  rating,
  reviews,
  stock,
  icon,
  hue,
  tag,
  colors: colors.map((c) => COLORS[c]),
  sizes,
  description,
  features,
  featured,
  createdAt: Date.UTC(2026, 0, 1) + n * 864e5 * 6,
});

export const PRODUCTS = [
  /* ---------------- Rainwear ---------------- */
  P("Storm Shield Umbrella", "Rainwear", 34.9, 44.9, 4.8, 412, 60, "umbrella", 205, "Best seller", ["night", "sky", "rose"], [], "A double-canopy umbrella that shrugs off gusts up to 60 km/h. The vented top lets wind through instead of flipping inside out.", ["Double vented canopy", "Fiberglass ribs", "Auto open and close", "Teflon coated fabric"], true),
  P("Pocket Drizzle Umbrella", "Rainwear", 19.5, null, 4.5, 288, 120, "umbrella", 180, "", ["black", "mint", "amber"], [], "Folds to the size of a water bottle. Lives in your bag, ready when the sky turns.", ["18 cm folded length", "280 g total weight", "UPF 50+ canopy"]),
  P("Midnight Trench Raincoat", "Rainwear", 129, 159, 4.7, 156, 34, "jacket", 225, "Sale", ["night", "sand", "forest"], SIZES_CLOTH, "A long, clean trench with fully taped seams and a roomy hood. Smart enough for the office, tough enough for the walk home.", ["10,000 mm waterproof rating", "Fully taped seams", "Adjustable storm hood", "Two zip pockets"], true),
  P("Cloudbreak Shell Jacket", "Rainwear", 98, null, 4.6, 203, 48, "jacket", 195, "New", ["sky", "black", "amber"], SIZES_CLOTH, "Ultralight 3-layer shell for hikes and commutes. Packs into its own chest pocket.", ["3-layer breathable fabric", "Pit zips", "Packs into pocket", "Reflective details"], true),
  P("Puddle Poncho", "Rainwear", 24, null, 4.2, 97, 80, "jacket", 170, "", ["mint", "rose", "white"], ["One size"], "Throw it on over anything, backpack included. Snap sides turn it into a cape or a sleeve.", ["Fits over backpacks", "Snap side closures", "Packs flat"]),
  P("Drift Bucket Hat", "Rainwear", 29, 36, 4.4, 134, 70, "cap", 160, "Sale", ["night", "sand", "forest"], ["S/M", "L/XL"], "A soft waterproof bucket hat with a wide brim that keeps rain off your face and neck.", ["Waterproof cotton blend", "Wide 6 cm brim", "Drawcord chin strap"]),
  P("Kids Splash Raincoat", "Rainwear", 45, null, 4.9, 221, 52, "jacket", 45, "Best seller", ["amber", "sky", "rose"], ["3-4Y", "5-6Y", "7-8Y", "9-10Y"], "Bright, easy to put on, and impossible to lose in a crowd. Zip-up front with a hood that stays put.", ["Reflective strips", "Easy zip", "Machine washable"]),
  P("Windproof Travel Umbrella", "Rainwear", 42, null, 4.6, 118, 44, "umbrella", 215, "", ["black", "slate", "night"], [], "Reinforced frame and a compact fold for travel. Tested in real storms, not just a lab.", ["Reinforced steel shaft", "Wind tested to 80 km/h", "Includes travel sleeve"]),

  /* ---------------- Footwear ---------------- */
  P("Puddle Jumper Boots", "Footwear", 64, 79, 4.7, 340, 58, "boots", 195, "Best seller", ["black", "forest", "amber"], SIZES_SHOE, "Classic rubber wellies with a cushioned insole and grippy sole for wet pavement.", ["Natural rubber", "Cushioned insole", "Anti-slip outsole", "Pull handles"], true),
  P("Harbor Chelsea Rain Boots", "Footwear", 92, null, 4.5, 126, 36, "boots", 25, "New", ["black", "sand"], SIZES_SHOE, "A rain boot that finally looks like a boot. Elastic side panels and a low heel.", ["Waterproof rubber upper", "Elastic gussets", "Slim silhouette"], true),
  P("Trail Waterproof Boots", "Footwear", 139, 169, 4.8, 187, 28, "boots", 140, "Sale", ["forest", "black", "slate"], SIZES_SHOE, "Hiking boots with a membrane that keeps water out and lets sweat escape.", ["Waterproof membrane", "Vibram style outsole", "Padded ankle"]),
  P("Mini Rain Boots", "Footwear", 34, null, 4.9, 264, 66, "boots", 55, "", ["amber", "rose", "sky"], SIZES_KIDS, "Light and flexible boots with easy pull-on handles. Puddle approved.", ["Pull-on handles", "Flexible sole", "Fun glow-in-dark print"]),
  P("Fog Walker Sneakers", "Footwear", 84, null, 4.3, 95, 40, "boots", 215, "", ["white", "black", "mint"], SIZES_SHOE, "Water-resistant knit sneakers that handle drizzle and still feel like sneakers.", ["Water-repellent knit", "Memory foam insole", "Recycled laces"]),
  P("Cozy Lined Wellies", "Footwear", 79, 95, 4.6, 112, 31, "boots", 350, "Sale", ["rose", "night", "sand"], SIZES_SHOE, "Wellies with a removable fleece lining for cold, wet mornings.", ["Removable fleece liner", "Insulated to -10 C", "Easy clean"]),

  /* ---------------- Bags ---------------- */
  P("Downpour Backpack 25L", "Bags", 89, 109, 4.8, 305, 45, "backpack", 200, "Best seller", ["black", "night", "forest"], [], "Roll-top backpack with welded seams. Your laptop stays dry even when you do not.", ["Welded waterproof seams", "Padded laptop sleeve", "Roll-top closure", "25 L capacity"], true),
  P("Dry Roll-Top Bag 15L", "Bags", 38, null, 4.4, 142, 90, "backpack", 170, "", ["amber", "sky", "black"], [], "Throw-in dry bag for the beach, kayak or a bike ride in the rain.", ["IPX6 rated", "Reflective logo", "Floats on water"]),
  P("Commuter Pack", "Bags", 74, null, 4.5, 118, 52, "backpack", 230, "New", ["slate", "black", "sand"], [], "Slim commuter backpack with hidden pockets and a rain cover that tucks into the base.", ["Built-in rain cover", "Hidden back pocket", "Trolley strap"]),
  P("Waterproof Tote", "Bags", 52, 64, 4.3, 77, 38, "backpack", 15, "Sale", ["sand", "mint", "night"], [], "A roomy tote in wipe-clean coated fabric. Perfect for groceries and drizzly market days.", ["Wipe-clean fabric", "Inner zip pocket", "Shoulder-friendly straps"]),
  P("Crossbody Dry Bag", "Bags", 33, null, 4.2, 64, 75, "backpack", 190, "", ["black", "rose", "amber"], [], "Small enough for essentials, sealed enough for a downpour.", ["Roll-top seal", "Adjustable strap", "Fits phone and wallet"]),
  P("Laptop Rain Sleeve 15\"", "Bags", 29, null, 4.6, 156, 110, "backpack", 245, "", ["night", "slate"], [], "Neoprene sleeve with a waterproof zip. Slip it into any bag for an extra layer of protection.", ["Waterproof zip", "Neoprene padding", "Fits 13-15 inch laptops"]),

  /* ---------------- Cozy Home ---------------- */
  P("Rainy Day Ceramic Mug", "Cozy Home", 18, null, 4.8, 390, 150, "mug", 25, "Best seller", ["white", "night", "sand"], [], "Hand-glazed 350 ml mug with a wide handle. Made for tea and a window seat.", ["350 ml capacity", "Dishwasher safe", "Hand glazed"], true),
  P("Petrichor Soy Candle", "Cozy Home", 26, null, 4.9, 214, 85, "candle", 165, "New", ["white", "forest"], [], "A candle that smells like the first rain on warm earth. Soy wax, 45 hour burn.", ["45 hour burn", "Soy wax", "Cotton wick"]),
  P("Cabin Wool Blanket", "Cozy Home", 96, 120, 4.7, 143, 26, "blanket", 30, "Sale", ["sand", "slate", "forest"], [], "A heavy, soft wool-blend throw for the couch or the foot of the bed.", ["Wool blend", "130 x 180 cm", "Machine washable"]),
  P("Storm Glow Lamp", "Cozy Home", 58, null, 4.6, 98, 40, "lamp", 45, "", ["amber", "white"], [], "A warm dimmable lamp with a soft lantern glow. Wireless charging base included.", ["Touch dimmer", "Warm 2700K", "Wireless charging base"], true),
  P("Cloud Weighted Throw", "Cozy Home", 119, null, 4.5, 72, 22, "blanket", 220, "", ["slate", "night"], [], "A weighted throw that feels like a hug. Breathable cotton shell with glass bead fill.", ["6 kg weight", "Breathable cotton", "Glass beads"]),
  P("Cedar Rain Candle", "Cozy Home", 24, 30, 4.4, 88, 70, "candle", 120, "Sale", ["forest", "sand"], [], "Warm cedar and smoke notes in a matte glass jar.", ["40 hour burn", "Reusable jar", "Natural fragrance"]),
  P("Tea Time Mug Set (4)", "Cozy Home", 49, null, 4.7, 101, 54, "mug", 200, "", ["white", "sky", "rose"], [], "Four stackable mugs in coastal tones. They fit together, store together, and look good together.", ["Stackable", "Microwave safe", "Set of four"]),
  P("Window Seat Throw", "Cozy Home", 64, null, 4.3, 59, 41, "blanket", 355, "", ["rose", "sand", "night"], [], "A lighter knit throw for sofas and window seats. Soft, drapey and easy to wash.", ["Chunky knit", "Fringe edges", "120 x 160 cm"]),

  /* ---------------- Tech ---------------- */
  P("Rain Sounds Speaker", "Tech", 69, 89, 4.7, 232, 47, "speaker", 205, "Sale", ["night", "white"], [], "A tiny speaker with 12 ambient sounds including rain, thunder and ocean. Falls asleep before you do.", ["12 ambient sounds", "Sleep timer", "20 hour battery"], true),
  P("Aqua Bluetooth Speaker", "Tech", 59, null, 4.6, 187, 66, "speaker", 185, "", ["sky", "black", "amber"], [], "IP67 waterproof speaker with surprisingly big sound. Float it in the pool or hang it in the shower.", ["IP67 waterproof", "Floats", "12 hour battery"]),
  P("Calm ANC Headphones", "Tech", 149, 189, 4.8, 276, 33, "headphones", 250, "Best seller", ["black", "sand", "night"], [], "Active noise cancelling that turns a rainy commute into a quiet moment.", ["Active noise cancelling", "40 hour battery", "Splash resistant"], true),
  P("Sport Rain Earbuds", "Tech", 49, null, 4.4, 164, 90, "headphones", 170, "New", ["black", "mint", "white"], [], "Secure-fit earbuds that survive sweat and sudden showers.", ["IPX5", "8 hour battery", "Secure ear hooks"]),
  P("Aqua Smartwatch", "Tech", 129, null, 4.5, 121, 38, "watch", 210, "", ["black", "slate", "sky"], [], "A water-resistant smartwatch that tracks swims, runs and walks in the rain.", ["5 ATM water resistance", "GPS", "7 day battery"]),
  P("Solar Power Bank 20K", "Tech", 44, 55, 4.2, 83, 72, "speaker", 90, "Sale", ["forest", "black"], [], "Rugged power bank with solar top-up and a splash proof body.", ["20,000 mAh", "Solar trickle charge", "Dual USB-C"]),

  /* ---------------- Accessories ---------------- */
  P("Insulated Bottle 750 ml", "Accessories", 32, null, 4.8, 354, 130, "bottle", 190, "Best seller", ["night", "mint", "rose", "amber"], [], "Keeps drinks hot for 12 hours and cold for 24. Leak-proof and rattle-free.", ["12h hot / 24h cold", "Leak-proof lid", "BPA free"], true),
  P("Merino Rain Scarf", "Accessories", 39, null, 4.5, 94, 62, "scarf", 25, "", ["slate", "sand", "rose"], [], "Merino wool scarf that stays warm even when damp.", ["Merino wool", "Naturally odor resistant", "180 cm length"]),
  P("Waterproof Gloves", "Accessories", 27, 34, 4.3, 71, 84, "scarf", 215, "Sale", ["black", "night"], SIZES_CLOTH.slice(1, 4), "Touchscreen-friendly gloves with a waterproof membrane and fleece lining.", ["Touchscreen fingertips", "Waterproof membrane", "Fleece lining"]),
  P("Aqua Dive Watch", "Accessories", 79, null, 4.6, 88, 29, "watch", 235, "New", ["black", "sky", "amber"], [], "Analog dive-style watch, water resistant to 100 m. Looks great with a rain jacket.", ["100 m water resistant", "Sapphire style glass", "Silicone strap"]),
  P("Thermal Travel Mug 480 ml", "Accessories", 28, null, 4.6, 129, 100, "mug", 160, "", ["black", "white", "forest"], [], "A one-hand travel mug with a lock lid. Fits in most cup holders.", ["Lock lid", "Fits cup holders", "Double wall"]),
  P("Cedar Umbrella Stand", "Accessories", 46, null, 4.4, 53, 24, "umbrella", 35, "", ["sand", "black"], [], "A slim stand with a drip tray so your hallway stays dry.", ["Drip tray", "Holds 6 umbrellas", "Solid steel base"]),
];

export const DEFAULT_COUPONS = [
  { code: "RAIN10", type: "percent", value: 10, minSubtotal: 0, freeShip: false, active: true, note: "10% off everything" },
  { code: "STORM20", type: "percent", value: 20, minSubtotal: 120, freeShip: false, active: true, note: "20% off orders over $120" },
  { code: "FREESHIP", type: "fixed", value: 0, minSubtotal: 0, freeShip: true, active: true, note: "Free standard shipping" },
  { code: "WELCOME5", type: "fixed", value: 5, minSubtotal: 25, freeShip: false, active: true, note: "$5 off orders over $25" },
];
