// ============================================================
//  Toast helper
// ============================================================
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast-notification');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast toast-${type} toast-visible`;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.remove('toast-visible');
    }, 5000);
}

// ============================================================
//  Order form submission → Web3Forms → Gmail
// ============================================================
const orderForm = document.getElementById('order-form');
if (orderForm) {
    orderForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Collect field values
        const name    = document.getElementById('customer-name')?.value.trim()    || '';
        const phone   = document.getElementById('customer-phone')?.value.trim()   || '';
        const wilaya  = document.getElementById('wilaya-select')?.value           || '';
        const commune = document.getElementById('customer-commune')?.value.trim() || '';
        const size    = document.getElementById('size-select')?.value             || '';
        const variant = document.getElementById('variant-select')?.value          || '';
        const quantity= document.getElementById('quantity-input')?.value          || '1';
        const total   = document.getElementById('total-price')?.textContent       || '';
        const delivery= document.getElementById('delivery-price')?.textContent    || '';

        // Basic validation
        if (!name || !phone || !wilaya || !commune || !size) {
            showToast('⚠️ يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        // Phone number strictly 10 digits check
        const phoneRegex = /^[0-9]{10}$/;
        if (!phoneRegex.test(phone)) {
            showToast('⚠️ يرجى إدخال رقم هاتف صحيح متكون من 10 أرقام', 'error');
            return;
        }

        const submitBtn = document.getElementById('submit-order-btn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإرسال...';

        const payload = {
            access_key:      '1b7e3c08-ae0c-4a2d-bae8-5ebe5f105c23',
            subject:         '🛒 Nouvelle commande - Football Shop',
            from_name:       'Football Shop MCA',
            // Order details included in the email body
            Nom:             name,
            Téléphone:       phone,
            Wilaya:          wilaya,
            Commune:         commune,
            Produit:         variant + (document.querySelector('input[name="dtf"]:checked')?.value === 'dtf' ? ' (Option 2 - DTF)' : ' (Option 1 - العادي)'),
            Taille:          size,
            Quantité:        quantity,
            Total:           total,
            Livraison:       delivery,
            Date:            new Date().toLocaleString('fr-DZ'),
        };

        try {
            const res  = await fetch('https://api.web3forms.com/submit', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body:    JSON.stringify(payload),
            });
            const data = await res.json();

            if (data.success) {
                showToast('✅ تم إرسال طلبك بنجاح! سنتواصل معك قريباً.', 'success');
                orderForm.reset();
                currentDtfMode = 'normal';
                updatePrices();
            } else {
                throw new Error(data.message || 'Unknown error');
            }
        } catch (err) {
            console.error('Web3Forms error:', err);
            showToast('❌ فشل الإرسال. يرجى المحاولة مرة أخرى.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-lock"></i> تأكيد الطلب';
        }
    });
}

// ============================================================

// Yalidine estimated e-commerce delivery prices
const deliveryPrices = {
    "16": 400,
    "09": 500, "35": 500, "42": 500,
    "02": 600, "06": 600, "10": 600, "13": 600, "15": 600, "18": 600, "19": 600, "21": 600, "22": 600, "23": 600, "24": 600, "25": 600, "26": 600, "27": 600, "29": 600, "31": 600, "34": 600, "36": 600, "38": 600, "43": 600, "44": 600, "46": 600, "48": 600,
    "03": 800, "04": 800, "05": 800, "07": 800, "12": 800, "14": 800, "17": 800, "20": 800, "28": 800, "30": 800, "32": 800, "40": 800, "41": 800, "45": 800, "47": 800, "51": 800, "55": 800, "57": 800, "58": 800,
    "01": 1200, "08": 1200, "11": 1200, "33": 1200, "37": 1200, "39": 1200, "49": 1200, "50": 1200, "52": 1200, "53": 1200, "54": 1200, "56": 1200
};

let currentSide = 'front';
let currentDtfMode = 'normal'; // 'normal' or 'dtf'
let currentBasePrice = 3500;
let currentDeliveryPrice = 0;

function updatePrices() {
    currentBasePrice = currentDtfMode === 'dtf' ? 3800 : 3500;
    
    let quantity = 1;
    const qtyInput = document.getElementById('quantity-input');
    if (qtyInput) {
        quantity = parseInt(qtyInput.value) || 1;
    }
    
    const productPriceDisplay = document.querySelector('.product-info-text .price');
    if (productPriceDisplay) productPriceDisplay.textContent = currentBasePrice + '.00 DZD';
    
    const subtotal = currentBasePrice * quantity;
    const subtotalEl = document.getElementById('subtotal-price');
    if (subtotalEl) subtotalEl.textContent = subtotal + '.00 DZD';

    const wilayaSelect = document.getElementById('wilaya-select');
    const deliveryPriceSpan = document.getElementById('delivery-price');
    const totalPriceSpan = document.getElementById('total-price');

    if (wilayaSelect && wilayaSelect.value !== '') {
        const code = wilayaSelect.value.substring(0, 2);
        currentDeliveryPrice = deliveryPrices[code] || 600;
        if (deliveryPriceSpan) deliveryPriceSpan.textContent = currentDeliveryPrice + '.00 DZD';
    } else {
        currentDeliveryPrice = 0;
        if (deliveryPriceSpan) deliveryPriceSpan.textContent = '---';
    }

    if (totalPriceSpan) {
        totalPriceSpan.textContent = (subtotal + currentDeliveryPrice) + '.00 DZD';
    }
}

const wilayas = [
    "01 - Adrar", "02 - Chlef", "03 - Laghouat", "04 - Oum El Bouaghi", "05 - Batna",
    "06 - Béjaïa", "07 - Biskra", "08 - Béchar", "09 - Blida", "10 - Bouira",
    "11 - Tamanrasset", "12 - Tébessa", "13 - Tlemcen", "14 - Tiaret", "15 - Tizi Ouzou",
    "16 - Alger", "17 - Djelfa", "18 - Jijel", "19 - Sétif", "20 - Saïda",
    "21 - Skikda", "22 - Sidi Bel Abbès", "23 - Annaba", "24 - Guelma", "25 - Constantine",
    "26 - Médéa", "27 - Mostaganem", "28 - M'Sila", "29 - Mascara", "30 - Ouargla",
    "31 - Oran", "32 - El Bayadh", "33 - Illizi", "34 - Bordj Bou Arreridj", "35 - Boumerdès",
    "36 - El Tarf", "37 - Tindouf", "38 - Tissemsilt", "39 - El Oued", "40 - Khenchela",
    "41 - Souk Ahras", "42 - Tipaza", "43 - Mila", "44 - Aïn Defla", "45 - Naâma",
    "46 - Aïn Témouchent", "47 - Ghardaïa", "48 - Relizane", "49 - Timimoun", "50 - Bordj Badji Mokhtar",
    "51 - Ouled Djellal", "52 - Béni Abbès", "53 - In Salah", "54 - In Guezzam", "55 - Touggourt",
    "56 - Djanet", "57 - El M'Ghair", "58 - El Menia"
];

// Initialize Wilayas
const wilayaSelect = document.getElementById('wilaya-select');
if (wilayaSelect) {
    wilayas.forEach(wilaya => {
        const option = document.createElement('option');
        option.value = wilaya;
        option.textContent = wilaya;
        wilayaSelect.appendChild(option);
    });

    wilayaSelect.addEventListener('change', updatePrices);
}

const qtyInputEl = document.getElementById('quantity-input');
if (qtyInputEl) {
    qtyInputEl.addEventListener('input', updatePrices);
}

// Hamburger Menu Logic
const mobileMenuBtn = document.getElementById('mobile-menu');
const navMenu = document.getElementById('nav-menu');
const menuIcon = mobileMenuBtn ? mobileMenuBtn.querySelector('i') : null;

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        if (navMenu.classList.contains('active')) {
            menuIcon.classList.remove('fa-bars');
            menuIcon.classList.add('fa-times');
        } else {
            menuIcon.classList.remove('fa-times');
            menuIcon.classList.add('fa-bars');
        }
    });

    // Close menu when a link is clicked
    const navLinksItems = document.querySelectorAll('.nav-links a');
    navLinksItems.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            menuIcon.classList.remove('fa-times');
            menuIcon.classList.add('fa-bars');
        });
    });
}

