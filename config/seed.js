const mongoose = require('mongoose');
const dotenv   = require('dotenv');
dotenv.config();

const User    = require('../models/users');
const Product = require('../models/product');
const Coupon  = require('../models/coupon');

const PRODUCTS = [
  {
    name: 'Rose Gold Solitaire Ring', category: 'Rings',
    price: 24999, originalPrice: 32000, emoji: '💍', badge: 'Bestseller',
    isFeatured: true, stock: 15, material: '18K Rose Gold, Diamond',
    goldKarat: '18K', weight: '4.2g Gold, 0.5ct Diamond',
    certification: 'BIS Hallmarked, GIA Certified',
    description: 'A stunning solitaire ring in 18K rose gold, featuring a brilliant-cut diamond centre stone. Timeless and elegant, perfect for engagements or anniversaries.',
    tags: ['ring', 'gold', 'diamond', 'engagement', 'bestseller']
  },
  {
    name: 'Diamond Pendant Necklace', category: 'Necklaces',
    price: 38500, originalPrice: 48000, emoji: '📿', badge: 'New',
    isFeatured: true, stock: 10, material: '22K Gold, Diamond',
    goldKarat: '22K', weight: '6.8g Gold, 0.8ct Diamond',
    certification: 'BIS Hallmarked',
    description: 'Radiant diamond pendant on a delicate 22K gold chain. A statement piece that elevates any outfit effortlessly.',
    tags: ['necklace', 'diamond', 'pendant', 'new']
  },
  {
    name: 'Kundan Drop Earrings', category: 'Earrings',
    price: 8750, originalPrice: 12000, emoji: '✨', badge: 'Sale',
    isFeatured: true, stock: 25, material: '22K Gold, Kundan',
    goldKarat: '22K', weight: '8.5g',
    certification: 'BIS Hallmarked',
    description: 'Traditional kundan with meenakari work. Perfect for festive occasions and bridal wear.',
    tags: ['earrings', 'kundan', 'traditional', 'festive', 'sale']
  },
  {
    name: 'Gold Bangle Set (4 pcs)', category: 'Bangles',
    price: 15200, originalPrice: 18500, emoji: '🔮', badge: 'Bestseller',
    isFeatured: true, stock: 20, material: '22K Gold',
    goldKarat: '22K', weight: '24g total',
    certification: 'BIS Hallmarked',
    description: 'Set of 4 hallmarked 22K gold bangles with intricate carved patterns. A timeless addition to any jewellery collection.',
    tags: ['bangles', 'gold', 'set', 'bestseller']
  },
  {
    name: 'Pearl Choker Necklace', category: 'Necklaces',
    price: 6800, originalPrice: 9500, emoji: '🌸', badge: 'New',
    isFeatured: false, stock: 18, material: 'Freshwater Pearl, Gold',
    goldKarat: '22K', weight: '18g',
    certification: 'BIS Hallmarked',
    description: 'Freshwater pearl choker with a gold-plated clasp. Timeless beauty that complements every look.',
    tags: ['necklace', 'pearl', 'choker', 'new']
  },
  {
    name: 'Emerald Cocktail Ring', category: 'Rings',
    price: 31000, originalPrice: 42000, emoji: '💚', badge: 'Exclusive',
    isFeatured: false, stock: 8, material: '18K White Gold, Emerald',
    goldKarat: '18K', weight: '5.1g Gold, 1.2ct Emerald',
    certification: 'BIS Hallmarked, GIA Certified',
    description: 'Colombian emerald set in intricate 18K white gold with a diamond halo setting. A true statement piece.',
    tags: ['ring', 'emerald', 'exclusive', 'cocktail']
  },
  {
    name: 'Gold Jhumka Earrings', category: 'Earrings',
    price: 5400, originalPrice: 7200, emoji: '🎀', badge: 'Bestseller',
    isFeatured: false, stock: 30, material: '22K Gold, Pearl',
    goldKarat: '22K', weight: '10g',
    certification: 'BIS Hallmarked',
    description: 'Classic gold jhumkas with pearl drops. A Punjabi wardrobe essential for weddings and festivals.',
    tags: ['earrings', 'jhumka', 'gold', 'pearl', 'bestseller']
  },
  {
    name: 'Diamond Tennis Bracelet', category: 'Bangles',
    price: 52000, originalPrice: 68000, emoji: '💎', badge: 'Luxury',
    isFeatured: false, stock: 5, material: '18K White Gold, Diamond',
    goldKarat: '18K', weight: '12g Gold, 2ct Diamond',
    certification: 'BIS Hallmarked, GIA Certified',
    description: '18K white gold bracelet with 2ct total weight round diamonds. Luxury redefined for the modern woman.',
    tags: ['bracelet', 'diamond', 'luxury', 'white-gold']
  },
  {
    name: 'Bridal Necklace Set', category: 'Sets',
    price: 89000, originalPrice: 110000, emoji: '👑', badge: 'Exclusive',
    isFeatured: true, stock: 6, material: '22K Gold, Polki Diamond',
    goldKarat: '22K', weight: '85g total',
    certification: 'BIS Hallmarked',
    description: 'Complete bridal necklace set with matching earrings and maang tikka. Crafted in 22K gold with polki diamonds.',
    tags: ['bridal', 'set', 'necklace', 'exclusive', 'wedding']
  },
  {
    name: 'Sapphire Stud Earrings', category: 'Earrings',
    price: 12500, originalPrice: 16000, emoji: '💠', badge: 'New',
    isFeatured: false, stock: 22, material: '18K Gold, Ceylon Sapphire',
    goldKarat: '18K', weight: '3.8g Gold, 0.9ct Sapphire',
    certification: 'BIS Hallmarked, GIA Certified',
    description: 'Ceylon sapphire studs in 18K gold. The deep blue hue makes these the perfect everyday luxury.',
    tags: ['earrings', 'sapphire', 'studs', 'new']
  },
  {
    name: 'Gold Chain Necklace 22K', category: 'Necklaces',
    price: 22000, originalPrice: 26000, emoji: '⛓️', badge: 'Bestseller',
    isFeatured: false, stock: 12, material: '22K Gold',
    goldKarat: '22K', weight: '10g',
    certification: 'BIS Hallmarked',
    description: 'Classic 22K gold chain necklace. A versatile staple that pairs beautifully with any pendant or worn alone.',
    tags: ['necklace', 'chain', 'gold', 'classic']
  },
  {
    name: 'Antique Temple Necklace', category: 'Necklaces',
    price: 18500, originalPrice: 24000, emoji: '🏺', badge: 'Exclusive',
    isFeatured: false, stock: 9, material: '22K Gold, Ruby',
    goldKarat: '22K', weight: '42g',
    certification: 'BIS Hallmarked',
    description: 'Hand-crafted antique temple jewellery necklace with ruby accents. A tribute to South Indian goldsmithing heritage.',
    tags: ['necklace', 'temple', 'antique', 'ruby', 'exclusive']
  }
];

