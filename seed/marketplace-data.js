/*
 * File: seed/marketplace-data.js
 * Purpose: the catalogue used by npm run seed. Nine pieces across three
 * departments; Nocturne is intentionally left as a draft so the admin
 * status badge and public filtering can be demonstrated.
 */
module.exports = {
  categories: [
    {
      name: 'Women',
      slug: 'women',
      description: 'Bias cuts, fluid silk and evening velvet.',
      image: '/images/products/aurelia-silk-slip-dress.jpg',
      order: 1
    },
    {
      name: 'Men',
      slug: 'men',
      description: 'Relaxed linen, soft tailoring and weather-ready outerwear.',
      image: '/images/products/kingsley-wool-blazer.jpg',
      order: 2
    },
    {
      name: 'Teens',
      slug: 'teens',
      description: 'Playful silhouettes with room to move.',
      image: '/images/products/bloom-tulle-party-dress.jpg',
      order: 3
    }
  ],
  products: [
    {
      name: 'Aurelia Silk Slip Dress',
      slug: 'aurelia-silk-slip-dress',
      description: 'A bias-cut slip in sandwashed mulberry silk, finished with a fine adjustable strap and a hem that moves like water. Cut to skim rather than cling.',
      price: 189,
      quantity: 12,
      category: 'women',
      material: '100% mulberry silk · 19 momme',
      care: 'Dry clean only',
      image: '/images/products/aurelia-silk-slip-dress.jpg',
      published: true,
      featured: true
    },
    {
      name: 'Marlowe Wrap Midi Dress',
      slug: 'marlowe-wrap-midi-dress',
      description: 'A true-wrap midi in crepe de chine with a deep V neckline and a self-tie waist. The kind of dress that works from a morning meeting to a late table.',
      price: 149,
      quantity: 18,
      category: 'women',
      material: 'Silk-blend crepe de chine',
      care: 'Hand wash cold · line dry',
      image: '/images/products/marlowe-wrap-midi-dress.jpg',
      published: true,
      featured: false
    },
    {
      name: 'Nocturne Velvet Gown',
      slug: 'nocturne-velvet-gown',
      description: 'A floor-length column in deep midnight velvet, with a sculpted shoulder and a hidden side zip. Kept as a draft in the studio until the final fitting.',
      price: 259,
      quantity: 3,
      category: 'women',
      material: 'Silk-viscose velvet',
      care: 'Professional dry clean',
      image: '/images/products/nocturne-velvet-gown.jpg',
      published: false,
      featured: false
    },
    {
      name: 'Hawthorne Linen Shirt',
      slug: 'hawthorne-linen-shirt',
      description: 'An easy linen shirt with a soft collar, mother-of-pearl buttons and a gently curved hem. Washed for a lived-in hand from the first wear.',
      price: 89,
      quantity: 24,
      category: 'men',
      material: '100% European linen',
      care: 'Machine wash cold · tumble low',
      image: '/images/products/hawthorne-linen-shirt.jpg',
      published: true,
      featured: false
    },
    {
      name: 'Kingsley Wool Blazer',
      slug: 'kingsley-wool-blazer',
      description: 'A soft-shouldered blazer in Italian wool, with a half-canvas front and a longer line through the body. Tailored enough for the room, relaxed enough for the day after.',
      price: 239,
      quantity: 9,
      category: 'men',
      material: 'Italian virgin wool',
      care: 'Dry clean only',
      image: '/images/products/kingsley-wool-blazer.jpg',
      published: true,
      featured: true
    },
    {
      name: 'Bastion Trench Coat',
      slug: 'bastion-trench-coat',
      description: 'A modern trench in water-resistant cotton gabardine, with a storm flap, belted waist and a deep back vent. Built for the walk home in any weather.',
      price: 279,
      quantity: 7,
      category: 'men',
      material: 'Cotton gabardine · water-resistant',
      care: 'Professional clean',
      image: '/images/products/bastion-trench-coat.jpg',
      published: true,
      featured: false
    },
    {
      name: 'Juniper Denim Pinafore',
      slug: 'juniper-denim-pinafore',
      description: 'A soft denim pinafore with an A-line skirt, adjustable straps and deep patch pockets. Designed to layer over a tee or a knit all year.',
      price: 59,
      quantity: 21,
      category: 'teens',
      material: 'Organic cotton denim',
      care: 'Machine wash cold',
      image: '/images/products/juniper-denim-pinafore.jpg',
      published: true,
      featured: false
    },
    {
      name: 'Pixel Pop Hoodie',
      slug: 'pixel-pop-hoodie',
      description: 'A brushed-back cotton hoodie with a boxy fit, double-layer hood and a small embroidered mark at the cuff. The everyday layer with a little colour.',
      price: 49,
      quantity: 30,
      category: 'teens',
      material: 'Brushed organic cotton',
      care: 'Machine wash cold',
      image: '/images/products/pixel-pop-hoodie.jpg',
      published: true,
      featured: false
    },
    {
      name: 'Bloom Tulle Party Dress',
      slug: 'bloom-tulle-party-dress',
      description: 'A layered tulle dress with a fitted bodice, soft sash and a full, twirl-ready skirt. Made for birthdays, recitals and every excuse to celebrate.',
      price: 79,
      quantity: 14,
      category: 'teens',
      material: 'Recycled nylon tulle · cotton lining',
      care: 'Hand wash cold · line dry',
      image: '/images/products/bloom-tulle-party-dress.jpg',
      published: true,
      featured: true
    }
  ],
  users: [
    {
      name: 'Jack Shu',
      email: 'admin@velour.store',
      password: 'VelourAdmin2026',
      role: 'admin'
    },
    {
      name: 'Amelia Hart',
      email: 'customer@velour.store',
      password: 'VelourGuest2026',
      role: 'customer'
    }
  ]
};
