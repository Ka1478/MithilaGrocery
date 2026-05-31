require('dotenv').config();
const mongoose = require('mongoose');
const Product  = require('./models/Product');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const total     = await Product.countDocuments();
  const available = await Product.countDocuments({ isAvailable: true });
  const hidden    = await Product.countDocuments({ isAvailable: false });
  const noField   = await Product.countDocuments({ isAvailable: null });

  console.log('=== Product Status ===');
  console.log('Total products in DB :', total);
  console.log('isAvailable = true   :', available);
  console.log('isAvailable = false  :', hidden);
  console.log('isAvailable not set  :', noField);

  if (total === 0) {
    console.log('\n❌ No products in DB — run: node seed.js');
  } else if (available === 0) {
    console.log('\n❌ Products exist but all hidden — will fix now...');
    const r = await Product.updateMany({}, { isAvailable: true });
    console.log('✅ Fixed:', r.modifiedCount, 'products restored!');
  } else {
    console.log('\n✅ Products look fine —', available, 'visible products');
    console.log('Listing first 5:');
    const sample = await Product.find({ isAvailable: true }).limit(5).select('name isAvailable stock');
    sample.forEach(p => console.log(' -', p.name, '| stock:', p.stock, '| available:', p.isAvailable));
  }

  mongoose.disconnect();
});