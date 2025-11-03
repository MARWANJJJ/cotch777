// ========================================
// API_URL - تحديد محلي مباشرة
// ========================================
const API_URL = 'http://localhost:3000/api';
console.log('🔗 API_URL:', API_URL);

/* ========================================
   PACKAGES DATA
   ======================================== */
const packages = [
    {
        id: 'vip',
        name: 'باقة المتابعة اليومية <span style="color: #FFD700; font-weight: 700;">VIP</span>',
        basePrice: 2199,
        originalPrice: 5599,
        duration: '3 شهور',
        isPopular: false,
        features: [
            'أنظمة غذائية مخصصة بناء على هدفك',
            'اختيار الأكلات المفضلة مع أكثر من بديل',
            'تغيير النظام كل 10 أيام أو أسبوعين حسب النتائج',
            'متابعة يومية على الواتساب',
            'دعم شامل ورد على جميع الأسئلة خلال 24 ساعة',
            'جدول تدريبي كامل مخصص لك',
            'فيديوهات شرح لكل تمرينة'
        ]
    },
    {
        id: 'weekly',
        name: 'باقة المتابعة الأسبوعية',
        basePrice: 1499,
        originalPrice: 3799,
        duration: '3 شهور',
        isPopular: true,
        features: [
            'أنظمة غذائية مخصصة بناء على هدفك',
            'اختيار الأكلات المفضلة مع أكثر من بديل',
            'تغيير النظام كل 15 يوم',
            'متابعة أسبوعية على الواتساب',
            'رد على الأسئلة في نهاية كل أسبوع',
            'جدول تدريبي كامل مخصص لك',
            'فيديوهات شرح لكل تمرينة'
        ]
    },
    {
        id: 'monthly',
        name: 'باقة المتابعة الشهرية',
        basePrice: 999,
        originalPrice: 2999,
        duration: '3 شهور',
        isPopular: false,
        features: [
            'أنظمة غذائية مخصصة بناء على هدفك',
            'اختيار الأكلات المفضلة مع أكثر من بديل',
            'تغيير النظام كل 30 يوم',
            'متابعة شهرية على الواتساب',
            'رد على الأسئلة في نهاية كل شهر',
            'جدول تدريبي كامل مخصص لك',
            'فيديوهات شرح لكل تمرينة'
        ]
    },
    {
        id: 'nutrition',
        name: 'باقة النظام الغذائي فقط',
        basePrice: 599,
        originalPrice: 1499,
        duration: 'شهر واحد',
        isPopular: false,
        features: [
            'نظام غذائي مخصص بناء على هدفك',
            'اختيار الأكلات المفضلة مع بدائل متعددة',
            'شرح كامل للسعرات الحرارية والعناصر الغذائية',
            'نصائح غذائية مفيدة',
            'قائمة شراء الأطعمة المطلوبة',
            'رسالة واحدة متابعة في نهاية الشهر'
        ]
    }
];

/* ========================================
   UTILITY FUNCTIONS
   ======================================== */
const Utils = {
    discount(base, orig) {
        return Math.round(((orig - base) / orig) * 100);
    },

    async fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    },

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            alert('✅ تم نسخ الرقم');
        }).catch(() => {
            alert('❌ فشل النسخ');
        });
    }
};

// ✅ عرض رسالة خطأ
function showError(message) {
  const errorEl = document.getElementById('error');
  const successEl = document.getElementById('success');
  if (successEl) successEl.classList.remove('show');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add('show');
    console.error('❌ خطأ:', message);
  }
}

// ✅ إخفاء رسالة الخطأ
function hideError() {
  const errorEl = document.getElementById('error');
  if (errorEl) {
    errorEl.classList.remove('show');
    errorEl.textContent = '';
  }
}

// ✅ عرض رسالة نجاح
function showSuccess(message) {
  const successEl = document.getElementById('success');
  if (successEl) {
    successEl.textContent = message || '✓ تم الإرسال بنجاح!';
    successEl.classList.add('show');
    console.log('✅ نجاح:', message);
  }
}

// ✅ حالة التحميل للزر
function setButtonLoading(isLoading) {
  const btn = document.querySelector('.submit-btn');
  if (!btn) return;

  if (isLoading) {
    btn.classList.add('loading');
    btn.disabled = true;
    btn.textContent = '⏳ جاري الإرسال...';
  } else {
    btn.classList.remove('loading');
    btn.disabled = false;
    btn.textContent = 'تأكيد الاشتراك';
  }
}

/* ========================================
   MODAL MANAGEMENT
   ======================================== */
