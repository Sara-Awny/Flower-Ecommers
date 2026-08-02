// ==========================================
// 1. تعريف المتغيرات والعناصر الأساسية للـ DOM
// ==========================================
const categoryButtons = document.querySelectorAll('.category-btn');
const priceRange = document.getElementById('priceRange');
const priceValue = document.getElementById('priceValue');
const productsGrid = document.getElementById('productsGrid');
const searchInput = document.querySelector('.search-bar input');
const searchButton = document.querySelector('.search-bar button');

// عناصر سلة التسوق
const cartIcon = document.getElementById('cartIcon');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const overlay = document.getElementById('overlay');
const cartItemsContainer = document.getElementById('cartItems');
const cartTotalElement = document.getElementById('cartTotal');
const cartCountElement = document.querySelector('.cart-count');

// عناصر صفحة تفاصيل المنتج
const productDetailSection = document.getElementById('productDetail');
const productsSection = document.querySelector('.products');
const categoriesSection = document.querySelector('.categories');
const filtersSection = document.querySelector('.filters');
const heroSection = document.querySelector('.hero');
const backButton = document.getElementById('backButton');

let cart = []; // مصفوفة لتخزين منتجات السلة

// ==========================================
// 2. دالة الفلترة الموحدة والذكية (تمنع تعارض الأزرار)
// ==========================================
function filterProducts() {
    // جلب القيم الحالية من كل الفلاتر في نفس اللحظة
    const activeCatBtn = document.querySelector('.category-btn.active');
    const activeCat = activeCatBtn ? activeCatBtn.getAttribute('data-category') : 'all';
    
    const maxPrice = priceRange ? parseInt(priceRange.value) : 200;
    
    const activeColorBtn = document.querySelector('#colorFilters .filter-option.active');
    const activeColor = activeColorBtn ? activeColorBtn.getAttribute('data-color') : 'all';
    
    const activeSizeBtn = document.querySelector('#sizeFilters .filter-option.active');
    const activeSize = activeSizeBtn ? activeSizeBtn.getAttribute('data-size') : 'all';
    
    const searchQuery = searchInput ? searchInput.value.trim().toLowerCase() : "";

    // تحديث رقم السعر المعروض فوق الـ Slider
    if (priceValue && priceRange) {
        priceValue.textContent = priceRange.value;
    }

    // المرور على كروت المنتجات لتطبيق الشروط
    const cards = productsGrid.querySelectorAll('.product-card');
    cards.forEach(card => {
        const catAttr = card.getAttribute('data-category') || '';
        const price = parseInt(card.getAttribute('data-price')) || 0;
        const colors = (card.getAttribute('data-colors') || '').split(',');
        const size = card.getAttribute('data-size') || '';
        const title = card.querySelector('.product-title').textContent.toLowerCase();

        // معادلة الشروط (المنتج يظهر لو حقق كل الشروط مع بعض)
        const matchesCat = (activeCat === 'all' || catAttr.includes(activeCat));
        const matchesPrice = price <= maxPrice;
        const matchesColor = (activeColor === 'all' || colors.includes(activeColor));
        const matchesSize = (activeSize === 'all' || size === activeSize);
        const matchesSearch = title.includes(searchQuery);

        if (matchesCat && matchesPrice && matchesColor && matchesSize && matchesSearch) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// ==========================================
// 3. تشغيل أحداث ومستمعي الفلاتر (Event Listeners)
// ==========================================

// أزرار التصنيفات (الورود، الهدايا، جميع المنتجات)
categoryButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        categoryButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterProducts();
    });
});

// شريط السعر
if (priceRange) {
    priceRange.addEventListener('input', filterProducts);
}

// فلاتر الألوان (تحويل الكلاس النشط وتشغيل الفلترة)
const colorFiltersContainer = document.getElementById('colorFilters');
if (colorFiltersContainer) {
    colorFiltersContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-option')) {
            document.querySelectorAll('#colorFilters .filter-option').forEach(opt => opt.classList.remove('active'));
            e.target.classList.add('add', 'active');
            filterProducts();
        }
    });
}

// فلاتر الأحجام
const sizeFiltersContainer = document.getElementById('sizeFilters');
if (sizeFiltersContainer) {
    sizeFiltersContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-option')) {
            document.querySelectorAll('#sizeFilters .filter-option').forEach(opt => opt.classList.remove('active'));
            e.target.classList.add('active');
            filterProducts();
        }
    });
}

