# Kalyani Jewelers - Catalog and Price Setup Instructions

## Changes Made

### 1. Diamond Section Changed to Silver
- ✅ Hero slider now shows "Silver Elegance" instead of "Diamond Brilliance"
- ✅ Navigation dropdown now prioritizes Silver Collection over Diamond
- ✅ Updated CSS styling with silver theme support
- ✅ Added silver-themed gradients and visual effects

### 2. Catalog Section Added
- ✅ New catalog section with 4 categories: Gold, Silver, Diamond, and Bridal
- ✅ Interactive catalog cards with hover effects
- ✅ "View Catalog" and "Download Catalog" functionality
- ✅ Responsive design for mobile devices

### 3. Enhanced Live Gold and Silver Prices
- ✅ Multiple API sources for better reliability
- ✅ Improved error handling and fallback options
- ✅ Better price formatting for Indian rupees
- ✅ Automatic updates every 5 minutes

## Setup Instructions

### Catalog Images Required
Add the following images to `assets/images/` folder:

1. **catalog-gold.jpg** - Gold jewelry collection catalog image
2. **catalog-silver.jpg** - Silver jewelry collection catalog image  
3. **catalog-diamond.jpg** - Diamond jewelry collection catalog image
4. **catalog-bridal.jpg** - Bridal sets catalog image

**Recommended image specifications:**
- Size: 400x300px or higher
- Format: JPG or PNG
- Quality: High-resolution product photography
- Content: Representative jewelry pieces from each category

### Live Price API Setup (Optional)
For better price accuracy, you can:

1. **Get a Gold API key** (optional):
   - Visit [GoldAPI.io](https://goldapi.io/)
   - Get an API key
   - Update the API URL in `scripts/main.js` line 150

2. **Use fallback manual prices**:
   - Create/edit `data/config.json`
   - Add manual prices for fallback:
   ```json
   {
     "contact": {
       "phone": "+91-XXXXXXXXXX",
       "email": "info@kalyanijewelers.com",
       "address": "Your Address Here"
     },
     "whatsappNumber": "+91XXXXXXXXXX",
     "ownerName": "Gorachand Karmakar",
     "manualPrices": {
       "goldPerGramINR": 6500,
       "silverPerKgINR": 75000
     }
   }
   ```

### WhatsApp Integration
Update `data/config.json` with your WhatsApp number for catalog requests:
```json
{
  "whatsappNumber": "+91XXXXXXXXXX"
}
```

### Product Data
Create `data/products.json` with your jewelry products:
```json
[
  {
    "id": "GOLD001",
    "name": "Traditional Gold Necklace",
    "category": "Necklaces",
    "description": "22K gold traditional design",
    "weight": "25g",
    "image": "assets/images/gold-necklace-1.jpg",
    "priceINR": 145000
  }
]
```

## New Features

### Catalog Functionality
- **View Catalog**: Filters products by category and scrolls to products section
- **Download Catalog**: Sends WhatsApp message requesting digital catalog
- **Request Physical Catalog**: Links to contact form

### Enhanced Price Display
- Real-time gold prices per gram
- Real-time silver prices per 10 grams
- Fallback to manual prices if APIs fail
- Professional Indian rupee formatting

### Silver Theme Support
- Silver-themed hero slider background
- Silver jewelry showcase effects
- Updated navigation to prioritize silver over diamonds

## Testing
1. Open `index.html` in a web browser
2. Test the silver-themed hero slider
3. Check the new catalog section
4. Verify live prices are loading
5. Test catalog buttons functionality

## Browser Compatibility
- Chrome, Firefox, Safari, Edge (latest versions)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Responsive design works on all screen sizes

## Support
For any issues with setup, check browser console for error messages and ensure all image files are in the correct locations.