const Modal = {
  element: null,

  init() {
    this.element = document.getElementById('modal');
    if (!this.element) {
      console.error('❌ Modal element not found');
      return;
    }
    this.element.addEventListener('click', (e) => {
      if (e.target.id === 'modal') this.close();
    });
  },

  open(pkgId, pkgName, price) {
    if (!this.element) return;

    hideError();
    setButtonLoading(false);
    const successEl = document.getElementById('success');
    if (successEl) successEl.classList.remove('show');

    document.getElementById('modalPkg').textContent = pkgName;
    document.getElementById('modalPrice').textContent = price;

    const form = document.getElementById('form');
    if (form) form.reset();

    this.element.classList.add('active');
    console.log('🔓 تم فتح النموذج:', pkgName);
  },

  close() {
    if (!this.element) return;

    hideError();
    setButtonLoading(false);
    const successEl = document.getElementById('success');
    if (successEl) successEl.classList.remove('show');

    this.element.classList.remove('active');
    console.log('🔒 تم إغلاق النموذج');
  }
};

/* ========================================
   RENDER PACKAGES
   ======================================== */
function renderPackages() {
    const grid = document.getElementById('grid');
    if (!grid) {
        console.warn('⚠️ Grid element not found');
        return;
    }

    console.log('📦 Rendering packages...');
    let html = '';
    packages.forEach(p => {
        const d = Utils.discount(p.basePrice, p.originalPrice);
        html += `
            <div class="package-card ${p.isPopular ? 'popular' : ''}">
                <div class="package-header">
                    <div class="package-name" style="color: white;">${p.name}</div>
                    <div class="package-duration">${p.duration}</div>
                </div>
                <div class="package-price">
                    <div style="margin-bottom: 0.75rem;">
                        <span class="base-price">${p.basePrice}</span>
                        <span style="color: #666;"> ج.م</span>
                    </div>
                    <div>
                        <span class="original-price">${p.originalPrice} ج.م</span>
                        <span class="discount">-${d}%</span>
                    </div>
                </div>
                <div class="package-features">
                    <ul class="features-list">
                        ${p.features.map(f => `<li>${f}</li>`).join('')}
                    </ul>
                    <button type="button" class="package-btn" onclick="window.openModal('${p.id}', '${p.name.replace(/<[^>]*>/g, '')}', ${p.basePrice})">🛒 اشترك الآن</button>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;
    console.log('✅ Packages rendered successfully');
}

/* ========================================
   FORM SUBMISSION - FIXED VERSION ✅
   ======================================== */
async function submitForm(e) {
  // ✅ منع جميع السلوكيات الافتراضية
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  
  console.log('📝 بدء إرسال النموذج...');

  const form = document.getElementById('form');
  if (!form) {
    showError('❌ النموذج غير موجود');
    return false;
  }

  const formData = new FormData(form);

  const name = formData.get('name')?.trim();
  const phone = formData.get('phone')?.trim();
  const email = formData.get('email')?.trim();
  const weight = formData.get('weight')?.trim();
  const height = formData.get('height')?.trim();
  const goal = formData.get('goal')?.trim();
  const image_body = formData.get('image_body');
  const image_payment = formData.get('image_payment');
  const work_study_nature = formData.get('work_study_nature')?.trim();
  const training_days = formData.get('training_days')?.trim();
  const diseases_allergies = formData.get('diseases_allergies')?.trim();
  const image_inbody = formData.get('image_inbody');

  const pkg = document.getElementById('modalPkg')?.textContent;
  const price = document.getElementById('modalPrice')?.textContent;

  hideError();
  setButtonLoading(true);

  // التحقق من البيانات المطلوبة
  if (!name || !phone || !pkg || !price) {
    setButtonLoading(false);
    showError('❌ الرجاء ملء جميع البيانات المطلوبة (الاسم، الهاتف)');
    return false;
  }

  if (!image_body || image_body.size === 0) {
    setButtonLoading(false);
    showError('❌ الرجاء رفع صورة الجسم');
    return false;
  }

  if (!image_payment || image_payment.size === 0) {
    setButtonLoading(false);
    showError('❌ الرجاء رفع صورة إثبات التحويل');
    return false;
  }

  try {
    console.log('📤 تحويل الصور إلى Base64...');
    let imageBodyBase64 = null;
    let imagePaymentBase64 = null;
    let imageInbodyBase64 = null;

    if (image_body && image_body.size > 0) {
      imageBodyBase64 = await Utils.fileToBase64(image_body);
      console.log('✅ تم تحويل صورة الجسم');
    }
    if (image_payment && image_payment.size > 0) {
      imagePaymentBase64 = await Utils.fileToBase64(image_payment);
      console.log('✅ تم تحويل صورة التحويل');
    }
    if (image_inbody && image_inbody.size > 0) {
      imageInbodyBase64 = await Utils.fileToBase64(image_inbody);
      console.log('✅ تم تحويل صورة InBody');
    }

    const payload = {
      name,
      phone,
      email: email || null,
      package: pkg,
      price: parseFloat(price),
      goal: goal || null,
      weight: weight ? parseFloat(weight) : null,
      height: height ? parseInt(height) : null,
      work_study_nature: work_study_nature || null,
      training_days: training_days || null,
      diseases_allergies: diseases_allergies || null,
      image_body: imageBodyBase64,
      image_payment: imagePaymentBase64,
      image_inbody: imageInbodyBase64
    };

    console.log('📤 إرسال البيانات إلى:', API_URL + '/orders');
    console.log('📊 البيانات المرسلة:', {
      name: payload.name,
      phone: payload.phone,
      package: payload.package,
      price: payload.price
    });

    const response = await fetch(API_URL + '/orders', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    console.log('📨 حالة الاستجابة:', response.status);

    if (response.ok) {
      const data = await response.json();
      console.log('✅ تم استقبال الطلب بنجاح من السيرفر:', data);
      
      setButtonLoading(false);
      showSuccess('✓ تم تأكيد اشتراكك بنجاح! سيتم التواصل معك قريباً');

      // تنظيف النموذج
      form.reset();

      // إغلاق النموذج بعد تأخير
      setTimeout(() => {
        Modal.close();
        const successEl = document.getElementById('success');
        if (successEl) successEl.classList.remove('show');
      }, 2500);

    } else {
      setButtonLoading(false);
      const errorData = await response.json().catch(() => ({}));
      
      console.error('❌ خطأ من السيرفر:', {
        status: response.status,
        error: errorData
      });

      if (response.status === 400) {
        showError('❌ البيانات المدخلة غير صحيحة. تحقق من جميع الحقول.');
      } else if (response.status === 500) {
        showError('❌ خطأ في السيرفر. حاول مرة أخرى لاحقاً.');
      } else {
        showError('❌ حدث خطأ: ' + (errorData.error || 'خطأ غير معروف.'));
      }
    }
  } catch (error) {
    setButtonLoading(false);
    console.error('❌ خطأ في الاتصال:', error);
    showError('❌ فشل الاتصال بالسيرفر.\n\nتأكد من:\n• السيرفر شغال على http://localhost:3000\n• الإنترنت متصل\n• لا توجد مشاكل في الـ CORS');
  }
  
  // ✅ عودة صريحة - مهمة جداً
  return false;
}

/* ========================================
   UI INTERACTIONS
   ======================================== */
const UI = {
    toggleFAQ(element) {
        const faqItem = element.closest('.faq-item');
        if (faqItem) {
            faqItem.classList.toggle('active');
        }
    },

    toggleNav() {
        const navLinks = document.getElementById('navLinks');
        if (navLinks) {
            navLinks.classList.toggle('active');
        }
    },

    closeNav() {
        const navLinks = document.getElementById('navLinks');
        if (navLinks) {
            navLinks.classList.remove('active');
        }
    },

    initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                }
                return false;
            });
        });
    },

    initHeaderScroll() {
        let lastScrollTop = 0;
        const header = document.querySelector('header');

        if (!header) return;

        window.addEventListener('scroll', () => {
            let currentScroll = window.pageYOffset || document.documentElement.scrollTop;

            if (currentScroll > lastScrollTop && currentScroll > 100) {
                header.classList.remove('show');
                header.classList.add('hide');
            } else {
                header.classList.remove('hide');
                header.classList.add('show');
            }

            lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
        }, false);
    }
};

/* ========================================
   GLOBAL FUNCTIONS FOR ONCLICK HANDLERS
   ======================================== */
window.openModal = (pkgId, pkgName, price) => {
  console.log('🔐 فتح النموذج للباقة:', pkgName);
  Modal.open(pkgId, pkgName, price);
};

window.closeModal = () => Modal.close();

window.toggleFAQ = (el) => UI.toggleFAQ(el);

window.toggleNav = () => UI.toggleNav();

window.closeNav = () => UI.closeNav();

window.copy = () => Utils.copyToClipboard('01270247394');

window.submitForm = (e) => {
  return submitForm(e);
};

/* ========================================
   INITIALIZATION
   ======================================== */
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 جاري تحميل الصفحة...');
    Modal.init();
    renderPackages();
    UI.initSmoothScroll();
    UI.initHeaderScroll();
    console.log('✅ تم تهيئة التطبيق بنجاح');
    
    // اختبار الاتصال بالسيرفر
    fetch(API_URL + '/health')
      .then(r => r.json())
      .then(d => console.log('🟢 السيرفر متصل:', d.status))
      .catch(e => console.warn('🔴 لا يمكن الوصول للسيرفر:', e.message));
});