// تشغيل البحث عند الكتابة أو الضغط على زر المكبرة
if (searchInput) {
    searchInput.addEventListener('input', filterProducts);
}
if (searchButton) {
    searchButton.addEventListener('click', (e) => {
        e.preventDefault();
        filterProducts();
    });
}

// ==========================================
// 4. منطق سلة التسوق (إضافة، حذف، تحديث)
// ==========================================

// فتح وقفل السلة
if (cartIcon) cartIcon.addEventListener('click', () => toggleCart(true));
if (closeCart) closeCart.addEventListener('click', () => toggleCart(false));
if (overlay) overlay.addEventListener('click', () => toggleCart(false));

function toggleCart(open) {
    if (open) {
        cartModal.classList.add('active');
        overlay.classList.add('active');
    } else {
        cartModal.classList.remove('active');
        overlay.classList.remove('active');
    }
}

// الاستماع لزرار "أضف إلى السلة" داخل الكروت ديناميكياً
productsGrid.addEventListener('click', (e) => {
    if (e.target.classList.contains('add-to-cart')) {
        e.stopPropagation(); // منع فتح صفحة التفاصيل عند الضغط على زر السلة
        const card = e.target.closest('.product-card');
        const id = card.getAttribute('data-id');
        const title = card.querySelector('.product-title').textContent;
        const price = parseInt(card.getAttribute('data-price'));
        const image = card.querySelector('.product-image').getAttribute('src');

        addToCart({ id, title, price, image });
    }
});

function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
}

function updateCartUI() {
    cartItemsContainer.innerHTML = '';
    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart-message">سلة التسوق فارغة</div>';
    } else {
        cart.forEach(item => {
            total += item.price * item.quantity;
            count += item.quantity;

            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            itemElement.style.display = 'flex';
            itemElement.style.justifyContent = 'space-between';
            itemElement.style.alignItems = 'center';
            itemElement.style.marginBottom = '10px';
            itemElement.innerHTML = `
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${item.image}" width="40" style="border-radius:5px;">
                    <div>
                        <h4 style="margin:0; font-size:14px;">${item.title}</h4>
                        <small>${item.price} ر.س x ${item.quantity}</small>
                    </div>
                </div>
                <button onclick="removeFromCart('${item.id}')" style="background:none; border:none; color:red; cursor:pointer;">✕</button>
            `;
            cartItemsContainer.appendChild(itemElement);
        });
    }

    cartTotalElement.textContent = `${total} ر.س`;
    cartCountElement.textContent = count;
}

// دالة حذف من السلة (مربوطة بالـ window لتشتغل من الـ HTML الديناميكي)
window.removeFromCart = function(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
};

// ==========================================
// 5. فتح صفحة تفاصيل المنتج (عند الضغط على كارت المنتج)
// ==========================================
productsGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.product-card');
    if (card && !e.target.classList.contains('add-to-cart')) {
        const title = card.querySelector('.product-title').textContent;
        const price = card.querySelector('.product-price').textContent;
        const rating = card.querySelector('.product-rating').textContent;
        const imageSrc = card.querySelector('.product-image').getAttribute('src');
        const altText = card.querySelector('.product-image').getAttribute('alt');

        // ملء بيانات صفحة التفاصيل
        document.getElementById('detailTitle').textContent = title;
        document.getElementById('detailPrice').textContent = price;
        document.getElementById('detailRating').textContent = rating;
        document.getElementById('mainImage').setAttribute('src', imageSrc);
        document.getElementById('detailDescription').textContent = altText || "منتج فاخر وعالي الجودة من متجر توليب للزهور.";

        // إخفاء المتجر وإظهار سكشن التفاصيل
        if(heroSection) heroSection.style.display = 'none';
        if(categoriesSection) categoriesSection.style.display = 'none';
        if(filtersSection) filtersSection.style.display = 'none';
        if(productsSection) productsSection.style.display = 'none';
        productDetailSection.classList.add('active');
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});

// زر الرجوع للمتجر من صفحة التفاصيل
if (backButton) {
    backButton.addEventListener('click', () => {
        productDetailSection.classList.remove('active');
        if(heroSection) heroSection.style.display = 'block';
        if(categoriesSection) categoriesSection.style.display = 'block';
        if(filtersSection) filtersSection.style.display = 'grid'; // أو block حسب الـ CSS عندك
        if(productsSection) productsSection.style.display = 'block';
    });
}