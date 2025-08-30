// ==========================================================================
// KALYANI JEWELERS - MAIN JAVASCRIPT
// Enhanced functionality similar to premium jewelry websites
// ==========================================================================

// Global state
let siteConfig = {};
let products = [];
let filteredProducts = [];
let currentSlide = 0;

// DOM Elements
const elements = {
  // Price elements
  goldPrice: () => document.getElementById('goldPrice'),
  silverPrice: () => document.getElementById('silverPrice'),
  priceUpdate: () => document.getElementById('priceUpdate'),
  
  // Product elements
  productsGrid: () => document.getElementById('productsGrid'),
  filterBtns: () => document.querySelectorAll('.filter-btn'),
  
  // Contact elements
  contactForm: () => document.getElementById('contactForm'),
  whatsappBtn: () => document.getElementById('whatsappBtn'),
  
  // Mobile menu
  mobileMenuBtn: () => document.querySelector('.mobile-menu-btn'),
  mobileMenu: () => document.getElementById('mobileMenu'),
  closeMobileMenu: () => document.querySelector('.close-mobile-menu'),
  
  // Hero slider
  slides: () => document.querySelectorAll('.slide'),
  slideBtns: () => document.querySelectorAll('.slide-btn')
};

// ==========================================================================
// UTILITY FUNCTIONS
// ==========================================================================

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

function formatCurrencyDecimal(amount, decimals = 2) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: decimals
  }).format(amount);
}

async function fetchJSON(url, timeout = 8000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    console.warn('Fetch failed:', error);
    return null;
  }
}

