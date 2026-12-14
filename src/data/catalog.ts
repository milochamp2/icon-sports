// The supplied ICON storefront catalogue, preserved as typed editable data.
import { categories, equipment } from './equipment';
import { footballClubs, footballProducts } from './football';
import type { Club, Product, Sport, StoreContacts, StoreData } from '../types';

export type { Category, Club, Product, ProductOption, ProductVariantPrice, Sport } from '../types';

const clubProducts: Product[] = [
  {
    "id": "east-58076",
    "name": "Junior Training Singlet",
    "price": 33,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58076.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Ladies 6"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-training-singlet-copy",
    "sourceOptionsVerified": true,
    "badge": "Junior",
    "taxNormalized": true
  },
  {
    "id": "east-58100",
    "name": "Junior Warm Up Top",
    "price": 44,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58100.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-warm-up-top-copy",
    "sourceOptionsVerified": true,
    "badge": "Junior",
    "taxNormalized": true
  },
  {
    "id": "east-58124",
    "name": "Junior Training Shorts",
    "price": 44,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58124.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-training-shorts-2",
    "sourceOptionsVerified": true,
    "badge": "Junior",
    "taxNormalized": true
  },
  {
    "id": "east-58148",
    "name": "Junior Cap",
    "price": 27.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58148.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Option",
        "values": [
          "Standard"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-legend-life-caps-copy",
    "sourceOptionsVerified": true,
    "badge": "Junior",
    "taxNormalized": true
  },
  {
    "id": "east-58150",
    "name": "Junior Hoodie Royal",
    "price": 66,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58150.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-hoodie-royal",
    "sourceOptionsVerified": true,
    "badge": "Junior",
    "taxNormalized": true
  },
  {
    "id": "east-58175",
    "name": "Junior Crew Jumper Grey",
    "price": 60.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58175.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-crew-jumper-grey-2",
    "sourceOptionsVerified": true,
    "badge": "Junior",
    "taxNormalized": true
  },
  {
    "id": "east-58199",
    "name": "Junior Training Pants Micro Stretch",
    "price": 49.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58199.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-training-pants-micro-stretch-2",
    "sourceOptionsVerified": true,
    "badge": "Junior",
    "taxNormalized": true
  },
  {
    "id": "east-54951",
    "name": "Junior Playing Top",
    "price": 44,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-54951.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-junior-one-day-top",
    "sourceOptionsVerified": true,
    "badge": "Junior",
    "taxNormalized": true
  },
  {
    "id": "east-58223",
    "name": "Junior Playing Pants",
    "price": 49.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58223.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-senior-two-day-pants-2",
    "sourceOptionsVerified": true,
    "badge": "Junior",
    "taxNormalized": true
  },
  {
    "id": "east-55023",
    "name": "Training Singlet",
    "price": 38.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-55023.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-training-singlet",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-54927",
    "name": "Warm Up Top",
    "price": 49.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-54927.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-warm-up-top",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-54999",
    "name": "Training Shorts",
    "price": 49.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-54999.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-training-shorts",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-55071",
    "name": "Legend LIFE Caps",
    "price": 33,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-55071.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Option",
        "values": [
          "Standard"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-premium-caps-3d",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-58026",
    "name": "Social Polo",
    "price": 49.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58026.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-social-polo",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-54879",
    "name": "Hoodie Royal",
    "price": 71.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-54879.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-hoodie",
    "sourceOptionsVerified": true,
    "badge": "Club favourite",
    "taxNormalized": true
  },
  {
    "id": "east-54903",
    "name": "Crew Jumper Grey",
    "price": 71.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-54903.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-crew-jumper-grey",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-58002",
    "name": "Training Pants Micro Stretch",
    "price": 55,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58002.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-training-pants-micro-stretch",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-57900",
    "name": "Retro Jacket",
    "price": 93.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-57900.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-retro-jacket",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-57876",
    "name": "Puffy Vest",
    "price": 93.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-57876.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-puffy-vest",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-58052",
    "name": "Senior One Day Short Sleeve",
    "price": 49.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58052.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-senior-one-day-top-long-sleeve-copy",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-57828",
    "name": "Senior One Day Top Long Sleeve",
    "price": 55,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-57828.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-senior-one-day-top-long-sleeve",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-57978",
    "name": "Senior One Day Pants",
    "price": 55,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-57978.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-senior-one-day-pants",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-54975",
    "name": "Senior Two Day Top",
    "price": 49.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-54975.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-senior-playing-top",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-57930",
    "name": "Senior Two Day Top Long Sleeve",
    "price": 55,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-57930.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-senior-two-day-top-long-sleeve",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-57954",
    "name": "Senior Two Day Pants",
    "price": 55,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-57954.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-senior-two-day-pants",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-55047",
    "name": "Reversible Vest",
    "price": 82.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-55047.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 2",
          "Kids 4",
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16/XS",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Ladies 6",
          "Ladies 8",
          "Ladies 10",
          "Ladies 12",
          "Ladies 14",
          "Ladies 16"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-reversible-vest",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-57924",
    "name": "Baggy Cap",
    "price": 49.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-57924.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Option",
        "values": [
          "Standard"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-baggy-cap",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-57926",
    "name": "Floppy Blue",
    "price": 38.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-57926.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Option",
        "values": [
          "Standard"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-floppy-blue",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-58050",
    "name": "Premium Club Backpacks",
    "price": 82.5,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-58050.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Option",
        "values": [
          "Standard"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-premium-club-backpacks",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "east-57928",
    "name": "Signature Club Kit Bags",
    "price": 306.9,
    "category": "teamwear",
    "sport": "cricket",
    "image": "assets/product-57928.png",
    "club": "east-ringwood",
    "options": [
      {
        "name": "Option",
        "values": [
          "Standard"
        ]
      }
    ],
    "personalisable": false,
    "personalisationPrice": 5.5,
    "description": "Represent East Ringwood in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "East Ringwood club range",
      "Club colours and branding",
      "Choose a size from the available options"
    ],
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc/east-ringwood-cricket-club-signature-club-kit-bags",
    "sourceOptionsVerified": true,
    "taxNormalized": true
  },
  {
    "id": "altona-9635",
    "name": "Club Polo",
    "price": 45,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9635.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Men’s 7XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-club-polo",
    "sourceOptionsVerified": true
  },
  {
    "id": "altona-9618",
    "name": "Puffer Jacket",
    "price": 120,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9618.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Men’s 7XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-puffer-jacket",
    "sourceOptionsVerified": true
  },
  {
    "id": "altona-9601",
    "name": "Hooded Softshell Jacket",
    "price": 95,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9601.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Men’s 7XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-hooded-softshell-jacket",
    "sourceOptionsVerified": true
  },
  {
    "id": "altona-9550",
    "name": "Training Singlet",
    "price": 30,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9550.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Men’s 7XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-training-singlet",
    "sourceOptionsVerified": true
  },
  {
    "id": "altona-9533",
    "name": "Playing Jersey",
    "price": 60,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9533.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Men’s 7XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-playing-jersey",
    "sourceOptionsVerified": true
  },
  {
    "id": "altona-9494",
    "name": "Rugby Socks",
    "price": 15,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9494.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-rugby-socks",
    "sourceOptionsVerified": true
  },
  {
    "id": "altona-9460",
    "name": "Colour Block Hoodie",
    "price": 75,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9460.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Men’s 7XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-colour-block-hoodie",
    "sourceOptionsVerified": true,
    "badge": "Club favourite"
  },
  {
    "id": "altona-9584",
    "name": "Softshell Jacket",
    "price": 80,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9584.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Men’s 7XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-softshell-jacket",
    "sourceOptionsVerified": true
  },
  {
    "id": "altona-9516",
    "name": "Rugby Shorts",
    "price": 35,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9516.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Men’s 7XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-rugby-shorts",
    "sourceOptionsVerified": true
  },
  {
    "id": "altona-9567",
    "name": "Training T-Shirt",
    "price": 40,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9567.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Men’s 7XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-training-t-shirt",
    "sourceOptionsVerified": true
  },
  {
    "id": "altona-9477",
    "name": "Retro Track Jacket",
    "price": 80,
    "category": "teamwear",
    "sport": "rugby",
    "image": "assets/product-9477.png",
    "club": "altona-roosters",
    "options": [
      {
        "name": "Size",
        "values": [
          "Kids 6",
          "Kids 8",
          "Kids 10",
          "Kids 12",
          "Kids 14",
          "Kids 16",
          "Men’s S",
          "Men’s M",
          "Men’s L",
          "Men’s XL",
          "Men’s 2XL",
          "Men’s 3XL",
          "Men’s 4XL",
          "Men’s 5XL",
          "Men’s 6XL",
          "Men’s 7XL"
        ]
      }
    ],
    "personalisable": true,
    "personalisationPrice": 5,
    "description": "Represent Altona Roosters in club colours. Choose your size and build your club kit in one place.",
    "details": [
      "Altona Roosters club range",
      "Club colours and branding",
      "Choose a size from the available options",
      "Optional name personalisation"
    ],
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby/altona-roosters-rugby-club-retro-track-jacket",
    "sourceOptionsVerified": true
  }
];

/** Club kit plus the full equipment range. */
export const products: Product[] = [...footballProducts, ...clubProducts, ...equipment];

export const clubs: Club[] = [
  ...footballClubs,
  {
    "id": "east-ringwood",
    "name": "East Ringwood Cricket Club",
    "shortName": "East Ringwood",
    "sport": "cricket",
    "color": "#174C98",
    "secondaryColor": "#D32F3D",
    "logo": "assets/club-east-ringwood-cc.png",
    "description": "One club. One kit. Explore the East Ringwood range for juniors, seniors and supporters.",
    "source": "https://melbourne.icon-sports.com.au/east-ringwood-cc",
    "deliveryNote": "Free collection from ICON Sports Melbourne, Mitcham, or $20 home delivery.",
    "sizeGuide": "assets/product-59014.png",
    "shippingPrice": 20
  },
  {
    "id": "altona-roosters",
    "name": "Altona Roosters Rugby Club",
    "shortName": "Altona Roosters",
    "sport": "rugby",
    "color": "#C8102E",
    "secondaryColor": "#101E2C",
    "logo": "assets/club-altona.jpg",
    "description": "Stronger together. Shop Altona Roosters teamwear and supporter gear in red, white and navy.",
    "source": "https://www.icon-sports.com.au/altona-roosters-rugby",
    "deliveryNote": "Free club pickup or $15 home delivery.",
    "shippingPrice": 15
  },
  {
    "id": "balwyn-cricket-club",
    "name": "Balwyn Cricket Club",
    "shortName": "Balwyn",
    "sport": "cricket",
    "color": "#5233A2",
    "secondaryColor": "#F4D72D",
    "logo": "assets/club-balwyn-cricket-club.png",
    "description": "Find your club range and order in your team colours.",
    "source": "https://melbourne.icon-sports.com.au/balwyn-cricket-club",
    "deliveryNote": "See the current club store for order and delivery details.",
    "previewUnavailable": true
  },
  {
    "id": "east-burwood-cc",
    "name": "East Burwood Cricket Club",
    "shortName": "East Burwood",
    "sport": "cricket",
    "color": "#111111",
    "secondaryColor": "#F4CF2B",
    "logo": "assets/club-east-burwood-cc.png",
    "description": "Find your club range and order in your team colours.",
    "source": "https://melbourne.icon-sports.com.au/east-burwood-cc",
    "deliveryNote": "See the current club store for order and delivery details.",
    "previewUnavailable": true
  },
  {
    "id": "norwood-cricket-club",
    "name": "Norwood Cricket Club",
    "shortName": "Norwood",
    "sport": "cricket",
    "color": "#7F2329",
    "secondaryColor": "#FFFFFF",
    "logo": "assets/club-norwood-cricket-club.png",
    "description": "Find your club range and order in your team colours.",
    "source": "https://melbourne.icon-sports.com.au/norwood-cricket-club",
    "deliveryNote": "See the current club store for order and delivery details.",
    "previewUnavailable": true
  },
  {
    "id": "lilydale-cricket-club",
    "name": "Lilydale Cricket Club",
    "shortName": "Lilydale",
    "sport": "cricket",
    "color": "#192856",
    "secondaryColor": "#FFFFFF",
    "logo": "assets/club-lilydale-cricket-club.jpg",
    "description": "Find your club range and order in your team colours.",
    "source": "https://melbourne.icon-sports.com.au/lilydale-cricket-club",
    "deliveryNote": "See the current club store for order and delivery details.",
    "previewUnavailable": true
  },
  {
    "id": "tyabb-cc",
    "name": "Tyabb Cricket Club",
    "shortName": "Tyabb",
    "sport": "cricket",
    "color": "#17468B",
    "secondaryColor": "#D52D38",
    "logo": "assets/club-tyabb-cc.png",
    "description": "Find your club range and order in your team colours.",
    "source": "https://melbourne.icon-sports.com.au/tyabb-cc",
    "deliveryNote": "See the current club store for order and delivery details.",
    "previewUnavailable": true
  }
];

export { categories };

export const contacts: StoreContacts = {
  "teamwear": {
    "name": "Michael Cardamone",
    "role": "Teamwear & club stores",
    "email": "michael@icon-sports.com.au",
    "phone": "03 9873 3511"
  },
  "equipment": {
    "name": "Andy",
    "role": "Equipment enquiries",
    "email": "andy@ssa-sports.com.au",
    "phone": "03 9873 3511"
  },
  "address": "10 Redland Drive, Mitcham VIC 3132",
  "phone": "03 9873 3511",
  "email": "michael@icon-sports.com.au"
};

export const sports: Sport[] = [
  {
    "id": "afl",
    "name": "AFL",
    "image": "assets/category-afl.jpg"
  },
  {
    "id": "netball",
    "name": "Netball",
    "image": "assets/category-netball.jpg"
  },
  {
    "id": "basketball",
    "name": "Basketball",
    "image": "assets/category-basketball.jpg"
  },
  {
    "id": "cricket",
    "name": "Cricket",
    "image": "assets/category-cricket.jpg"
  },
  {
    "id": "soccer",
    "name": "Soccer",
    "image": "assets/category-soccer.png"
  },
  {
    "id": "fitness",
    "name": "Fitness & training",
    "image": "assets/category-fitness.jpg"
  },
  {
    "id": "athletics",
    "name": "Athletics",
    "image": "assets/category-athletics.jpg"
  },
  {
    "id": "rugby",
    "name": "Rugby",
    "image": "assets/category-rugby.jpg"
  },
  {
    "id": "badminton",
    "name": "Badminton",
    "image": "assets/category-badminton.jpg"
  },
  {
    "id": "baseball-softball-t-ball",
    "name": "Baseball & softball",
    "image": "assets/category-baseball-softball-t-ball.jpg"
  },
  {
    "id": "clothing",
    "name": "Teamwear",
    "image": "assets/category-clothing.png"
  },
  {
    "id": "fun-games",
    "name": "Fun & games",
    "image": "assets/category-fun-games.png"
  },
  {
    "id": "golf",
    "name": "Golf",
    "image": "assets/category-golf.jpg"
  },
  {
    "id": "ground-marking",
    "name": "Ground marking",
    "image": "assets/category-ground-marking.png"
  },
  {
    "id": "gymnastics",
    "name": "Gymnastics",
    "image": "assets/category-gymnastics.jpg"
  },
  {
    "id": "handball",
    "name": "Handball",
    "image": "assets/category-handball.jpg"
  },
  {
    "id": "hockey",
    "name": "Hockey",
    "image": "assets/category-hockey.jpg"
  },
  {
    "id": "racquet-sports",
    "name": "Racquet sports",
    "image": "assets/category-racquet-sports.jpg"
  },
  {
    "id": "ribbons-medals",
    "name": "Ribbons & medals",
    "image": "assets/category-ribbons-pinned-medals.png"
  },
  {
    "id": "storage",
    "name": "Storage",
    "image": "assets/category-storage.jpg"
  },
  {
    "id": "swimming",
    "name": "Swimming",
    "image": "assets/category-swimming.jpg"
  },
  {
    "id": "table-tennis",
    "name": "Table tennis",
    "image": "assets/category-table-tennis.jpg"
  },
  {
    "id": "volleyball",
    "name": "Volleyball",
    "image": "assets/category-volleyball.png"
  },
  {
    "id": "waterpolo",
    "name": "Water polo",
    "image": "assets/category-waterpolo.jpg"
  }
];

export const storeData: StoreData = {
  products,
  clubs,
  categories,
  contacts,
  sports,
  currency: 'AUD',
  pricesIncludeGst: true,
};
