// Retail prices in dollars or pounds. Move an ID to the other list to change its market.
// Use one positive price per ID. Only listed products can be ordered.
const BaytakMarkets = {
  US: {
    code:'US', label:'USA', name:'United States', currency:'USD', symbol:'$', locale:'en-US',
    email:'account.usa@baytakcommercegroup.com', phone:'+1 (202) 828-1898', tel:'+12028281898',
    prices:{
      "4313": 2.15, // Carrot Rope Dog Toy
      "4318": 1.99, // Shower Door Hook
      "4328": 1.99, // Ground Meat Masher
      "4338": 1.39, // Spa Headband
      "4353": 2.07, // Flexible Shoe Horn
      "4358": 1.99, // Brow Stencils · Set of 8
      "4368": 2.49, // Long Handle Bottle Brush
      "4428": 2.29, // Detangling Brush
      "4444": 1.49, // Clear ID Holders · 5 Pack
      "4454": 1.99, // HB Pencils · 10 Pack
      "4464": 1.99, // Zip Pencil Case
      "B100": 49.00, // Cobalt Over-Ear Headphones
      "B112": 29.00, // Cloud Wireless Earbuds
      "BT261": 16.00, // Wireless Mouse
      "BT263": 26.00, // Pocket Power Bank
      "B103": 18.00, // Loop Steel Bottle
      "B111": 32.00, // Buttercup Table Lamp
      "B101": 39.00, // Sunset Knit Sneakers
      "B109": 14.00, // Natural Canvas Tote
      "B102": 34.00, // Forest Canvas Backpack
      "BT258": 14.00, // Red Dog Leash
      "BT201": 16.00, // Terracotta Tone Watering Can
      "BT203": 12.00, // Potted Succulent
      "BT205": 19.00, // Sunshine Birdhouse
      "BT207": 18.00, // Terracotta Planters · Set of 3
      "BT209": 14.00, // Mini Dump Truck
      "BT211": 19.00, // Classic Teddy Bear
      "BT213": 15.00, // Classic Soccer Ball
      "BT215": 17.00, // Blush Bunny
      "BT217": 9.00, // Microfiber Car Towels
      "BT219": 15.00, // Car Neck Cushion
      "BT221": 18.00, // Steering Wheel Cover
      "BT223": 12.00, // Dual USB Car Charger
      "BT225": 14.00, // Gold Tone Hoops
      "BT227": 17.00, // Silver Tone Chain Bracelet
      "BT229": 12.00, // Hammered Band Ring
      "BT231": 34.00, // Rose Tone Mesh Watch
      "BT233": 79.00, // Sunset Rolling Suitcase
      "BT235": 12.00, // Burgundy Passport Cover
      "BT237": 15.00, // Black Toiletry Case
      "BT239": 7.00, // Tan Luggage Tag
      "BT241": 25.00, // Ivory Ribbed Vase
      "BT243": 15.00, // Wood Finish Photo Frame
      "BT245": 36.00, // Cream Knit Throw
      "BT247": 27.00, // Minimal Wall Clock
      "BT249": 13.00, // Pocket Watercolor Tin
      "BT251": 15.00, // Rainbow Yarn Bundle
      "BT253": 8.00, // Patterned Washi Tape
      "BT255": 7.00  // Origami Paper Pack
    }
  },
  GB: {
    code:'GB', label:'UK', name:'United Kingdom', currency:'GBP', symbol:'£', locale:'en-GB',
    email:'account.uk@baytakcommercegroup.com', phone:'07470 207585', tel:'+447470207585',
    prices:{
      "4323": 1.99, // Fleece Dining Bib
      "4333": 0.99, // Cotton Pads · 50 Pack
      "4343": 1.99, // Travel Toothbrush Set
      "4348": 0.99, // Kitchen Bag Rack
      "4363": 1.99, // Heatless Rollers · 10 Pack
      "4433": 2.99, // Brown Zip Wallet
      "4439": 0.99, // Parcel Openers · 2 Pack
      "4450": 0.99, // Blue Lanyards · 5 Pack
      "4459": 1.99, // A5 Spiral Notebook
      "B108": 35.99, // Midnight Smartwatch
      "B115": 18.99, // Mini Bluetooth Speaker
      "BT262": 22.99, // Compact Keyboard
      "BT264": 8.99, // Lilac Phone Stand
      "B105": 9.99, // Sage Ceramic Mug
      "B104": 11.99, // Classic Black Sunglasses
      "B106": 5.99, // Blush Pump Dispenser
      "B110": 17.99, // Lilac Yoga Mat
      "BT260": 18.99, // Blue Dumbbell Pair
      "BT257": 9.99, // Turquoise Pet Bowl
      "BT259": 21.99, // Cat Scratching Post
      "BT202": 5.99, // Mint Gardening Gloves
      "BT204": 6.99, // Garden Hand Trowel
      "BT206": 21.99, // Copper Finish Lantern
      "BT208": 19.99, // Garden Hose
      "BT210": 12.99, // Rainbow Stacking Rings
      "BT212": 16.99, // Wooden Color Train
      "BT214": 13.99, // Color Block Set
      "BT216": 8.99, // Red Racing Car
      "BT218": 12.99, // Dashboard Phone Mount
      "BT220": 22.99, // Folding Trunk Organizer
      "BT222": 5.99, // Blue Car Wash Mitt
      "BT224": 30.99, // Handheld Car Vacuum
      "BT226": 14.99, // Heart Pendant Necklace
      "BT228": 6.99, // Pearl Look Studs
      "BT230": 12.99, // Travel Jewelry Box
      "BT232": 9.99, // Butterfly Brooch
      "BT234": 13.99, // Navy Travel Pillow
      "BT236": 17.99, // Mint Packing Cubes
      "BT238": 6.99, // Lavender Sleep Mask
      "BT240": 10.99, // Aqua Compact Umbrella
      "BT242": 14.99, // Sage Throw Pillow
      "BT244": 10.99, // Amber Glass Candle
      "BT246": 18.99, // Woven Storage Basket
      "BT248": 17.99, // Round Vanity Mirror
      "BT250": 8.99, // Artist Brush Set
      "BT252": 9.99, // Blue Sketchbook
      "BT254": 12.99, // Floral Embroidery Hoop
      "BT256": 6.99  // Color Marker Set
    }
  }
}
if(typeof module!=='undefined')module.exports=BaytakMarkets
