// ========================================
// API CONFIGURATION FOR FRONTEND
// ========================================

/**
 * تحديد عنوان API URL حسب بيئة التطبيق
 * - في المحلي: استخدم localhost:3000
 * - في الإنتاج: استخدم عنوان السيرفر الفعلي
 */

function getApiUrl() {
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;

    // التطوير المحلي
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:3000/api';
    }

    // البيئة الإنتاجية - استخدم نفس النطاق
    // إذا كان الموقع على https، استخدم https للـ API
    if (protocol === 'https:') {
        return `${protocol}//${hostname}/api`;
    }

    // الإنتاج العام
    return `http://${hostname}:3000/api`;
}

// تصدير API_URL لاستخدامه في script.js و admin.js
window.API_URL = getApiUrl();

// Log للتحقق من القيمة
console.log('🔗 Frontend API_URL:', window.API_URL);

// ========================================
// ENVIRONMENT DETECTION
// ========================================

window.ENV = {
    isDevelopment: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1',
    isProduction: !window.location.hostname.includes('localhost'),
    apiUrl: window.API_URL
};

console.log('🌍 Environment:', window.ENV.isDevelopment ? 'Development' : 'Production');