// Navigation Logic (SPA)
const linkAccueil = document.getElementById('link-accueil');
const linkContact = document.getElementById('link-contact');
const sectionAccueil = document.getElementById('accueil-section');
const sectionContact = document.getElementById('contact-section');

function switchTab(activeLink, inactiveLink, activeSection, inactiveSection) {
    activeLink.classList.add('active');
    inactiveLink.classList.remove('active');
    
    // Fast fade out and in
    inactiveSection.classList.remove('active-section');
    inactiveSection.classList.add('hidden-section');
    
    activeSection.classList.add('active-section');
    activeSection.classList.remove('hidden-section');
}

linkAccueil.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab(linkAccueil, linkContact, sectionAccueil, sectionContact);
});

linkContact.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab(linkContact, linkAccueil, sectionContact, sectionAccueil);
});

// Theme Switching Logic
const body = document.getElementById('app-body');
const mainProductImage = document.getElementById('main-product-image');
const thumbBtns = document.querySelectorAll('.thumb-btn');
const productTitle = document.getElementById('product-title');
const variantSelect = document.getElementById('variant-select');
const rotateViewBtn = document.getElementById('rotate-view-btn');

const dtfInputs = document.querySelectorAll('input[name="dtf"]');

function getActiveThumbBtn() {
    return document.querySelector('.thumb-btn.active');
}

