const CATEGORY_CONFIG = {
  Electronics: {
    brands: ['NovaTech', 'Orbit', 'PixelWare', 'Auralink'],
    nouns: ['Phone', 'Laptop', 'Tablet', 'Headphones', 'Monitor', 'Camera'],
  },
  Fashion: {
    brands: ['UrbanMint', 'Threadline', 'AstraWear', 'MonoClub'],
    nouns: ['Jacket', 'Sneakers', 'T-Shirt', 'Jeans', 'Dress', 'Hoodie'],
  },
  Home: {
    brands: ['Nestory', 'Oaklane', 'Havenly', 'CraftRoot'],
    nouns: ['Lamp', 'Chair', 'Desk', 'Blender', 'Cookware Set', 'Shelf'],
  },
  Beauty: {
    brands: ['LumaSkin', 'Velora', 'PureMist', 'BloomCare'],
    nouns: ['Serum', 'Cleanser', 'Moisturizer', 'Sunscreen', 'Lip Kit', 'Shampoo'],
  },
  Sports: {
    brands: ['PeakRun', 'CoreFlex', 'PulseGear', 'StridePro'],
    nouns: ['Yoga Mat', 'Dumbbell Set', 'Running Shoes', 'Fitness Band', 'Helmet', 'Gloves'],
  },
}

const REVIEW_USERS = ['Aarav', 'Diya', 'Kabir', 'Meera', 'Ishaan', 'Anaya', 'Rohan', 'Priya', 'Neha', 'Arjun']

const REVIEW_COMMENTS = [
  'Great value for money and reliable quality.',
  'Exceeded expectations for this price point.',
  'Packaging and delivery were excellent.',
  'Solid everyday product, would recommend.',
  'Good quality but could be slightly improved.',
  'Looks premium and performs as described.',
  'Works well and customer support was helpful.',
  'Useful feature set and easy to use.',
]

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const randomItem = (arr) => arr[randomInt(0, arr.length - 1)]

const buildAttributes = (category) => {
  const common = {
    color: randomItem(['Black', 'White', 'Blue', 'Green', 'Gray', 'Rose Gold']),
    warranty: `${randomInt(6, 24)} months`,
  }

  if (category === 'Electronics') {
    return {
      ...common,
      connectivity: randomItem(['Bluetooth', 'Wi-Fi', 'USB-C']),
      battery: `${randomInt(2000, 6000)}mAh`,
    }
  }

  if (category === 'Fashion') {
    return {
      ...common,
      size: randomItem(['S', 'M', 'L', 'XL']),
      material: randomItem(['Cotton', 'Denim', 'Polyester', 'Leather']),
    }
  }

  if (category === 'Home') {
    return {
      ...common,
      material: randomItem(['Wood', 'Steel', 'Glass', 'Ceramic']),
      dimensions: `${randomInt(20, 120)}x${randomInt(20, 80)}cm`,
    }
  }

  if (category === 'Beauty') {
    return {
      ...common,
      skinType: randomItem(['Dry', 'Oily', 'Normal', 'Combination']),
      fragrance: randomItem(['Mild', 'Floral', 'Citrus', 'Unscented']),
    }
  }

  return {
    ...common,
    weight: `${randomInt(200, 2000)}g`,
    intensity: randomItem(['Light', 'Medium', 'Heavy']),
  }
}

const buildReviews = () => {
  const reviewCount = randomInt(0, 5)
  const reviews = []

  for (let i = 0; i < reviewCount; i += 1) {
    reviews.push({
      user: randomItem(REVIEW_USERS),
      rating: randomInt(2, 5),
      comment: randomItem(REVIEW_COMMENTS),
      date: new Date(Date.now() - randomInt(1, 120) * 24 * 60 * 60 * 1000),
    })
  }

  return reviews
}

export const generateProducts = (count = 120) => {
  const categories = Object.keys(CATEGORY_CONFIG)
  const products = []

  for (let i = 1; i <= count; i += 1) {
    const category = randomItem(categories)
    const { brands, nouns } = CATEGORY_CONFIG[category]
    const brand = randomItem(brands)
    const noun = randomItem(nouns)
    const variant = randomItem(['Pro', 'Plus', 'Lite', 'Max', 'Prime', 'Elite'])
    const sku = `${category.slice(0, 3).toUpperCase()}-${String(i).padStart(4, '0')}`

    products.push({
      name: `${brand} ${noun} ${variant}`,
      sku,
      category,
      price: randomInt(499, 199999),
      stock: randomInt(0, 150),
      attributes: buildAttributes(category),
      reviews: buildReviews(),
    })
  }

  return products
}