const COUPONS = [
  {
    code: 'WELCOME10', description: 'Welcome discount for new users',
    type: 'percentage', value: 10, minOrderValue: 1000,
    maxDiscount: 5000, usageLimit: 1,
    expiresAt: new Date('2026-12-31')
  },
  {
    code: 'ZORAWAR20', description: 'Special 20% off promotion',
    type: 'percentage', value: 20, minOrderValue: 5000,
    maxDiscount: 10000, usageLimit: 100,
    expiresAt: new Date('2026-12-31')
  },
  {
    code: 'FLAT500', description: 'Flat ₹500 off on orders above ₹3000',
    type: 'fixed', value: 500, minOrderValue: 3000,
    usageLimit: null,
    expiresAt: new Date('2026-12-31')
  },
  {
    code: 'BRIDE2025', description: 'Bridal collection special discount',
    type: 'percentage', value: 15, minOrderValue: 20000,
    maxDiscount: 15000, usageLimit: 50,
    expiresAt: new Date('2026-12-31')
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Coupon.deleteMany({});
    console.log('🗑  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      firstName:  'Zorawar',
      lastName:   'Admin',
      email:      process.env.ADMIN_EMAIL || 'admin@zorawarjewellery.com',
      password:   process.env.ADMIN_PASSWORD || 'Admin@Zorawar2025',
      role:       'admin',
      isVerified: true,
      phone:      '+91 98765 43210'
    });
    console.log('👤 Admin created:', admin.email);

    // Create sample user
    await User.create({
      firstName:  'Priya',
      lastName:   'Sharma',
      email:      'priya@example.com',
      password:   'user123456',
      phone:      '+91 91234 56789',
      isVerified: true,
      addresses: [{
        name:      'Priya Sharma',
        phone:     '+91 91234 56789',
        line1:     'House No. 42, Model Town',
        city:      'Ludhiana',
        state:     'Punjab',
        pincode:   '141001',
        isDefault: true
      }]
    });
    console.log('👤 Sample user created: priya@example.com');

    // Create products
    const products = await Product.insertMany(PRODUCTS);
    console.log(`💍 ${products.length} products seeded`);

    // Create coupons
    await Coupon.insertMany(COUPONS);
    console.log(`🎫 ${COUPONS.length} coupons seeded`);

    console.log('\n🌸 ══════════════════════════════════════');
    console.log('   Zorawar Database Seeded Successfully!');
    console.log('   Admin:    admin@zorawarjewellery.com');
    console.log('   Password: Admin@Zorawar2025');
    console.log('   Sample:   priya@example.com / user123456');
    console.log('🌸 ══════════════════════════════════════\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();