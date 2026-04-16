const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const Category = require('../models/Category');
const Product  = require('../models/Product');
const User     = require('../models/User');

const categories = [
  { name: 'Fruits',     image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&q=80&w=400', sortOrder: 1 },
  { name: 'Vegetables', image: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?auto=format&fit=crop&q=80&w=400', sortOrder: 2 },
  { name: 'Dairy',      image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&q=80&w=400', sortOrder: 3 },
  { name: 'Staples',    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400', sortOrder: 4 },
  { name: 'Beverages',  image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400', sortOrder: 5 },
  { name: 'Snacks',     image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&q=80&w=400', sortOrder: 6 },
];

const productsData = [
  { name: 'Fresh Kashmiri Apples 1kg',         price: 240, originalPrice: 299, rating: 4.8, reviewCount: 234, category: 'Fruits',     image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&q=80&w=400', unit: '1 kg', isTrending: true,  isRecommended: false, isMegaDeal: false, tags: ['apple','fruit','fresh'] },
  { name: 'Organic Robusta Bananas 1kg',        price: 60,  originalPrice: 75,  rating: 4.5, reviewCount: 189, category: 'Fruits',     image: 'https://images.unsplash.com/photo-1571501679680-de32f1e7aad4?auto=format&fit=crop&q=80&w=400', unit: '1 kg', isTrending: false, isRecommended: true,  isMegaDeal: false, tags: ['banana','fruit','organic'] },
  { name: 'Farm Fresh Tomatoes 1kg',            price: 40,  originalPrice: 55,  rating: 4.7, reviewCount: 312, category: 'Vegetables', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=400', unit: '1 kg', isTrending: true,  isRecommended: false, isMegaDeal: false, tags: ['tomato','vegetable','fresh'] },
  { name: 'Amul Taaza Toned Milk 1L',           price: 68,  originalPrice: 68,  rating: 4.9, reviewCount: 876, category: 'Dairy',      image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=400', unit: '1 L',  isTrending: false, isRecommended: true,  isMegaDeal: false, tags: ['milk','dairy','amul'] },
  { name: 'Britannia 100% Whole Wheat Bread',   price: 50,  originalPrice: 55,  rating: 4.6, reviewCount: 445, category: 'Staples',    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400', unit: '400g', isTrending: false, isRecommended: true,  isMegaDeal: true,  tags: ['bread','wheat','britannia'] },
  { name: 'Tropicana Orange Juice 1L',          price: 120, originalPrice: 150, rating: 4.4, reviewCount: 203, category: 'Beverages',  image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&q=80&w=400', unit: '1 L',  isTrending: true,  isRecommended: false, isMegaDeal: false, tags: ['juice','orange','tropicana'] },
  { name: 'Farm Fresh Eggs (6 pcs)',             price: 45,  originalPrice: 54,  rating: 4.8, reviewCount: 567, category: 'Dairy',      image: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&q=80&w=400', unit: '6 pcs',isTrending: false, isRecommended: true,  isMegaDeal: false, tags: ['eggs','dairy','protein'] },
  { name: 'India Gate Basmati Rice 5kg',         price: 850, originalPrice: 999, rating: 4.9, reviewCount: 1024,category: 'Staples',    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400', unit: '5 kg', isTrending: true,  isRecommended: false, isMegaDeal: true,  tags: ['rice','basmati','staple'] },
  { name: 'Spinach (Palak) 500g',                price: 30,  originalPrice: 40,  rating: 4.6, reviewCount: 178, category: 'Vegetables', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=400', unit: '500g', isTrending: false, isRecommended: true,  isMegaDeal: false, tags: ['spinach','green','vegetable'] },
  { name: 'Lays Classic Salted Chips 52g',       price: 20,  originalPrice: 20,  rating: 4.3, reviewCount: 654, category: 'Snacks',     image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&q=80&w=400', unit: '52g',  isTrending: true,  isRecommended: false, isMegaDeal: false, tags: ['chips','snack','lays'] },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Category.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared old data');

    // Insert categories
    const insertedCats = await Category.insertMany(categories);
    console.log(`✅ Seeded ${insertedCats.length} categories`);

    // Insert products
    const insertedProducts = await Product.insertMany(productsData);
    console.log(`✅ Seeded ${insertedProducts.length} products`);

    // Set up smart suggestions (milk -> bread & eggs, bread -> milk & eggs, eggs -> bread & milk)
    const milk  = insertedProducts.find(p => p.name.includes('Milk'));
    const bread = insertedProducts.find(p => p.name.includes('Bread'));
    const eggs  = insertedProducts.find(p => p.name.includes('Eggs'));

    if (milk && bread && eggs) {
      await Product.findByIdAndUpdate(milk._id,  { suggestedWith: [bread._id, eggs._id] });
      await Product.findByIdAndUpdate(bread._id, { suggestedWith: [milk._id,  eggs._id] });
      await Product.findByIdAndUpdate(eggs._id,  { suggestedWith: [bread._id, milk._id] });
      console.log('✅ Smart suggestions linked');
    }

    // Create admin user if not exists
    const adminExists = await User.findOne({ email: 'admin@freshkart.com' });
    if (!adminExists) {
      await User.create({ name: 'Admin', email: 'admin@freshkart.com', password: 'admin123', role: 'admin' });
      console.log('✅ Admin user created: admin@freshkart.com / admin123');
    }

    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seedDB();
