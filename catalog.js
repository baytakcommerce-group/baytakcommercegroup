const store = {
  "videoUrl": "",
  "videoTitle": "Inside Baytak",
  "videoPoster": "assets/0ba-7.jpg",
  "hero": "assets/59b-0.jpg",
  "categories": [
    {
      "name": "Electronics",
      "image": "assets/0ba-0.jpg"
    },
    {
      "name": "Home & Kitchen",
      "image": "assets/0ba-1.jpg"
    },
    {
      "name": "Fashion",
      "image": "assets/0ba-3.jpg"
    },
    {
      "name": "Beauty & Care",
      "image": "assets/0ba-5.jpg"
    },
    {
      "name": "Sports & Outdoors",
      "image": "assets/0ba-4.jpg"
    },
    {
      "name": "Office & School",
      "image": "assets/0ba-6.jpg"
    },
    {
      "name": "Pet Accessories",
      "image": "assets/0ba-2.jpg"
    },
    {
      "name": "Garden & Patio",
      "image": "assets/853-0.jpg"
    },
    {
      "name": "Toys & Games",
      "image": "assets/853-10.jpg"
    },
    {
      "name": "Car Accessories",
      "image": "assets/0ef-7.jpg"
    },
    {
      "name": "Jewelry & Watches",
      "image": "assets/0ef-9.jpg"
    },
    {
      "name": "Travel & Luggage",
      "image": "assets/998-0.jpg"
    },
    {
      "name": "Home Decor",
      "image": "assets/998-8.jpg"
    },
    {
      "name": "Arts & Crafts",
      "image": "assets/e1e-0.jpg"
    }
  ]
};
const products = [
  {
    "id": "B100",
    "name": "Cobalt Over-Ear Headphones",
    "category": "Electronics",
    "price": 49,
    "image": "assets/750-0.jpg",
    "description": "Soft ear cushions and a bold blue finish for your desk or daily commute.",
    "sample": true,
    "images": [
      "gallery/ff2-0.jpg",
      "gallery/ff2-1.jpg",
      "gallery/ff2-2.jpg",
      "gallery/ff2-3.jpg"
    ]
  },
  {
    "id": "B101",
    "name": "Sunset Knit Sneakers",
    "category": "Fashion",
    "price": 39,
    "image": "assets/750-1.jpg",
    "description": "Orange knit uppers with a contrasting white sole. Include your usual shoe size in the request.",
    "sample": true,
    "images": [
      "gallery/c26-0.jpg",
      "gallery/c26-1.jpg",
      "gallery/c26-2.jpg",
      "gallery/c26-3.jpg"
    ]
  },
  {
    "id": "B102",
    "name": "Forest Canvas Backpack",
    "category": "Sports & Outdoors",
    "price": 34,
    "image": "assets/750-2.jpg",
    "description": "A roomy day bag with a flap top and front pockets for your smaller essentials.",
    "sample": true,
    "images": [
      "gallery/492-0.jpg",
      "gallery/492-1.jpg",
      "gallery/492-2.jpg",
      "gallery/492-3.jpg"
    ]
  },
  {
    "id": "B103",
    "name": "Loop Steel Bottle",
    "category": "Home & Kitchen",
    "price": 18,
    "image": "assets/750-3.jpg",
    "description": "A neutral finish and carry handle for the trip from desk to gym.",
    "sample": true,
    "images": [
      "gallery/angles/B103-2.jpg",
      "gallery/angles/B103-3.jpg",
      "gallery/angles/B103-4.jpg",
      "gallery/angles/B103-5.jpg"
    ]
  },
  {
    "id": "B104",
    "name": "Classic Black Sunglasses",
    "category": "Fashion",
    "price": 15,
    "image": "assets/750-4.jpg",
    "description": "A deep black frame with dark lenses and a gently angled silhouette.",
    "sample": true,
    "images": [
      "gallery/angles/B104-2.jpg",
      "gallery/angles/B104-3.jpg",
      "gallery/angles/B104-4.jpg",
      "gallery/angles/B104-5.jpg"
    ]
  },
  {
    "id": "B105",
    "name": "Sage Ceramic Mug",
    "category": "Home & Kitchen",
    "price": 12,
    "image": "assets/750-5.jpg",
    "description": "A rounded handle and soft green glaze for your morning coffee.",
    "sample": true,
    "images": [
      "gallery/angles/B105-2.jpg",
      "gallery/angles/B105-3.jpg",
      "gallery/angles/B105-4.jpg",
      "gallery/angles/B105-5.jpg"
    ]
  },
  {
    "id": "B106",
    "name": "Blush Pump Dispenser",
    "category": "Beauty & Care",
    "price": 8,
    "image": "assets/750-6.jpg",
    "description": "A refillable pump bottle for lotion or hand soap. Supplied empty.",
    "sample": true,
    "images": [
      "gallery/angles/B106-2.jpg",
      "gallery/angles/B106-3.jpg",
      "gallery/angles/B106-4.jpg",
      "gallery/angles/B106-5.jpg"
    ]
  },
  {
    "id": "B108",
    "name": "Midnight Smartwatch",
    "category": "Electronics",
    "price": 45,
    "image": "assets/750-8.jpg",
    "description": "A dark rectangular display with a matching strap. Ask about phone compatibility before ordering.",
    "sample": true,
    "images": [
      "gallery/angles/B108-2.jpg",
      "gallery/angles/B108-3.jpg",
      "gallery/angles/B108-4.jpg",
      "gallery/angles/B108-5.jpg"
    ]
  },
  {
    "id": "B109",
    "name": "Natural Canvas Tote",
    "category": "Fashion",
    "price": 14,
    "image": "assets/750-9.jpg",
    "description": "A simple shoulder tote for errands, books and market days.",
    "sample": true,
    "images": [
      "gallery/angles/B109-2.jpg",
      "gallery/angles/B109-3.jpg",
      "gallery/angles/B109-4.jpg",
      "gallery/angles/B109-5.jpg"
    ]
  },
  {
    "id": "B110",
    "name": "Lilac Yoga Mat",
    "category": "Sports & Outdoors",
    "price": 23,
    "image": "assets/750-10.jpg",
    "description": "A textured, roll-up surface for stretching and floor exercises.",
    "sample": true,
    "images": [
      "gallery/angles/B110-2.jpg",
      "gallery/angles/B110-3.jpg",
      "gallery/angles/B110-4.jpg",
      "gallery/angles/B110-5.jpg"
    ]
  },
  {
    "id": "B111",
    "name": "Buttercup Table Lamp",
    "category": "Home & Kitchen",
    "price": 32,
    "image": "assets/750-11.jpg",
    "description": "A rounded yellow shade for a warm pool of light. Confirm plug type for your destination.",
    "sample": true,
    "images": [
      "gallery/5dc-0.jpg",
      "gallery/5dc-1.jpg",
      "gallery/5dc-2.jpg",
      "gallery/5dc-3.jpg"
    ]
  },
  {
    "id": "B112",
    "name": "Cloud Wireless Earbuds",
    "category": "Electronics",
    "price": 29,
    "image": "assets/750-12.jpg",
    "description": "Compact earbuds with a matching white charging case.",
    "sample": true,
    "images": [
      "gallery/angles/B112-2.jpg",
      "gallery/angles/B112-3.jpg",
      "gallery/angles/B112-4.jpg",
      "gallery/angles/B112-5.jpg"
    ]
  },
  {
    "id": "B115",
    "name": "Mini Bluetooth Speaker",
    "category": "Electronics",
    "price": 24,
    "image": "assets/750-15.jpg",
    "description": "A compact blue speaker with a woven finish and carry loop.",
    "sample": true,
    "images": [
      "gallery/angles/B115-2.jpg",
      "gallery/angles/B115-3.jpg",
      "gallery/angles/B115-4.jpg",
      "gallery/angles/B115-5.jpg"
    ]
  },
  {
    "id": "4464",
    "name": "Zip Pencil Case",
    "category": "Office & School",
    "price": 1.99,
    "image": "assets/product-case.avif",
    "description": "A roomy pencil case with a smooth zipper and a simple everyday shape. Colours are supplied at random.",
    "specs": {
      "Material": "Oxford fabric",
      "Dimensions": "Approx. 20 × 8 × 5 cm",
      "Colour": "Random colour",
      "Use": "Stationery storage"
    },
    "images": [
      "gallery/angles/4464-2.jpg",
      "gallery/angles/4464-3.jpg",
      "gallery/angles/4464-4.jpg",
      "gallery/angles/4464-5.jpg"
    ]
  },
  {
    "id": "4459",
    "name": "A5 Spiral Notebook",
    "category": "Office & School",
    "price": 2.99,
    "image": "assets/product-notebooks.avif",
    "description": "A simple A5 ruled notebook for classes, lists and everyday notes. Colour supplied at random.",
    "specs": {
      "Format": "A5",
      "Binding": "Spiral bound",
      "Pages": "Ruled pages",
      "Colour": "Random colour"
    },
    "images": [
      "gallery/angles/4459-2.jpg",
      "gallery/angles/4459-3.jpg",
      "gallery/angles/4459-4.jpg",
      "gallery/angles/4459-5.jpg"
    ]
  },
  {
    "id": "4454",
    "name": "HB Pencils · 10 Pack",
    "category": "Office & School",
    "price": 1.99,
    "image": "assets/product-pencils.avif",
    "description": "A ten-piece set of HB graphite pencils, each finished with a handy eraser.",
    "specs": {
      "Pack size": "10 pencils",
      "Grade": "HB",
      "Material": "Wood",
      "Use": "Writing and drawing"
    },
    "images": [
      "gallery/angles/4454-2.jpg",
      "gallery/angles/4454-3.jpg",
      "gallery/angles/4454-4.jpg",
      "gallery/angles/4454-5.jpg"
    ]
  },
  {
    "id": "4450",
    "name": "Blue Lanyards · 5 Pack",
    "category": "Office & School",
    "price": 1.69,
    "image": "assets/product-lanyards.avif",
    "description": "Blue nylon lanyards with swivel hooks for ID cards, badges or keys.",
    "specs": {
      "Pack size": "5 pieces",
      "Material": "Nylon",
      "Colour": "Blue",
      "Fastener": "Swivel hook"
    },
    "images": [
      "gallery/angles/4450-2.jpg",
      "gallery/angles/4450-3.jpg",
      "gallery/angles/4450-4.jpg",
      "gallery/angles/4450-5.jpg"
    ]
  },
  {
    "id": "4444",
    "name": "Clear ID Holders · 5 Pack",
    "category": "Office & School",
    "price": 1.49,
    "image": "assets/product-id-holders.avif",
    "description": "Clear PVC holders keep ID cards and badges protected and easy to display.",
    "specs": {
      "Pack size": "5 pieces",
      "Material": "PVC",
      "Colour": "Transparent",
      "Use": "ID cards and badges"
    },
    "images": [
      "gallery/angles/4444-2.jpg",
      "gallery/angles/4444-3.jpg",
      "gallery/angles/4444-4.jpg",
      "gallery/angles/4444-5.jpg"
    ]
  },
  {
    "id": "4439",
    "name": "Parcel Openers · 2 Pack",
    "category": "Home & Kitchen",
    "price": 0.99,
    "image": "assets/7c1-0.jpg",
    "description": "A pair of compact plastic package openers for everyday parcels.",
    "specs": {
      "Pack size": "2 pieces",
      "Material": "Plastic",
      "Colour": "Random colours"
    },
    "images": [
      "gallery/angles/4439-2.jpg",
      "gallery/angles/4439-3.jpg",
      "gallery/angles/4439-4.jpg",
      "gallery/angles/4439-5.jpg"
    ]
  },
  {
    "id": "4433",
    "name": "Brown Zip Wallet",
    "category": "Fashion",
    "price": 3.39,
    "image": "assets/750-14.jpg",
    "description": "A compact PU leather wallet with a tree pattern, zipper pocket and card storage.",
    "specs": {
      "Material": "PU leather",
      "Colour": "Brown",
      "Closure": "Zip",
      "Features": "Card slots and coin pocket"
    },
    "images": [
      "gallery/angles/4433-2.jpg",
      "gallery/angles/4433-3.jpg",
      "gallery/angles/4433-4.jpg",
      "gallery/angles/4433-5.jpg"
    ]
  },
  {
    "id": "4428",
    "name": "Detangling Brush",
    "category": "Beauty & Care",
    "price": 2.29,
    "image": "assets/750-13.jpg",
    "description": "An eight-claw detangling brush for wet or dry hair, designed for everyday grooming.",
    "specs": {
      "Design": "8-claw detangling comb",
      "Material": "ABS handle and plastic bristles",
      "Use": "Wet or dry hair",
      "Functions": "Detangling, brushing and scalp massage"
    },
    "images": [
      "gallery/angles/4428-2.jpg",
      "gallery/angles/4428-3.jpg",
      "gallery/angles/4428-4.jpg",
      "gallery/angles/4428-5.jpg"
    ]
  },
  {
    "id": "4368",
    "name": "Long Handle Bottle Brush",
    "category": "Home & Kitchen",
    "price": 2.49,
    "image": "assets/7c1-1.jpg",
    "description": "A long-handle brush for cleaning bottles, cups and narrow containers.",
    "specs": {
      "Handle": "Long handle",
      "Use": "Cups and bottles",
      "Design": "Rotating brush head"
    },
    "images": [
      "gallery/angles/4368-2.jpg",
      "gallery/angles/4368-3.jpg",
      "gallery/angles/4368-4.jpg",
      "gallery/angles/4368-5.jpg"
    ]
  },
  {
    "id": "4363",
    "name": "Heatless Rollers · 10 Pack",
    "category": "Beauty & Care",
    "price": 1.99,
    "image": "assets/7c1-2.jpg",
    "description": "Soft foam rollers for heatless curls and at-home styling.",
    "specs": {
      "Pack size": "10 pieces",
      "Material": "Soft foam",
      "Use": "Heatless styling"
    },
    "images": [
      "gallery/angles/4363-2.jpg",
      "gallery/angles/4363-3.jpg",
      "gallery/angles/4363-4.jpg",
      "gallery/angles/4363-5.jpg"
    ]
  },
  {
    "id": "4358",
    "name": "Brow Stencils · Set of 8",
    "category": "Beauty & Care",
    "price": 1.99,
    "image": "assets/7c1-3.jpg",
    "description": "Eight guide shapes to help with eyebrow makeup application.",
    "specs": {
      "Pack size": "8 templates",
      "Use": "Eyebrow shaping and makeup"
    },
    "images": [
      "gallery/angles/4358-2.jpg",
      "gallery/angles/4358-3.jpg",
      "gallery/angles/4358-4.jpg",
      "gallery/angles/4358-5.jpg"
    ]
  },
  {
    "id": "4353",
    "name": "Flexible Shoe Horn",
    "category": "Sports & Outdoors",
    "price": 2.07,
    "image": "assets/7c1-4.jpg",
    "description": "A flexible extra-long shoe horn that helps guide shoes on comfortably.",
    "specs": {
      "Material": "Flexible plastic",
      "Length": "Extra long",
      "Use": "Shoe dressing aid"
    },
    "images": [
      "gallery/angles/4353-2.jpg",
      "gallery/angles/4353-3.jpg",
      "gallery/angles/4353-4.jpg",
      "gallery/angles/4353-5.jpg"
    ]
  },
  {
    "id": "4348",
    "name": "Kitchen Bag Rack",
    "category": "Home & Kitchen",
    "price": 1.75,
    "image": "assets/7c1-5.jpg",
    "description": "A simple rack for keeping a rubbish bag open while preparing food or tidying up.",
    "specs": {
      "Material": "Plastic",
      "Use": "Kitchen and pantry storage"
    },
    "images": [
      "gallery/angles/4348-2.jpg",
      "gallery/angles/4348-3.jpg",
      "gallery/angles/4348-4.jpg",
      "gallery/angles/4348-5.jpg"
    ]
  },
  {
    "id": "4343",
    "name": "Travel Toothbrush Set",
    "category": "Beauty & Care",
    "price": 1.99,
    "image": "assets/7c1-6.jpg",
    "description": "A compact toothbrush set with storage for travel and everyday routines.",
    "specs": {
      "Includes": "Toothbrush, storage box and rinse cup",
      "Use": "Travel and daily oral care"
    },
    "images": [
      "gallery/angles/4343-2.jpg",
      "gallery/angles/4343-3.jpg",
      "gallery/angles/4343-4.jpg",
      "gallery/angles/4343-5.jpg"
    ]
  },
  {
    "id": "4338",
    "name": "Spa Headband",
    "category": "Beauty & Care",
    "price": 1.39,
    "image": "assets/7c1-7.jpg",
    "description": "A soft headband to keep hair away from the face during cleansing and makeup.",
    "specs": {
      "Material": "Soft fabric",
      "Colour": "Random colours",
      "Use": "Cleansing and makeup"
    },
    "images": [
      "gallery/angles/4338-2.jpg",
      "gallery/angles/4338-3.jpg",
      "gallery/angles/4338-4.jpg",
      "gallery/angles/4338-5.jpg"
    ]
  },
  {
    "id": "4333",
    "name": "Cotton Pads · 50 Pack",
    "category": "Beauty & Care",
    "price": 1.1,
    "image": "assets/7c1-8.jpg",
    "description": "Round cleansing pads for removing makeup and daily facial care.",
    "specs": {
      "Pack size": "50 pieces",
      "Shape": "Round",
      "Use": "Face and eye makeup removal"
    },
    "images": [
      "gallery/angles/4333-2.jpg",
      "gallery/angles/4333-3.jpg",
      "gallery/angles/4333-4.jpg",
      "gallery/angles/4333-5.jpg"
    ]
  },
  {
    "id": "4328",
    "name": "Ground Meat Masher",
    "category": "Home & Kitchen",
    "price": 1.99,
    "image": "assets/7c1-9.jpg",
    "description": "A heat-resistant kitchen tool for breaking up and mashing ground meat.",
    "specs": {
      "Material": "Heat-resistant plastic",
      "Use": "Chopping and mashing"
    },
    "images": [
      "gallery/angles/4328-2.jpg",
      "gallery/angles/4328-3.jpg",
      "gallery/angles/4328-4.jpg",
      "gallery/angles/4328-5.jpg"
    ]
  },
  {
    "id": "4323",
    "name": "Fleece Dining Bib",
    "category": "Home & Kitchen",
    "price": 2.89,
    "image": "assets/7c1-10.jpg",
    "description": "A soft washable dining bib for mealtimes and everyday care.",
    "specs": {
      "Material": "Fleece",
      "Care": "Machine washable",
      "Colour": "Random colours"
    },
    "images": [
      "gallery/angles/4323-2.jpg",
      "gallery/angles/4323-3.jpg",
      "gallery/angles/4323-4.jpg",
      "gallery/angles/4323-5.jpg"
    ]
  },
  {
    "id": "4318",
    "name": "Shower Door Hook",
    "category": "Home & Kitchen",
    "price": 1.99,
    "image": "assets/7c1-11.jpg",
    "description": "A simple over-door hook for hanging towels, clothes and bathroom essentials.",
    "specs": {
      "Use": "Bathroom storage",
      "Fit": "Shower door"
    },
    "images": [
      "gallery/angles/4318-2.jpg",
      "gallery/angles/4318-3.jpg",
      "gallery/angles/4318-4.jpg",
      "gallery/angles/4318-5.jpg"
    ]
  },
  {
    "id": "4313",
    "name": "Carrot Rope Dog Toy",
    "category": "Pet Accessories",
    "price": 2.15,
    "image": "assets/750-7.jpg",
    "description": "A carrot-shaped pet toy with a tassel for interactive play.",
    "specs": {
      "Shape": "Carrot",
      "Feature": "Tassel",
      "Use": "Interactive pet play"
    },
    "images": [
      "gallery/angles/4313-2.jpg",
      "gallery/angles/4313-3.jpg",
      "gallery/angles/4313-4.jpg",
      "gallery/angles/4313-5.jpg"
    ]
  },
  {
    "id": "BT201",
    "name": "Terracotta Tone Watering Can",
    "category": "Garden & Patio",
    "price": 16,
    "description": "A long spout reaches between leaves on crowded plant shelves.",
    "image": "assets/853-0.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT201-2.jpg",
      "gallery/angles/BT201-3.jpg",
      "gallery/angles/BT201-4.jpg",
      "gallery/angles/BT201-5.jpg"
    ]
  },
  {
    "id": "BT202",
    "name": "Mint Gardening Gloves",
    "category": "Garden & Patio",
    "price": 8,
    "description": "A pair of soft green gloves with ribbed cuffs for potting and planting.",
    "image": "assets/853-1.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT202-2.jpg",
      "gallery/angles/BT202-3.jpg",
      "gallery/angles/BT202-4.jpg",
      "gallery/angles/BT202-5.jpg"
    ]
  },
  {
    "id": "BT203",
    "name": "Potted Succulent",
    "category": "Garden & Patio",
    "price": 12,
    "description": "A compact rosette in a speckled sage planter. Confirm plant type before ordering.",
    "image": "assets/853-2.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT203-2.jpg",
      "gallery/angles/BT203-3.jpg",
      "gallery/angles/BT203-4.jpg",
      "gallery/angles/BT203-5.jpg"
    ]
  },
  {
    "id": "BT204",
    "name": "Garden Hand Trowel",
    "category": "Garden & Patio",
    "price": 9,
    "description": "A narrow scoop with a wood handle for transplanting seedlings.",
    "image": "assets/853-3.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT204-2.jpg",
      "gallery/angles/BT204-3.jpg",
      "gallery/angles/BT204-4.jpg",
      "gallery/angles/BT204-5.jpg"
    ]
  },
  {
    "id": "BT205",
    "name": "Sunshine Birdhouse",
    "category": "Garden & Patio",
    "price": 19,
    "description": "A bright yellow hanging house with a round entrance and natural wood roof.",
    "image": "assets/853-4.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT205-2.jpg",
      "gallery/angles/BT205-3.jpg",
      "gallery/angles/BT205-4.jpg",
      "gallery/angles/BT205-5.jpg"
    ]
  },
  {
    "id": "BT206",
    "name": "Copper Finish Lantern",
    "category": "Garden & Patio",
    "price": 28,
    "description": "A warm accent for a covered patio. Confirm power source and outdoor rating.",
    "image": "assets/853-5.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT206-2.jpg",
      "gallery/angles/BT206-3.jpg",
      "gallery/angles/BT206-4.jpg",
      "gallery/angles/BT206-5.jpg"
    ]
  },
  {
    "id": "BT207",
    "name": "Terracotta Planters · Set of 3",
    "category": "Garden & Patio",
    "price": 18,
    "description": "Three graduated sizes for herbs and houseplants.",
    "image": "assets/853-6.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT207-2.jpg",
      "gallery/angles/BT207-3.jpg",
      "gallery/angles/BT207-4.jpg",
      "gallery/angles/BT207-5.jpg"
    ]
  },
  {
    "id": "BT208",
    "name": "Garden Hose",
    "category": "Garden & Patio",
    "price": 25,
    "description": "A green garden hose with brass-tone ends. Confirm length and connector size.",
    "image": "assets/853-7.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT208-2.jpg",
      "gallery/angles/BT208-3.jpg",
      "gallery/angles/BT208-4.jpg",
      "gallery/angles/BT208-5.jpg"
    ]
  },
  {
    "id": "BT209",
    "name": "Mini Dump Truck",
    "category": "Toys & Games",
    "price": 14,
    "description": "A bright yellow toy truck with chunky black wheels.",
    "image": "assets/853-8.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT209-2.jpg",
      "gallery/angles/BT209-3.jpg",
      "gallery/angles/BT209-4.jpg",
      "gallery/angles/BT209-5.jpg"
    ]
  },
  {
    "id": "BT210",
    "name": "Rainbow Stacking Rings",
    "category": "Toys & Games",
    "price": 16,
    "description": "Colored rings stack around a central wooden peg.",
    "image": "assets/853-9.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT210-2.jpg",
      "gallery/angles/BT210-3.jpg",
      "gallery/angles/BT210-4.jpg",
      "gallery/angles/BT210-5.jpg"
    ]
  },
  {
    "id": "BT211",
    "name": "Classic Teddy Bear",
    "category": "Toys & Games",
    "price": 19,
    "description": "A seated brown plush bear with a soft muzzle and contrasting paws.",
    "image": "assets/853-10.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT211-2.jpg",
      "gallery/angles/BT211-3.jpg",
      "gallery/angles/BT211-4.jpg",
      "gallery/angles/BT211-5.jpg"
    ]
  },
  {
    "id": "BT212",
    "name": "Wooden Color Train",
    "category": "Toys & Games",
    "price": 21,
    "description": "A colorful engine and two small carriages for imaginative play.",
    "image": "assets/853-11.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT212-2.jpg",
      "gallery/angles/BT212-3.jpg",
      "gallery/angles/BT212-4.jpg",
      "gallery/angles/BT212-5.jpg"
    ]
  },
  {
    "id": "BT213",
    "name": "Classic Soccer Ball",
    "category": "Toys & Games",
    "price": 15,
    "description": "A black and white panel design for the park or yard. Ask about ball size.",
    "image": "assets/853-12.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT213-2.jpg",
      "gallery/angles/BT213-3.jpg",
      "gallery/angles/BT213-4.jpg",
      "gallery/angles/BT213-5.jpg"
    ]
  },
  {
    "id": "BT214",
    "name": "Color Block Set",
    "category": "Toys & Games",
    "price": 18,
    "description": "Mix arches, cubes and triangles to build little towns.",
    "image": "assets/853-13.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT214-2.jpg",
      "gallery/angles/BT214-3.jpg",
      "gallery/angles/BT214-4.jpg",
      "gallery/angles/BT214-5.jpg"
    ]
  },
  {
    "id": "BT215",
    "name": "Blush Bunny",
    "category": "Toys & Games",
    "price": 17,
    "description": "A pink plush rabbit with long floppy ears.",
    "image": "assets/853-14.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT215-2.jpg",
      "gallery/angles/BT215-3.jpg",
      "gallery/angles/BT215-4.jpg",
      "gallery/angles/BT215-5.jpg"
    ]
  },
  {
    "id": "BT216",
    "name": "Red Racing Car",
    "category": "Toys & Games",
    "price": 11,
    "description": "A miniature open-wheel racer with a white center stripe.",
    "image": "assets/853-15.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT216-2.jpg",
      "gallery/angles/BT216-3.jpg",
      "gallery/angles/BT216-4.jpg",
      "gallery/angles/BT216-5.jpg"
    ]
  },
  {
    "id": "BT217",
    "name": "Microfiber Car Towels",
    "category": "Car Accessories",
    "price": 9,
    "description": "Folded blue cloths for wiping glass and interior surfaces.",
    "image": "assets/0ef-0.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT217-2.jpg",
      "gallery/angles/BT217-3.jpg",
      "gallery/angles/BT217-4.jpg",
      "gallery/angles/BT217-5.jpg"
    ]
  },
  {
    "id": "BT218",
    "name": "Dashboard Phone Mount",
    "category": "Car Accessories",
    "price": 16,
    "description": "An adjustable phone cradle with a suction base. Check your phone width.",
    "image": "assets/0ef-1.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT218-2.jpg",
      "gallery/angles/BT218-3.jpg",
      "gallery/angles/BT218-4.jpg",
      "gallery/angles/BT218-5.jpg"
    ]
  },
  {
    "id": "BT219",
    "name": "Car Neck Cushion",
    "category": "Car Accessories",
    "price": 15,
    "description": "A contoured black cushion with a perforated center panel.",
    "image": "assets/0ef-2.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT219-2.jpg",
      "gallery/angles/BT219-3.jpg",
      "gallery/angles/BT219-4.jpg",
      "gallery/angles/BT219-5.jpg"
    ]
  },
  {
    "id": "BT220",
    "name": "Folding Trunk Organizer",
    "category": "Car Accessories",
    "price": 29,
    "description": "Divided compartments keep shopping bags and travel gear together.",
    "image": "assets/0ef-3.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT220-2.jpg",
      "gallery/angles/BT220-3.jpg",
      "gallery/angles/BT220-4.jpg",
      "gallery/angles/BT220-5.jpg"
    ]
  },
  {
    "id": "BT221",
    "name": "Steering Wheel Cover",
    "category": "Car Accessories",
    "price": 18,
    "description": "Black textured trim with stitched edges. Confirm wheel diameter.",
    "image": "assets/0ef-4.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT221-2.jpg",
      "gallery/angles/BT221-3.jpg",
      "gallery/angles/BT221-4.jpg",
      "gallery/angles/BT221-5.jpg"
    ]
  },
  {
    "id": "BT222",
    "name": "Blue Car Wash Mitt",
    "category": "Car Accessories",
    "price": 8,
    "description": "A chenille-style mitt with a gathered wrist cuff.",
    "image": "assets/0ef-5.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT222-2.jpg",
      "gallery/angles/BT222-3.jpg",
      "gallery/angles/BT222-4.jpg",
      "gallery/angles/BT222-5.jpg"
    ]
  },
  {
    "id": "BT223",
    "name": "Dual USB Car Charger",
    "category": "Car Accessories",
    "price": 12,
    "description": "Two USB ports in a compact socket adapter. Confirm output before ordering.",
    "image": "assets/0ef-6.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT223-2.jpg",
      "gallery/angles/BT223-3.jpg",
      "gallery/angles/BT223-4.jpg",
      "gallery/angles/BT223-5.jpg"
    ]
  },
  {
    "id": "BT224",
    "name": "Handheld Car Vacuum",
    "category": "Car Accessories",
    "price": 39,
    "description": "A compact cleaner with a narrow nozzle for seat gaps and footwells.",
    "image": "assets/0ef-7.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT224-2.jpg",
      "gallery/angles/BT224-3.jpg",
      "gallery/angles/BT224-4.jpg",
      "gallery/angles/BT224-5.jpg"
    ]
  },
  {
    "id": "BT225",
    "name": "Gold Tone Hoops",
    "category": "Jewelry & Watches",
    "price": 14,
    "description": "Rounded hoop earrings with a polished finish.",
    "image": "assets/0ef-8.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT225-2.jpg",
      "gallery/angles/BT225-3.jpg",
      "gallery/angles/BT225-4.jpg",
      "gallery/angles/BT225-5.jpg"
    ]
  },
  {
    "id": "BT226",
    "name": "Heart Pendant Necklace",
    "category": "Jewelry & Watches",
    "price": 19,
    "description": "A small heart on a fine gold-tone chain.",
    "image": "assets/0ef-9.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT226-2.jpg",
      "gallery/angles/BT226-3.jpg",
      "gallery/angles/BT226-4.jpg",
      "gallery/angles/BT226-5.jpg"
    ]
  },
  {
    "id": "BT227",
    "name": "Silver Tone Chain Bracelet",
    "category": "Jewelry & Watches",
    "price": 17,
    "description": "A classic linked bracelet with a clasp closure.",
    "image": "assets/0ef-10.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT227-2.jpg",
      "gallery/angles/BT227-3.jpg",
      "gallery/angles/BT227-4.jpg",
      "gallery/angles/BT227-5.jpg"
    ]
  },
  {
    "id": "BT228",
    "name": "Pearl Look Studs",
    "category": "Jewelry & Watches",
    "price": 9,
    "description": "A pair of round ivory studs with a soft sheen.",
    "image": "assets/0ef-11.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT228-2.jpg",
      "gallery/angles/BT228-3.jpg",
      "gallery/angles/BT228-4.jpg",
      "gallery/angles/BT228-5.jpg"
    ]
  },
  {
    "id": "BT229",
    "name": "Hammered Band Ring",
    "category": "Jewelry & Watches",
    "price": 12,
    "description": "A textured gold-tone band. Include your ring size in the request.",
    "image": "assets/0ef-12.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT229-2.jpg",
      "gallery/angles/BT229-3.jpg",
      "gallery/angles/BT229-4.jpg",
      "gallery/angles/BT229-5.jpg"
    ]
  },
  {
    "id": "BT230",
    "name": "Travel Jewelry Box",
    "category": "Jewelry & Watches",
    "price": 16,
    "description": "A blush zip case with lined slots and necklace hooks.",
    "image": "assets/0ef-13.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT230-2.jpg",
      "gallery/angles/BT230-3.jpg",
      "gallery/angles/BT230-4.jpg",
      "gallery/angles/BT230-5.jpg"
    ]
  },
  {
    "id": "BT231",
    "name": "Rose Tone Mesh Watch",
    "category": "Jewelry & Watches",
    "price": 34,
    "description": "An analog face paired with a fine mesh strap.",
    "image": "assets/0ef-14.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT231-2.jpg",
      "gallery/angles/BT231-3.jpg",
      "gallery/angles/BT231-4.jpg",
      "gallery/angles/BT231-5.jpg"
    ]
  },
  {
    "id": "BT232",
    "name": "Butterfly Brooch",
    "category": "Jewelry & Watches",
    "price": 13,
    "description": "Blue enamel-style wings edged in a gold-tone finish.",
    "image": "assets/0ef-15.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT232-2.jpg",
      "gallery/angles/BT232-3.jpg",
      "gallery/angles/BT232-4.jpg",
      "gallery/angles/BT232-5.jpg"
    ]
  },
  {
    "id": "BT233",
    "name": "Sunset Rolling Suitcase",
    "category": "Travel & Luggage",
    "price": 79,
    "description": "An orange hard shell with a telescoping handle. Verify dimensions with your carrier.",
    "image": "assets/998-0.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT233-2.jpg",
      "gallery/angles/BT233-3.jpg",
      "gallery/angles/BT233-4.jpg",
      "gallery/angles/BT233-5.jpg"
    ]
  },
  {
    "id": "BT234",
    "name": "Navy Travel Pillow",
    "category": "Travel & Luggage",
    "price": 17,
    "description": "A U-shaped neck cushion for long journeys.",
    "image": "assets/998-1.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT234-2.jpg",
      "gallery/angles/BT234-3.jpg",
      "gallery/angles/BT234-4.jpg",
      "gallery/angles/BT234-5.jpg"
    ]
  },
  {
    "id": "BT235",
    "name": "Burgundy Passport Cover",
    "category": "Travel & Luggage",
    "price": 12,
    "description": "A slim travel document sleeve with stitched edging.",
    "image": "assets/998-2.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT235-2.jpg",
      "gallery/angles/BT235-3.jpg",
      "gallery/angles/BT235-4.jpg",
      "gallery/angles/BT235-5.jpg"
    ]
  },
  {
    "id": "BT236",
    "name": "Mint Packing Cubes",
    "category": "Travel & Luggage",
    "price": 22,
    "description": "A nested set of zip organizers to separate clothing and accessories.",
    "image": "assets/998-3.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT236-2.jpg",
      "gallery/angles/BT236-3.jpg",
      "gallery/angles/BT236-4.jpg",
      "gallery/angles/BT236-5.jpg"
    ]
  },
  {
    "id": "BT237",
    "name": "Black Toiletry Case",
    "category": "Travel & Luggage",
    "price": 15,
    "description": "A structured zip bag for grooming items and travel bottles.",
    "image": "assets/998-4.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT237-2.jpg",
      "gallery/angles/BT237-3.jpg",
      "gallery/angles/BT237-4.jpg",
      "gallery/angles/BT237-5.jpg"
    ]
  },
  {
    "id": "BT238",
    "name": "Lavender Sleep Mask",
    "category": "Travel & Luggage",
    "price": 9,
    "description": "A smooth eye mask with a gathered strap.",
    "image": "assets/998-5.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT238-2.jpg",
      "gallery/angles/BT238-3.jpg",
      "gallery/angles/BT238-4.jpg",
      "gallery/angles/BT238-5.jpg"
    ]
  },
  {
    "id": "BT239",
    "name": "Tan Luggage Tag",
    "category": "Travel & Luggage",
    "price": 7,
    "description": "A stitched tag with a buckle strap for a bag handle.",
    "image": "assets/998-6.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT239-2.jpg",
      "gallery/angles/BT239-3.jpg",
      "gallery/angles/BT239-4.jpg",
      "gallery/angles/BT239-5.jpg"
    ]
  },
  {
    "id": "BT240",
    "name": "Aqua Compact Umbrella",
    "category": "Travel & Luggage",
    "price": 14,
    "description": "A folding umbrella with a matching cover and wrist loop.",
    "image": "assets/998-7.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT240-2.jpg",
      "gallery/angles/BT240-3.jpg",
      "gallery/angles/BT240-4.jpg",
      "gallery/angles/BT240-5.jpg"
    ]
  },
  {
    "id": "BT241",
    "name": "Ivory Ribbed Vase",
    "category": "Home Decor",
    "price": 25,
    "description": "A rounded vase with vertical ridges and a narrow neck.",
    "image": "assets/998-8.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT241-2.jpg",
      "gallery/angles/BT241-3.jpg",
      "gallery/angles/BT241-4.jpg",
      "gallery/angles/BT241-5.jpg"
    ]
  },
  {
    "id": "BT242",
    "name": "Sage Throw Pillow",
    "category": "Home Decor",
    "price": 19,
    "description": "A square green cushion with a woven texture.",
    "image": "assets/998-9.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT242-2.jpg",
      "gallery/angles/BT242-3.jpg",
      "gallery/angles/BT242-4.jpg",
      "gallery/angles/BT242-5.jpg"
    ]
  },
  {
    "id": "BT243",
    "name": "Wood Finish Photo Frame",
    "category": "Home Decor",
    "price": 15,
    "description": "A natural-tone frame for a favorite print. Confirm opening dimensions.",
    "image": "assets/998-10.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT243-2.jpg",
      "gallery/angles/BT243-3.jpg",
      "gallery/angles/BT243-4.jpg",
      "gallery/angles/BT243-5.jpg"
    ]
  },
  {
    "id": "BT244",
    "name": "Amber Glass Candle",
    "category": "Home Decor",
    "price": 14,
    "description": "A poured candle in a warm amber vessel. Ask about fragrance options.",
    "image": "assets/998-11.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT244-2.jpg",
      "gallery/angles/BT244-3.jpg",
      "gallery/angles/BT244-4.jpg",
      "gallery/angles/BT244-5.jpg"
    ]
  },
  {
    "id": "BT245",
    "name": "Cream Knit Throw",
    "category": "Home Decor",
    "price": 36,
    "description": "A chunky cream blanket with a fringed edge.",
    "image": "assets/998-12.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT245-2.jpg",
      "gallery/angles/BT245-3.jpg",
      "gallery/angles/BT245-4.jpg",
      "gallery/angles/BT245-5.jpg"
    ]
  },
  {
    "id": "BT246",
    "name": "Woven Storage Basket",
    "category": "Home Decor",
    "price": 24,
    "description": "A rectangular woven basket with inset handles for open shelving.",
    "image": "assets/998-13.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT246-2.jpg",
      "gallery/angles/BT246-3.jpg",
      "gallery/angles/BT246-4.jpg",
      "gallery/angles/BT246-5.jpg"
    ]
  },
  {
    "id": "BT247",
    "name": "Minimal Wall Clock",
    "category": "Home Decor",
    "price": 27,
    "description": "Slim hour markers on a white face with a gold-tone rim.",
    "image": "assets/998-14.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT247-2.jpg",
      "gallery/angles/BT247-3.jpg",
      "gallery/angles/BT247-4.jpg",
      "gallery/angles/BT247-5.jpg"
    ]
  },
  {
    "id": "BT248",
    "name": "Round Vanity Mirror",
    "category": "Home Decor",
    "price": 23,
    "description": "A freestanding round mirror with a slim metal frame.",
    "image": "assets/998-15.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT248-2.jpg",
      "gallery/angles/BT248-3.jpg",
      "gallery/angles/BT248-4.jpg",
      "gallery/angles/BT248-5.jpg"
    ]
  },
  {
    "id": "BT249",
    "name": "Pocket Watercolor Tin",
    "category": "Arts & Crafts",
    "price": 13,
    "description": "A hinged paint box with twelve colors and a mixing lid.",
    "image": "assets/e1e-0.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT249-2.jpg",
      "gallery/angles/BT249-3.jpg",
      "gallery/angles/BT249-4.jpg",
      "gallery/angles/BT249-5.jpg"
    ]
  },
  {
    "id": "BT250",
    "name": "Artist Brush Set",
    "category": "Arts & Crafts",
    "price": 11,
    "description": "A mix of pointed and flat brushes for detailed work and broad strokes.",
    "image": "assets/e1e-1.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT250-2.jpg",
      "gallery/angles/BT250-3.jpg",
      "gallery/angles/BT250-4.jpg",
      "gallery/angles/BT250-5.jpg"
    ]
  },
  {
    "id": "BT251",
    "name": "Rainbow Yarn Bundle",
    "category": "Arts & Crafts",
    "price": 15,
    "description": "A mix of bright yarn colors for small craft projects.",
    "image": "assets/e1e-2.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT251-2.jpg",
      "gallery/angles/BT251-3.jpg",
      "gallery/angles/BT251-4.jpg",
      "gallery/angles/BT251-5.jpg"
    ]
  },
  {
    "id": "BT252",
    "name": "Blue Sketchbook",
    "category": "Arts & Crafts",
    "price": 12,
    "description": "A cloth-look cover with an elastic closure for sketches on the go.",
    "image": "assets/e1e-3.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT252-2.jpg",
      "gallery/angles/BT252-3.jpg",
      "gallery/angles/BT252-4.jpg",
      "gallery/angles/BT252-5.jpg"
    ]
  },
  {
    "id": "BT253",
    "name": "Patterned Washi Tape",
    "category": "Arts & Crafts",
    "price": 8,
    "description": "Decorative tape rolls for journals and gift wrapping.",
    "image": "assets/e1e-4.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT253-2.jpg",
      "gallery/angles/BT253-3.jpg",
      "gallery/angles/BT253-4.jpg",
      "gallery/angles/BT253-5.jpg"
    ]
  },
  {
    "id": "BT254",
    "name": "Floral Embroidery Hoop",
    "category": "Arts & Crafts",
    "price": 16,
    "description": "A botanical motif framed in a wooden hoop.",
    "image": "assets/e1e-5.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT254-2.jpg",
      "gallery/angles/BT254-3.jpg",
      "gallery/angles/BT254-4.jpg",
      "gallery/angles/BT254-5.jpg"
    ]
  },
  {
    "id": "BT255",
    "name": "Origami Paper Pack",
    "category": "Arts & Crafts",
    "price": 7,
    "description": "A stack of colorful squares for paper folding.",
    "image": "assets/e1e-6.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT255-2.jpg",
      "gallery/angles/BT255-3.jpg",
      "gallery/angles/BT255-4.jpg",
      "gallery/angles/BT255-5.jpg"
    ]
  },
  {
    "id": "BT256",
    "name": "Color Marker Set",
    "category": "Arts & Crafts",
    "price": 9,
    "description": "A rainbow selection of felt tips for drawing and lettering.",
    "image": "assets/e1e-7.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT256-2.jpg",
      "gallery/angles/BT256-3.jpg",
      "gallery/angles/BT256-4.jpg",
      "gallery/angles/BT256-5.jpg"
    ]
  },
  {
    "id": "BT257",
    "name": "Turquoise Pet Bowl",
    "category": "Pet Accessories",
    "price": 12,
    "description": "A round glazed bowl for food or water.",
    "image": "assets/e1e-8.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT257-2.jpg",
      "gallery/angles/BT257-3.jpg",
      "gallery/angles/BT257-4.jpg",
      "gallery/angles/BT257-5.jpg"
    ]
  },
  {
    "id": "BT258",
    "name": "Red Dog Leash",
    "category": "Pet Accessories",
    "price": 14,
    "description": "A woven lead with a loop handle and metal clip.",
    "image": "assets/e1e-9.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT258-2.jpg",
      "gallery/angles/BT258-3.jpg",
      "gallery/angles/BT258-4.jpg",
      "gallery/angles/BT258-5.jpg"
    ]
  },
  {
    "id": "BT259",
    "name": "Cat Scratching Post",
    "category": "Pet Accessories",
    "price": 27,
    "description": "A wrapped vertical post with a dangling play ball and carpeted base.",
    "image": "assets/e1e-10.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT259-2.jpg",
      "gallery/angles/BT259-3.jpg",
      "gallery/angles/BT259-4.jpg",
      "gallery/angles/BT259-5.jpg"
    ]
  },
  {
    "id": "BT260",
    "name": "Blue Dumbbell Pair",
    "category": "Sports & Outdoors",
    "price": 24,
    "description": "Two hexagonal hand weights. Confirm weight per dumbbell before ordering.",
    "image": "assets/e1e-11.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT260-2.jpg",
      "gallery/angles/BT260-3.jpg",
      "gallery/angles/BT260-4.jpg",
      "gallery/angles/BT260-5.jpg"
    ]
  },
  {
    "id": "BT261",
    "name": "Wireless Mouse",
    "category": "Electronics",
    "price": 16,
    "description": "A compact black mouse with a central scroll wheel.",
    "image": "assets/e1e-12.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT261-2.jpg",
      "gallery/angles/BT261-3.jpg",
      "gallery/angles/BT261-4.jpg",
      "gallery/angles/BT261-5.jpg"
    ]
  },
  {
    "id": "BT262",
    "name": "Compact Keyboard",
    "category": "Electronics",
    "price": 29,
    "description": "A white space-saving keyboard. Ask about layout and connection type.",
    "image": "assets/e1e-13.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT262-2.jpg",
      "gallery/angles/BT262-3.jpg",
      "gallery/angles/BT262-4.jpg",
      "gallery/angles/BT262-5.jpg"
    ]
  },
  {
    "id": "BT263",
    "name": "Pocket Power Bank",
    "category": "Electronics",
    "price": 26,
    "description": "A slim backup battery. Confirm capacity, ports and shipping availability.",
    "image": "assets/e1e-14.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT263-2.jpg",
      "gallery/angles/BT263-3.jpg",
      "gallery/angles/BT263-4.jpg",
      "gallery/angles/BT263-5.jpg"
    ]
  },
  {
    "id": "BT264",
    "name": "Lilac Phone Stand",
    "category": "Electronics",
    "price": 11,
    "description": "A folding desktop cradle for hands-free viewing.",
    "image": "assets/e1e-15.jpg",
    "sample": true,
    "images": [
      "gallery/angles/BT264-2.jpg",
      "gallery/angles/BT264-3.jpg",
      "gallery/angles/BT264-4.jpg",
      "gallery/angles/BT264-5.jpg"
    ]
  }
];
if(typeof module!=='undefined')module.exports={products,store}