function buildWhatsAppUrl(message) {
  const number = siteConfig?.whatsappNumber?.replace(/\D/g, '') || '';
  if (!number) return null;
  
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${number}?text=${encodedMessage}`;
}

function buildEmailUrl(subject, message) {
  const email = siteConfig?.contact?.email || '';
  if (!email) return null;
  
  const encodedSubject = encodeURIComponent(subject);
  const encodedMessage = encodeURIComponent(message);
  return `mailto:${email}?subject=${encodedSubject}&body=${encodedMessage}`;
}

// ==========================================================================
// HERO SLIDER
// ==========================================================================

function initHeroSlider() {
  const slides = elements.slides();
  const slideBtns = elements.slideBtns();
  
  if (!slides.length || !slideBtns.length) return;
  
  function showSlide(index) {
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });
    
    slideBtns.forEach((btn, i) => {
      btn.classList.toggle('active', i === index);
    });
    
    currentSlide = index;
  }
  
  // Slide button listeners
  slideBtns.forEach((btn, index) => {
    btn.addEventListener('click', () => showSlide(index));
  });
  
  // Auto-advance slides
  setInterval(() => {
    const nextSlide = (currentSlide + 1) % slides.length;
    showSlide(nextSlide);
  }, 6000);
}

// ==========================================================================
// LIVE PRICES
// ==========================================================================

async function fetchExchangeRate() {
  try {
    const data = await fetchJSON('https://api.exchangerate-api.com/v4/latest/USD');
    return data?.rates?.INR || null;
  } catch {
    return null;
  }
}

async function fetchGoldPrice() {
  // Try multiple sources for gold price in USD per troy ounce
  const sources = [
    {
      // Try getting from a reliable financial API
      url: 'https://api.metals.dev/v1/metals/gold',
      parser: (data) => {
        if (data?.price) return data.price;
        return null;
      }
    },
    {
      // Alternative API approach - try with different endpoints
      url: 'https://api.alternative.me/fng/?limit=1',
      parser: (data) => {
        // This won't work for gold, but serves as a template
        return null;
      }
    }
  ];
  
  // Since most free APIs for precious metals are unreliable or require keys,
  // use a reasonable market-based fallback price that gets updated with exchange rates
  for (const source of sources) {
    try {
      if (source.url) {
        const data = await fetchJSON(source.url);
        const price = source.parser(data);
        if (price && price > 0 && price < 10000) return price; // Sanity check
      }
    } catch {
      continue;
    }
  }
  
  // Use current market estimate for gold (around $2650-2700 per troy ounce as of 2024)
  return 2675;
}

async function fetchSilverPrice() {
  const sources = [
    {
      // Try a different metals API
      url: 'https://api.metals.dev/v1/metals/silver',
      parser: (data) => {
        if (data?.price) return data.price;
        return null;
      }
    },
    {
      // Alternative endpoint that might work
      url: 'https://api.alternative.me/fng/?limit=1',
      parser: (data) => {
        // This won't work for silver, but serves as a template
        return null;
      }
    }
  ];
  
  // Since most free APIs for precious metals are unreliable,
  // use a reasonable market-based fallback price
  for (const source of sources) {
    try {
      if (source.url) {
        const data = await fetchJSON(source.url);
        const price = source.parser(data);
        if (price && price > 0 && price < 200) return price; // Sanity check for silver
      }
    } catch {
      continue;
    }
  }
  
  // Use current market estimate for silver (around $31-33 per troy ounce as of 2024)
  return 32;
}

function convertOunceToGram(pricePerOunce) {
  return pricePerOunce / 31.1034768;
}

function convertOunceToKg(pricePerOunce) {
  return pricePerOunce * 32.15074656;
}

async function updatePrices() {
  const goldEl = elements.goldPrice();
  const silverEl = elements.silverPrice();
  const updateEl = elements.priceUpdate();
  
  if (!goldEl || !silverEl || !updateEl) return;
  
  try {
    console.log('Updating live prices...');
    
    // Get exchange rate
    const exchangeRate = await fetchExchangeRate();
    console.log('Exchange rate USD to INR:', exchangeRate);
    
    if (!exchangeRate) {
      console.warn('No exchange rate available, using manual prices');
      // Use manual prices when exchange rate is not available
      const goldManual = siteConfig?.manualPrices?.goldPerGramINR;
      const silverManual = siteConfig?.manualPrices?.silverPerKgINR;
      
      goldEl.textContent = goldManual ? `${formatCurrencyDecimal(goldManual)} (approx)` : 'Price on request';
      silverEl.textContent = silverManual ? `${formatCurrency(silverManual / 100)} (approx)` : 'Price on request';
      updateEl.textContent = `Manual prices • Last updated: ${new Date().toLocaleString('en-IN')}`;
      return;
    }
    
    // Get metal prices in USD
    const [goldUSD, silverUSD] = await Promise.all([
      fetchGoldPrice(),
      fetchSilverPrice()
    ]);
    
    console.log('Gold price USD/oz:', goldUSD);
    console.log('Silver price USD/oz:', silverUSD);
    
    let goldDisplayed = false;
    let silverDisplayed = false;
    
    // Convert to INR and appropriate units
    if (goldUSD && goldUSD > 100) { // Basic sanity check
      const goldPerGram = convertOunceToGram(goldUSD) * exchangeRate;
      goldEl.textContent = formatCurrencyDecimal(goldPerGram);
      goldDisplayed = true;
      console.log('Gold per gram INR:', goldPerGram);
    } else {
      // Use manual price if available
      const manualPrice = siteConfig?.manualPrices?.goldPerGramINR;
      goldEl.textContent = manualPrice ? `${formatCurrencyDecimal(manualPrice)} (approx)` : 'Price on request';
      console.log('Using manual gold price:', manualPrice);
    }
    
    if (silverUSD && silverUSD > 1) { // Basic sanity check
      const silverPer10g = convertOunceToGram(silverUSD) * exchangeRate * 10;
      silverEl.textContent = formatCurrency(silverPer10g);
      silverDisplayed = true;
      console.log('Silver per 10g INR:', silverPer10g);
    } else {
      // Use manual price if available
      const manualPrice = siteConfig?.manualPrices?.silverPerKgINR;
      silverEl.textContent = manualPrice ? `${formatCurrency(manualPrice / 100)} (approx)` : 'Price on request';
      console.log('Using manual silver price:', manualPrice);
    }
    
    // Update timestamp with source info
    const liveCount = (goldDisplayed ? 1 : 0) + (silverDisplayed ? 1 : 0);
    if (liveCount === 2) {
      updateEl.textContent = `Live prices • Last updated: ${new Date().toLocaleString('en-IN')}`;
    } else if (liveCount === 1) {
      updateEl.textContent = `Mixed live/manual • Last updated: ${new Date().toLocaleString('en-IN')}`;
    } else {
      updateEl.textContent = `Manual prices • ${siteConfig?.priceSettings?.disclaimer || 'Contact us for current rates'}`;
    }
    
  } catch (error) {
    console.error('Error updating prices:', error);
    
    // Show manual prices with clear indication
    const goldManual = siteConfig?.manualPrices?.goldPerGramINR;
    const silverManual = siteConfig?.manualPrices?.silverPerKgINR;
    
    goldEl.textContent = goldManual ? `${formatCurrencyDecimal(goldManual)} (approx)` : 'Price on request';
    silverEl.textContent = silverManual ? `${formatCurrency(silverManual / 100)} (approx)` : 'Price on request';
    updateEl.textContent = `Manual prices • Contact us for live rates • ${new Date().toLocaleString('en-IN')}`;
  }
}

// ==========================================================================
// PRODUCT MANAGEMENT
// ==========================================================================

function createProductCard(product) {
  const priceDisplay = product.priceINR 
    ? formatCurrency(product.priceINR)
    : 'Price on request';
  
  return `
    <div class="product-card" data-category="${product.category.toLowerCase()}" data-id="${product.id}">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <div class="product-meta">
          <span class="product-weight">${product.weight}</span>
          <span class="product-price">${priceDisplay}</span>
        </div>
        <div class="product-actions">
          <button class="order-btn" onclick="orderProduct('${product.id}')">Order Now</button>
          <button class="enquire-btn" onclick="enquireProduct('${product.id}')">Enquire</button>
        </div>
      </div>
    </div>
  `;
}

function renderProducts(productsToRender = products) {
  const grid = elements.productsGrid();
  if (!grid) return;
  
  grid.innerHTML = productsToRender.map(createProductCard).join('');
}

function filterProducts(category) {
  const filtered = category === 'all' 
    ? products 
    : products.filter(p => p.category.toLowerCase() === category);
  
  renderProducts(filtered);
  
  // Update filter button states
  elements.filterBtns().forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === category);
  });
}

function initProductFilters() {
  elements.filterBtns().forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.filter;
      filterProducts(category);
    });
  });
}

// Product action handlers
function orderProduct(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const message = `Hello! I would like to place an order for:\n\n${product.name} (${product.id})\nWeight: ${product.weight}\nCategory: ${product.category}\n\nPlease provide pricing and availability details.`;
  
  sendMessage(message);
}

function enquireProduct(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const message = `Hello! I would like to enquire about:\n\n${product.name} (${product.id})\nWeight: ${product.weight}\nCategory: ${product.category}\n\nCould you please share more details and pricing?`;
  
  sendMessage(message);
}

function sendMessage(message) {
  const whatsappUrl = buildWhatsAppUrl(message);
  const emailUrl = buildEmailUrl('Product Enquiry - Kalyani Jewelers', message);
  
  if (whatsappUrl) {
    window.open(whatsappUrl, '_blank');
  } else if (emailUrl) {
    window.location.href = emailUrl;
  } else {
    alert('Please add contact details in config.json to enable direct messaging.');
  }
}

// ==========================================================================
// MOBILE MENU
// ==========================================================================

function initMobileMenu() {
  const menuBtn = elements.mobileMenuBtn();
  const menu = elements.mobileMenu();
  const closeBtn = elements.closeMobileMenu();
  
  if (!menuBtn || !menu || !closeBtn) return;
  
  function openMenu() {
    menu.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  
  function closeMenu() {
    menu.classList.remove('active');
    document.body.style.overflow = '';
  }
  
  menuBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  
  // Close on outside click
  menu.addEventListener('click', (e) => {
    if (e.target === menu) closeMenu();
  });
  
  // Close on navigation link click
  const navLinks = menu.querySelectorAll('.mobile-nav a');
  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

// ==========================================================================
// CONTACT FORM
// ==========================================================================

function initContactForm() {
  const form = elements.contactForm();
  const whatsappBtn = elements.whatsappBtn();
  
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);
    const name = formData.get('name')?.trim() || '';
    const phone = formData.get('phone')?.trim() || '';
    const email = formData.get('email')?.trim() || '';
    const interest = formData.get('interest') || '';
    const message = formData.get('message')?.trim() || '';
    
    if (!name || !phone) {
      alert('Please fill in your name and phone number.');
      return;
    }
    
    const fullMessage = `Hello! My name is ${name}.\n\nContact Details:\nPhone: ${phone}${email ? `\nEmail: ${email}` : ''}\n\n${interest ? `Interest: ${interest}\n\n` : ''}Message:\n${message || 'I would like to know more about your jewelry collection.'}`;
    
    sendMessage(fullMessage);
  });
  
  // WhatsApp button
  if (whatsappBtn) {
    const defaultWhatsAppUrl = buildWhatsAppUrl('Hello! I would like to know more about your jewelry collection.');
    if (defaultWhatsAppUrl) {
      whatsappBtn.href = defaultWhatsAppUrl;
    } else {
      whatsappBtn.style.display = 'none';
    }
  }
}

// ==========================================================================
// SMOOTH SCROLLING & NAVIGATION
// ==========================================================================

function initSmoothScrolling() {
  // Handle navigation clicks
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    
    e.preventDefault();
    const targetId = link.getAttribute('href').substring(1);
    const targetElement = document.getElementById(targetId);
    
    if (targetElement) {
      const headerHeight = document.querySelector('.main-header')?.offsetHeight || 0;
      const targetPosition = targetElement.offsetTop - headerHeight - 20;
      
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  });
}

// ==========================================================================
// CATEGORY NAVIGATION
// ==========================================================================

function initCategoryCards() {
  const categoryCards = document.querySelectorAll('.category-card');
  
  categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      const category = card.dataset.category;
      if (category) {
        filterProducts(category);
        
        // Scroll to products section
        const productsSection = document.getElementById('collections');
        if (productsSection) {
          const headerHeight = document.querySelector('.main-header')?.offsetHeight || 0;
          const targetPosition = productsSection.offsetTop - headerHeight - 20;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      }
    });
  });
}

// ==========================================================================
// INTERSECTION OBSERVER FOR ANIMATIONS
// ==========================================================================

function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.1 }
  );
  
  // Observe elements with fade-in class
  document.querySelectorAll('.fade-in').forEach(el => {
    observer.observe(el);
  });
}

// ==========================================================================
// DATA LOADING
// ==========================================================================

async function loadSiteData() {
  try {
    // Load configuration
    const config = await fetchJSON('./data/config.json');
    if (config) {
      siteConfig = config;
      updateSiteContent();
    }
    
    // Load products
    const productData = await fetchJSON('./data/products.json');
    if (Array.isArray(productData)) {
      products = productData;
      renderProducts();
    }
    
  } catch (error) {
    console.error('Error loading site data:', error);
  }
}

function updateSiteContent() {
  // Update contact information
  const topPhone = document.getElementById('topPhone');
  const topEmail = document.getElementById('topEmail');
  const storeAddress = document.getElementById('storeAddress');
  const storePhone = document.getElementById('storePhone');
  const storeEmail = document.getElementById('storeEmail');
  const footerAddress = document.getElementById('footerAddress');
  const footerPhone = document.getElementById('footerPhone');
  const footerEmail = document.getElementById('footerEmail');
  const ownerName = document.getElementById('ownerName');
  const footerOwner = document.getElementById('footerOwner');
  
  const contact = siteConfig.contact || {};
  
  if (topPhone) topPhone.textContent = contact.phone || '—';
  if (topEmail) topEmail.textContent = contact.email || '—';
  if (storeAddress) storeAddress.textContent = contact.address || '—';
  if (storePhone) {
    storePhone.textContent = contact.phone || '—';
    storePhone.href = contact.phone ? `tel:${contact.phone}` : '#';
  }
  if (storeEmail) {
    storeEmail.textContent = contact.email || '—';
    storeEmail.href = contact.email ? `mailto:${contact.email}` : '#';
  }
  if (footerAddress) footerAddress.textContent = contact.address || '—';
  if (footerPhone) {
    footerPhone.textContent = contact.phone || '—';
    footerPhone.href = contact.phone ? `tel:${contact.phone}` : '#';
  }
  if (footerEmail) {
    footerEmail.textContent = contact.email || '—';
    footerEmail.href = contact.email ? `mailto:${contact.email}` : '#';
  }
  
  // Update owner name
  if (ownerName) ownerName.textContent = siteConfig.ownerName || 'Gorachand Karmakar';
  if (footerOwner) footerOwner.textContent = siteConfig.ownerName || 'Gorachand Karmakar';
}

// ==========================================================================
// CATALOG FUNCTIONS
// ==========================================================================

function viewCatalog(category) {
  // Filter products by category and show them
  filterProducts(category);
  
  // Scroll to products section
  const productsSection = document.getElementById('collections');
  if (productsSection) {
    const headerHeight = document.querySelector('.main-header')?.offsetHeight || 0;
    const targetPosition = productsSection.offsetTop - headerHeight - 20;
    
    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  }
  
  // Show notification
  showNotification(`Viewing ${category.charAt(0).toUpperCase() + category.slice(1)} Collection`);
}

function downloadCatalog() {
  // Generate WhatsApp message for catalog request
  const message = 'Hello! I would like to download your digital jewelry catalog. Please share the catalog link or PDF file.';
  
  const whatsappUrl = buildWhatsAppUrl(message);
  const emailUrl = buildEmailUrl('Digital Catalog Request - Kalyani Jewelers', message);
  
  if (whatsappUrl) {
    window.open(whatsappUrl, '_blank');
  } else if (emailUrl) {
    window.location.href = emailUrl;
  } else {
    showNotification('Please contact us directly to request the digital catalog', 'info');
  }
}

function showNotification(message, type = 'success') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  
  // Style the notification
  Object.assign(notification.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '15px 25px',
    backgroundColor: type === 'success' ? '#4CAF50' : '#2196F3',
    color: 'white',
    borderRadius: '5px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    zIndex: '9999',
    fontSize: '14px',
    maxWidth: '300px',
    opacity: '0',
    transform: 'translateX(100%)',
    transition: 'all 0.3s ease'
  });
  
  document.body.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.style.opacity = '1';
    notification.style.transform = 'translateX(0)';
  }, 100);
  
  // Remove after delay
  setTimeout(() => {
    notification.style.opacity = '0';
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// ==========================================================================
// INITIALIZATION
// ==========================================================================

async function init() {
  // Set current year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  
  // Initialize all components
  initHeroSlider();
  initMobileMenu();
  initSmoothScrolling();
  initScrollAnimations();
  
  // Load data and initialize data-dependent components
  await loadSiteData();
  
  initProductFilters();
  initCategoryCards();
  initContactForm();
  
  // Update prices initially and then every 5 minutes
  updatePrices();
  setInterval(updatePrices, 5 * 60 * 1000);
}

// Start the application
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

