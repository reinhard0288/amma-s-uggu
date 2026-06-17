// ==========================================================================
// Amma's UGGU - App Script
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // State Management (Cart & Product)
  // ==========================================================================
  let cart = JSON.parse(localStorage.getItem('uggu_cart')) || [];
  
  // Product pricing configurations
  const pricingData = {
    '250g': { price: 249, original: 299, discount: '16% OFF' },
    '500g': { price: 449, original: 499, discount: '10% OFF' },
    '1kg': { price: 799, original: 899, discount: '11% OFF' }
  };

  let selectedSize = '500g';
  let selectedQty = 1;

  // ==========================================================================
  // Ingredients Data
  // ==========================================================================
  const ingredientsData = {
    'ragi': {
      emoji: '🌾',
      name: 'Sprouted Ragi (Finger Millet)',
      tag: 'Superfood base',
      desc: 'Ragi is an exceptional source of natural calcium (crucial for bone growth) and iron. Sprouting it multiplies its vitamin C content, which dramatically improves iron absorption and digestibility.',
      tags: ['Calcium rich', 'Iron loaded', 'High Dietary Fiber']
    },
    'greengram': {
      emoji: '🟢',
      name: 'Sprouted Moong (Green Gram)',
      tag: 'Protein powerhouse',
      desc: 'Green gram is packed with high-quality, easily-digestible vegetable proteins and essential amino acids. Sprouting breaks down complex sugars, preventing gas and colic in tiny tummies.',
      tags: ['High Protein', 'Easy Digest', 'Vitamins B & C']
    },
    'rice': {
      emoji: '🍚',
      name: 'Sprouted Brown Rice',
      tag: 'Energy booster',
      desc: 'Sprouted Brown Rice provides clean, slow-burning complex carbohydrates that keep your baby energetic throughout the day. Sprouting makes it lighter and enhances its mineral profile compared to normal white rice.',
      tags: ['Slow carbs', 'Minerals rich', 'Gluten-free']
    },
    'almonds': {
      emoji: '🥜',
      name: 'Roasted Almonds',
      tag: 'Brain development',
      desc: 'Slow-roasted sweet almonds provide healthy monounsaturated fats, vitamin E, and magnesium, supporting your little one\'s cognitive development, nerve function, and healthy skin.',
      tags: ['Brain food', 'Healthy Fats', 'Vitamin E']
    },
    'cardamom': {
      emoji: '🌱',
      name: 'Cardamom Pods',
      tag: 'Natural digestif & aroma',
      desc: 'A tiny pinch of premium cardamom adds a wonderful natural aroma to the porridge, stimulating digestive enzymes and making the meal appealing to developing taste buds.',
      tags: ['Appetizer', 'Aromatic', 'Digestion aid']
    }
  };

  // ==========================================================================
  // DOM Elements Selector Cache
  // ==========================================================================
  
  // Mobile Nav
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  
  // Ingredients
  const ingredientNodes = document.querySelectorAll('.ingredient-node');
  const detailEmoji = document.getElementById('detail-emoji');
  const detailName = document.getElementById('detail-name');
  const detailTag = document.getElementById('detail-tag');
  const detailDesc = document.getElementById('detail-desc');
  const detailPanel = document.getElementById('ingredient-detail');
  
  // Stepper
  const stepDots = document.querySelectorAll('.step-dot');
  const stepCards = document.querySelectorAll('.step-card');
  const prevStepBtn = document.getElementById('prev-step');
  const nextStepBtn = document.getElementById('next-step');
  let currentStep = 1;
  
  // E-commerce Section
  const sizeBtns = document.querySelectorAll('.size-btn');
  const qtyMinusBtn = document.getElementById('qty-minus');
  const qtyPlusBtn = document.getElementById('qty-plus');
  const qtyValSpan = document.getElementById('qty-val');
  const displayPrice = document.getElementById('display-price');
  const displayOriginalPrice = document.getElementById('display-original-price');
  const displayDiscount = document.getElementById('display-discount');
  const addToCartActionBtn = document.getElementById('add-to-cart-action');
  const btnTotalPrice = document.getElementById('btn-total-price');
  
  // Cart Drawer
  const cartBtn = document.getElementById('cart-btn');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartCountBadge = document.getElementById('cart-count');
  const cartSubtotalSpan = document.getElementById('cart-subtotal');
  const shippingStatusSpan = document.getElementById('shipping-status');
  const shippingProgressFill = document.getElementById('shipping-progress');
  const freeShipMsgP = document.getElementById('free-ship-msg');
  const checkoutTriggerBtn = document.getElementById('checkout-trigger-btn');
  
  // Checkout Modal
  const checkoutModal = document.getElementById('checkout-modal');
  const checkoutOverlay = document.getElementById('checkout-overlay');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const orderForm = document.getElementById('order-form');
  const checkoutFormStep = document.getElementById('checkout-form-step');
  const checkoutSuccessStep = document.getElementById('checkout-success-step');
  
  // Summary in checkout
  const summaryItemsTotal = document.getElementById('summary-items-total');
  const summaryDelivery = document.getElementById('summary-delivery');
  const summaryGrandTotal = document.getElementById('summary-grand-total');
  const submitOrderBtn = document.getElementById('submit-order-btn');
  
  // Success card elements
  const successOrderId = document.getElementById('success-order-id');
  const successDeliverName = document.getElementById('success-deliver-name');
  const successCloseBtn = document.getElementById('success-close-btn');

  // Newsletter & FAQs
  const faqHeaders = document.querySelectorAll('.accordion-header');
  const newsletterForm = document.getElementById('newsletter-form');
  const toastContainer = document.getElementById('toast-container');

  // ==========================================================================
  // Mobile Nav Logic
  // ==========================================================================
  const toggleMobileNav = () => {
    menuToggle.classList.toggle('open');
    navMenu.classList.toggle('open');
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', toggleMobileNav);
  }

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      // Close menu
      menuToggle.classList.remove('open');
      navMenu.classList.remove('open');
      
      // Update active link
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // Highlight current section on scroll
  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 150;
    const sections = ['hero', 'promise', 'benefits', 'ingredients', 'prepare', 'shop'];
    
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        const top = el.offsetTop;
        const height = el.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            }
          });
        }
      }
    });
  });

  // ==========================================================================
  // Ingredients Explorer Logic
  // ==========================================================================
  ingredientNodes.forEach(node => {
    node.addEventListener('click', () => {
      ingredientNodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');
      
      const key = node.getAttribute('data-ingredient');
      const data = ingredientsData[key];
      
      if (data) {
        // Fade out animation
        detailPanel.style.opacity = '0';
        detailPanel.style.transform = 'translateY(10px)';
        
        setTimeout(() => {
          detailEmoji.textContent = data.emoji;
          detailName.textContent = data.name;
          detailTag.textContent = data.tag;
          detailDesc.textContent = data.desc;
          
          // Rebuild tags
          const tagsWrapper = detailPanel.querySelector('.nutrient-tags');
          tagsWrapper.innerHTML = '';
          data.tags.forEach(t => {
            const span = document.createElement('span');
            span.className = 'n-tag';
            span.textContent = t;
            tagsWrapper.appendChild(span);
          });
          
          // Fade in animation
          detailPanel.style.opacity = '1';
          detailPanel.style.transform = 'translateY(0)';
        }, 200);
      }
    });
  });

  // Add transition styling to detail panel dynamically
  if (detailPanel) {
    detailPanel.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
  }

  // ==========================================================================
  // Stepper Guide Logic
  // ==========================================================================
  const updateStepperUI = () => {
    // Show/hide cards
    stepCards.forEach(card => {
      card.classList.remove('active');
      if (parseInt(card.getAttribute('data-step')) === currentStep) {
        card.classList.add('active');
      }
    });

    // Update Dots style
    stepDots.forEach(dot => {
      const stepVal = parseInt(dot.getAttribute('data-step'));
      dot.classList.remove('active', 'completed');
      if (stepVal === currentStep) {
        dot.classList.add('active');
      } else if (stepVal < currentStep) {
        dot.classList.add('completed');
      }
    });

    // Disable buttons accordingly
    prevStepBtn.disabled = currentStep === 1;
    if (currentStep === 6) {
      nextStepBtn.textContent = 'Restart Cooking';
    } else {
      nextStepBtn.textContent = 'Next Step';
    }
  };

  if (nextStepBtn && prevStepBtn) {
    nextStepBtn.addEventListener('click', () => {
      if (currentStep < 6) {
        currentStep++;
      } else {
        currentStep = 1; // loop back
      }
      updateStepperUI();
    });

    prevStepBtn.addEventListener('click', () => {
      if (currentStep > 1) {
        currentStep--;
        updateStepperUI();
      }
    });

    stepDots.forEach(dot => {
      dot.addEventListener('click', () => {
        currentStep = parseInt(dot.getAttribute('data-step'));
        updateStepperUI();
      });
    });
  }

  // ==========================================================================
  // Product Detail & Pricing Config Logic
  // ==========================================================================
  const updateProductCardPricing = () => {
    const config = pricingData[selectedSize];
    if (config) {
      displayPrice.textContent = `₹${config.price}`;
      displayOriginalPrice.textContent = `₹${config.original}`;
      displayDiscount.textContent = config.discount;
      
      const totalPriceVal = config.price * selectedQty;
      btnTotalPrice.textContent = `₹${totalPriceVal}`;
    }
  };

  sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sizeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedSize = btn.getAttribute('data-size');
      updateProductCardPricing();
    });
  });

  if (qtyMinusBtn && qtyPlusBtn) {
    qtyMinusBtn.addEventListener('click', () => {
      if (selectedQty > 1) {
        selectedQty--;
        qtyValSpan.textContent = selectedQty;
        updateProductCardPricing();
      }
    });

    qtyPlusBtn.addEventListener('click', () => {
      selectedQty++;
      qtyValSpan.textContent = selectedQty;
      updateProductCardPricing();
    });
  }

  // Add To Cart Action
  if (addToCartActionBtn) {
    addToCartActionBtn.addEventListener('click', () => {
      const price = pricingData[selectedSize].price;
      addItemToCart("Amma's UGGU Powder", selectedSize, price, selectedQty);
      
      // Reset selected Qty back to 1
      selectedQty = 1;
      qtyValSpan.textContent = 1;
      updateProductCardPricing();
    });
  }

  // ==========================================================================
  // Shopping Cart Business Logic
  // ==========================================================================
  const saveCartToStorage = () => {
    localStorage.setItem('uggu_cart', JSON.stringify(cart));
  };

  const addItemToCart = (name, size, price, qty) => {
    const itemKey = `uggu_${size}`;
    const existingItem = cart.find(item => item.id === itemKey);
    
    if (existingItem) {
      existingItem.qty += qty;
    } else {
      cart.push({
        id: itemKey,
        name: name,
        size: size,
        price: price,
        qty: qty,
        img: 'assets/uggu_package.png'
      });
    }
    
    saveCartToStorage();
    updateCartUI();
    showToast(`Added ${qty} x ${size} pack to your cart!`);
    openCart();
  };

  const updateCartUI = () => {
    // Total count of items
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCountBadge.textContent = totalCount;
    
    if (cart.length === 0) {
      // Empty state
      cartItemsContainer.innerHTML = `
        <div class="empty-cart-msg">
          <p>🍳 Your cart is currently empty.</p>
          <button class="btn btn-secondary btn-sm close-drawer-link">Start Shopping</button>
        </div>
      `;
      cartSubtotalSpan.textContent = '₹0';
      shippingStatusSpan.textContent = 'Shipping: ₹0';
      shippingProgressFill.style.width = '0%';
      freeShipMsgP.textContent = 'Add ₹499 more for FREE shipping!';
      checkoutTriggerBtn.disabled = true;
      
      // Re-bind close event on the empty cart links
      const closeLinks = cartItemsContainer.querySelectorAll('.close-drawer-link');
      closeLinks.forEach(link => {
        link.addEventListener('click', closeCart);
      });
      return;
    }
    
    // Fill cart items
    cartItemsContainer.innerHTML = '';
    let subtotal = 0;
    
    cart.forEach(item => {
      subtotal += item.price * item.qty;
      const itemElement = document.createElement('div');
      itemElement.className = 'cart-item-card';
      itemElement.innerHTML = `
        <div class="cart-item-img-box">
          <img src="${item.img}" alt="${item.name}">
        </div>
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <span class="cart-item-size">${item.size} Pack</span>
          <div class="cart-item-controls">
            <button class="c-btn qty-minus-cart" data-id="${item.id}">-</button>
            <span class="cart-item-qty">${item.qty}</span>
            <button class="c-btn qty-plus-cart" data-id="${item.id}">+</button>
          </div>
        </div>
        <div class="cart-item-right">
          <span class="cart-item-price">₹${item.price * item.qty}</span>
          <button class="cart-item-remove" data-id="${item.id}">Remove</button>
        </div>
      `;
      cartItemsContainer.appendChild(itemElement);
    });

    // Subtotal
    cartSubtotalSpan.textContent = `₹${subtotal}`;
    
    // Shipping calculation (Free above 499, otherwise 40)
    let shippingCharge = 40;
    if (subtotal >= 499) {
      shippingCharge = 0;
      shippingStatusSpan.textContent = 'Shipping: FREE';
      shippingProgressFill.style.width = '100%';
      freeShipMsgP.innerHTML = '🎉 You qualify for <strong style="color: var(--success)">FREE Shipping</strong>!';
    } else {
      shippingCharge = 40;
      shippingStatusSpan.textContent = `Shipping: ₹${shippingCharge}`;
      const needed = 499 - subtotal;
      const percent = Math.min((subtotal / 499) * 100, 100);
      shippingProgressFill.style.width = `${percent}%`;
      freeShipMsgP.textContent = `Add ₹${needed} more for FREE shipping!`;
    }
    
    checkoutTriggerBtn.disabled = false;
    
    // Bind listeners
    const removeBtns = cartItemsContainer.querySelectorAll('.cart-item-remove');
    removeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        removeItemFromCart(id);
      });
    });

    const minusCartBtns = cartItemsContainer.querySelectorAll('.qty-minus-cart');
    minusCartBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        adjustCartQty(id, -1);
      });
    });

    const plusCartBtns = cartItemsContainer.querySelectorAll('.qty-plus-cart');
    plusCartBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        adjustCartQty(id, 1);
      });
    });
  };

  const adjustCartQty = (id, change) => {
    const item = cart.find(item => item.id === id);
    if (item) {
      item.qty += change;
      if (item.qty <= 0) {
        removeItemFromCart(id);
      } else {
        saveCartToStorage();
        updateCartUI();
      }
    }
  };

  const removeItemFromCart = (id) => {
    cart = cart.filter(item => item.id !== id);
    saveCartToStorage();
    updateCartUI();
    showToast("Item removed from cart.");
  };

  const openCart = () => {
    cartDrawer.classList.add('open');
    document.body.style.overflow = 'hidden'; // Lock background scroll
  };

  const closeCart = () => {
    cartDrawer.classList.remove('open');
    document.body.style.overflow = 'auto'; // Unlock background scroll
  };

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // Initialize Cart UI
  updateCartUI();

  // ==========================================================================
  // Checkout & Modal flow
  // ==========================================================================
  const getCartTotals = () => {
    const itemsTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const deliveryCharge = itemsTotal >= 499 ? 0 : 40;
    const grandTotal = itemsTotal + deliveryCharge;
    return { itemsTotal, deliveryCharge, grandTotal };
  };

  const openCheckoutModal = () => {
    const totals = getCartTotals();
    
    // Set prices in modal
    summaryItemsTotal.textContent = `₹${totals.itemsTotal}`;
    summaryDelivery.textContent = totals.deliveryCharge === 0 ? 'FREE' : `₹${totals.deliveryCharge}`;
    summaryGrandTotal.textContent = `₹${totals.grandTotal}`;
    submitOrderBtn.textContent = `Place Order (₹${totals.grandTotal})`;
    
    // Reset steps
    checkoutFormStep.classList.remove('hidden');
    checkoutSuccessStep.classList.add('hidden');
    
    closeCart(); // Close drawer
    checkoutModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeCheckoutModal = () => {
    checkoutModal.classList.remove('open');
    document.body.style.overflow = 'auto';
  };

  if (checkoutTriggerBtn) checkoutTriggerBtn.addEventListener('click', openCheckoutModal);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeCheckoutModal);
  if (checkoutOverlay) checkoutOverlay.addEventListener('click', closeCheckoutModal);

  // Handle Order Submit
  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const customerName = document.getElementById('bill-name').value;
      const orderId = 'UG-' + Math.floor(1000000 + Math.random() * 9000000);
      
      // Update success card
      successOrderId.textContent = orderId;
      successDeliverName.textContent = customerName;
      
      // Show success screen
      checkoutFormStep.classList.add('hidden');
      checkoutSuccessStep.classList.remove('hidden');
      
      // Clear Cart
      cart = [];
      saveCartToStorage();
      updateCartUI();
    });
  }

  if (successCloseBtn) {
    successCloseBtn.addEventListener('click', () => {
      closeCheckoutModal();
    });
  }

  // ==========================================================================
  // Accordion FAQs Logic
  // ==========================================================================
  faqHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const isActive = item.classList.contains('active');
      
      // Close all accordion items
      document.querySelectorAll('.accordion-item').forEach(i => {
        i.classList.remove('active');
      });
      
      // Toggle current
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // ==========================================================================
  // Newsletter Signup Logic
  // ==========================================================================
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      const email = input.value;
      
      showToast(`Welcome! Subscribed ${email} to the family.`);
      input.value = '';
    });
  }

  // ==========================================================================
  // Toast Notification System helper
  // ==========================================================================
  const showToast = (message) => {
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.innerHTML = `
      <span>🥣</span>
      <span>${message}</span>
    `;
    toastContainer.appendChild(toast);
    
    // Auto-remove toast
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-30px)';
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3500);
  };

  // ==========================================================================
  // Scroll Animation Loader (Intersection Observer)
  // ==========================================================================
  const scrollElements = document.querySelectorAll(
    '.benefit-card, .promise-image, .promise-content, .ingredients-explorer, .stepper-container, .shop-gallery, .shop-details, .thank-parents-card'
  );

  // Set initial hidden styles
  scrollElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1), transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target); // Trigger only once
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  scrollElements.forEach(el => {
    observer.observe(el);
  });

});