function getCurrentImageForSide(btn, side) {
    if (!btn) return mainProductImage.src;
    let frontImg, backImg;
    if (currentDtfMode === 'dtf') {
        frontImg = btn.getAttribute('data-front-dtf');
        backImg = btn.getAttribute('data-back-dtf');
    } else {
        frontImg = btn.getAttribute('data-front-img');
        backImg = btn.getAttribute('data-back-img');
    }
    return side === 'back' ? (backImg || frontImg) : frontImg;
}

function updateRotateButtonText() {
    if (!rotateViewBtn) return;
    rotateViewBtn.innerHTML = currentSide === 'front'
        ? '<i class="fas fa-rotate"></i> عرض الخلف'
        : '<i class="fas fa-rotate"></i> عرض الأمام';
}

function applyImageWithFlip(targetSrc, fallbackSrc) {
    if (!targetSrc) return;
    mainProductImage.classList.remove('rotating');
    void mainProductImage.offsetWidth;
    mainProductImage.classList.add('rotating');

    const handleError = () => {
        mainProductImage.src = fallbackSrc || targetSrc;
        mainProductImage.removeEventListener('error', handleError);
    };

    mainProductImage.addEventListener('error', handleError);
    mainProductImage.src = targetSrc;

    setTimeout(() => {
        mainProductImage.classList.remove('rotating');
        mainProductImage.removeEventListener('error', handleError);
    }, 600);
}

thumbBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all
        thumbBtns.forEach(b => b.classList.remove('active'));
        // Add to clicked
        btn.classList.add('active');

        // Extract data
        const theme = btn.getAttribute('data-theme');
        const frontImgNormal = btn.getAttribute('data-front-img');
        
        // Apply theme to body
        body.className = `theme-${theme}`;
        body.setAttribute('data-side', currentSide);
        const targetImg = getCurrentImageForSide(btn, currentSide);
        applyImageWithFlip(targetImg, frontImgNormal);

        // Update Text
        if (theme === 'mca') {
            productTitle.textContent = 'تيشيرت MCA فاخر';
            variantSelect.value = 'MCA';
        }
    });
});

dtfInputs.forEach(input => {
    input.addEventListener('change', (e) => {
        currentDtfMode = e.target.value;
        const activeBtn = getActiveThumbBtn();
        if (activeBtn) {
            const targetImg = getCurrentImageForSide(activeBtn, currentSide);
            const frontImgNormal = activeBtn.getAttribute('data-front-img');
            applyImageWithFlip(targetImg, frontImgNormal);
        }
        
        // Update the select options text based on DTF mode
        const mcaOption = document.querySelector('#variant-select option[value="MCA"]');
        
        if (currentDtfMode === 'dtf') {
            if (mcaOption) mcaOption.textContent = 'MCA DTF (أخضر)';
        } else {
            if (mcaOption) mcaOption.textContent = 'MCA (أخضر)';
        }
        updatePrices();
    });
});

if (rotateViewBtn) {
    rotateViewBtn.addEventListener('click', () => {
        currentSide = currentSide === 'front' ? 'back' : 'front';
        body.setAttribute('data-side', currentSide);
        const activeBtn = getActiveThumbBtn();
        const frontImgNormal = activeBtn ? activeBtn.getAttribute('data-front-img') : null;
        const targetImg = getCurrentImageForSide(activeBtn, currentSide);
        applyImageWithFlip(targetImg, frontImgNormal);
        updateRotateButtonText();
    });
}

updateRotateButtonText();

// Setup transition on image for smooth swapping
mainProductImage.style.transition = "transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
body.setAttribute('data-side', currentSide);
updatePrices();
