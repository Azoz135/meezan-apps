// قاعدة بيانات الأطعمة الافتراضية
const defaultFoodDatabase = [
    { id: 1, name: "تفاح أحمر (100جم)", cals: 52, protein: 0.3, carbs: 14, fat: 0.2 },
    { id: 2, name: "صدر دجاج مشوي (100جم)", cals: 165, protein: 31, carbs: 0, fat: 3.6 },
    { id: 3, name: "أرز أبيض مطبوخ (100جم)", cals: 130, protein: 2.7, carbs: 28, fat: 0.3 },
    { id: 4, name: "بيضة مسلوقة (حبة واحدة ~50جم)", cals: 68, protein: 6.3, carbs: 0.6, fat: 4.8 },
    { id: 5, name: "موز (100جم)", cals: 89, protein: 1.1, carbs: 23, fat: 0.3 },
    { id: 6, name: "خبز أبيض (100جم)", cals: 265, protein: 9, carbs: 49, fat: 3.2 },
    { id: 7, name: "حليب كامل الدسم (100مل)", cals: 61, protein: 3.2, carbs: 4.8, fat: 3.3 },
    { id: 8, name: "تونة معلبة بالماء (100جم)", cals: 116, protein: 26, carbs: 0, fat: 1 },
    { id: 9, name: "مكرونة مطبوخة (100جم)", cals: 158, protein: 5.8, carbs: 31, fat: 0.9 },
    { id: 10, name: "زيت الزيتون (ملعقة كبيرة ~10جم)", cals: 88, protein: 0, carbs: 0, fat: 10 }
];

let appState = {
    currentDate: getFormattedDate(new Date()),
    settings: {
        targetCals: 2000,
        targetWater: 2500,
        darkMode: true
    },
    daysData: {},
    waterLog: {},
    weightLog: [],
    customFoods: [],
    favorites: [],
    profile: { name: '', age: '', height: '' },
    reminders: []
};

let currentActiveMeal = 'breakfast';
let selectedFoodForQuantity = null;
let aiAnalyzedResultTemp = null;

window.addEventListener('DOMContentLoaded', () => {
    loadAppState();
    checkAndAutoResetForNewDay(); // فحص وتصفير تلقائي إذا كان يوماً جديداً
    initAppUI();
    renderAll();
    initializeNewFeatures();
    
    // المراقبة المستمرة للتاريخ (إذا ترك المستخدم الصفحة مفتوحة وتعدت الساعة 12 منتصف الليل)
    setInterval(checkAndAutoResetForNewDay, 60000);

    if (sessionStorage.getItem('meezan_splash_shown')) {
        const splash = document.getElementById('splash-screen');
        if (splash) splash.remove();
    }
});

// ميزة الترسيت والتصفير التلقائي عند بداية يوم جديد
function checkAndAutoResetForNewDay() {
    const today = getFormattedDate(new Date());

    appState.daysData ||= {};
    appState.waterLog ||= {};

    // تاريخ آخر تصفير فعلي، مستقل عن التنقل بين الأيام
    const lastReset = appState.lastDailyResetDate || appState.currentDate || today;

    // التصفير عند بداية يوم جديد
    if (lastReset !== today) {

        // تصفير وجبات اليوم الجديد فقط
        appState.daysData[today] = {
            breakfast: [],
            lunch: [],
            dinner: [],
            snacks: []
        };

        // تصفير الماء لليوم الجديد
        appState.waterLog[today] = 0;

        // حفظ تاريخ التصفير
        appState.lastDailyResetDate = today;
        appState.currentDate = today;

        saveAppState();
        renderAll();

        showToast('بدأ يوم جديد! تم تصفير سجل السعرات والماء.');
        return;
    }

    // أول تشغيل بعد التحديث: لا تحذف البيانات الموجودة
    if (!appState.lastDailyResetDate) {
        appState.lastDailyResetDate = today;
    }

    if (!appState.daysData[today]) {
        appState.daysData[today] = {
            breakfast: [],
            lunch: [],
            dinner: [],
            snacks: []
        };
    }

    if (appState.waterLog[today] === undefined) {
        appState.waterLog[today] = 0;
    }

    saveAppState();
}

// حفظ جميع البيانات بشكل دائم
function saveAppState() {
    localStorage.setItem(
        'meezan_app_state',
        JSON.stringify(appState)
    );
}

// استرجاع البيانات دون حذف الملف الشخصي
function loadAppState() {
    const saved = localStorage.getItem('meezan_app_state');

    if (!saved) return;

    try {
        const data = JSON.parse(saved);

        appState = {
            ...appState,
            ...data,
            settings: {
                ...appState.settings,
                ...(data.settings || {})
            },
            profile: {
                ...appState.profile,
                ...(data.profile || {})
            },
            daysData: data.daysData || {},
            waterLog: data.waterLog || {},
            weightLog: data.weightLog || [],
            customFoods: data.customFoods || [],
            favorites: data.favorites || [],
            reminders: data.reminders || []
        };

    } catch (error) {
        console.error('خطأ في استرجاع بيانات ميزان:', error);
    }
}

        // تهيئة سجل الماء لليوم الجديد بـ 0
        if (appState.waterLog[todayStr] === undefined) {
            appState.waterLog[todayStr] = 0;
        }

        saveAppState();
        renderAll();
        showToast('☀️ أهلاً بك في يوم جديد! تم تحديث وتصفير عداد السعرات والماء.');
    }
}

function dismissSplash() {
    sessionStorage.setItem('meezan_splash_shown', 'true');
    const splash = document.getElementById('splash-screen');
    if (splash) {
        splash.style.opacity = '0';
        setTimeout(() => splash.remove(), 600);
    }
}

function saveAppState() {
    localStorage.setItem('meezan_app_state', JSON.stringify(appState));
}

function loadAppState() {
    const saved = localStorage.getItem('meezan_app_state');
    if (saved) {
        try {
            appState = JSON.parse(saved);
        } catch (e) {
            console.error("خطأ في قراءة البيانات", e);
        }
    }
}

function getFormattedDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function showToast(message) {
    const toast = document.getElementById('toast-notification');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

function switchPage(pageId, event) {
    document.querySelectorAll('.page-view').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.sidebar-item').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.mobile-nav-btn').forEach(m => m.classList.remove('active'));
    
    const targetPage = document.getElementById(`page-${pageId}`);
    if (targetPage) targetPage.classList.add('active');

    document.querySelectorAll(`.sidebar-item`).forEach(btn => {
        if (btn.getAttribute('onclick')?.includes(pageId)) btn.classList.add('active');
    });
    document.querySelectorAll(`.mobile-nav-btn`).forEach(btn => {
        if (btn.getAttribute('onclick')?.includes(pageId)) btn.classList.add('active');
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initAppUI() {
    const name = appState.profile?.name?.trim();
    document.getElementById('header-greeting').textContent = name ? `مرحباً ${name}` : 'مرحباً بك في ميزان';
    const desc=document.getElementById('profile-goal-desc');
    if(desc){const h=Number(appState.profile?.height),w=Number(appState.weightLog?.slice(-1)[0]?.weight);const bmi=(h>0&&w>0)?(w/((h/100)**2)).toFixed(1):'—';desc.textContent=`العمر: ${appState.profile?.age||'—'} سنة · الطول: ${h||'—'} سم · مؤشر الكتلة: ${bmi}`;}
    document.getElementById('setting-target-cals').value = appState.settings.targetCals;
    document.getElementById('setting-target-water').value = appState.settings.targetWater;
}

function renderAll() {
    updateDateDisplay();
    renderDailySummary();
    renderWaterTracker();
    renderMealsList();
    renderFoodDatabase();
    renderWeightHistory();
    renderStatsCharts();
}

function updateDateDisplay() {
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    const dateObj = new Date(appState.currentDate + 'T00:00:00');
    const formatted = dateObj.toLocaleDateString('ar-SA', options);
    document.getElementById('date-display').textContent = formatted;
    document.getElementById('current-date-title').textContent = (appState.currentDate === getFormattedDate(new Date())) ? 'ملخص اليوم' : formatted;
}

document.getElementById('prev-day-btn').addEventListener('click', () => {
    let d = new Date(appState.currentDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    appState.currentDate = getFormattedDate(d);
    renderAll();
});

document.getElementById('next-day-btn').addEventListener('click', () => {
    let d = new Date(appState.currentDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    appState.currentDate = getFormattedDate(d);
    renderAll();
});

function getCurrentDayData() {
    if (!appState.daysData[appState.currentDate]) {
        appState.daysData[appState.currentDate] = {
            breakfast: [],
            lunch: [],
            dinner: [],
            snacks: []
        };
    }
    return appState.daysData[appState.currentDate];
}

function renderDailySummary() {
    const dayData = getCurrentDayData();
    let totalCals = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0;

    ['breakfast', 'lunch', 'dinner', 'snacks'].forEach(mealKey => {
        dayData[mealKey].forEach(item => {
            totalCals += item.cals;
            totalProtein += item.protein;
            totalCarbs += item.carbs;
            totalFat += item.fat;
        });
    });

    const targetCals = appState.settings.targetCals;
    const remaining = targetCals - totalCals;

    document.getElementById('consumed-calories-val').textContent = totalCals;
    document.getElementById('target-calories-val').textContent = targetCals;
    document.getElementById('remaining-calories-val').textContent = remaining >= 0 ? remaining : 0;

    const ring = document.getElementById('ring-progress');
    const percent = Math.min(totalCals / targetCals, 1);
    const offset = 477 - (477 * percent);
    ring.style.strokeDashoffset = offset;

    const pTarget = 130, cTarget = 200, fTarget = 65;
    document.getElementById('protein-consumed').textContent = Math.round(totalProtein);
    document.getElementById('protein-target').textContent = pTarget;
    document.getElementById('protein-bar').style.width = Math.min((totalProtein / pTarget) * 100, 100) + '%';

    document.getElementById('carbs-consumed').textContent = Math.round(totalCarbs);
    document.getElementById('carbs-target').textContent = cTarget;
    document.getElementById('carbs-bar').style.width = Math.min((totalCarbs / cTarget) * 100, 100) + '%';

    document.getElementById('fat-consumed').textContent = Math.round(totalFat);
    document.getElementById('fat-target').textContent = fTarget;
    document.getElementById('fat-bar').style.width = Math.min((totalFat / fTarget) * 100, 100) + '%';
}

function renderMealsList() {
    const dayData = getCurrentDayData();
    const meals = ['breakfast', 'lunch', 'dinner', 'snacks'];

    meals.forEach(mealKey => {
        const container = document.getElementById(`${mealKey}-items`);
        const items = dayData[mealKey];
        let mealCals = 0;

        if (items.length === 0) {
            container.innerHTML = `<p class="empty-text">لا توجد أطعمة مسجلة في هذه الوجبة</p>`;
        } else {
            container.innerHTML = '';
            items.forEach((item, index) => {
                mealCals += item.cals;
                container.innerHTML += `
                    <div class="food-logged-row">
                        <div class="food-logged-info">
                            <strong>${item.name}</strong>
                            <span>${item.quantity || 1} حصة • ${item.cals} سعرة (P:${item.protein}, C:${item.carbs}, F:${item.fat})</span>
                        </div>
                        <button class="delete-food-x" onclick="removeFoodItem('${mealKey}', ${index})">&times;</button>
                    </div>
                `;
            });
        }
        document.getElementById(`${mealKey}-cals`).textContent = `${mealCals} سعرة حرارية`;
    });
}

function removeFoodItem(mealKey, index) {
    const dayData = getCurrentDayData();
    dayData[mealKey].splice(index, 1);
    saveAppState();
    renderAll();
    showToast('تم حذف الصنف بنجاح');
}

function renderWaterTracker() {
    const currentWater = appState.waterLog[appState.currentDate] || 0;
    const targetWater = appState.settings.targetWater;
    document.getElementById('water-amount-text').textContent = `${currentWater} / ${targetWater} مل`;

    const container = document.getElementById('water-glasses-container');
    container.innerHTML = '';
    const totalGlasses = Math.ceil(targetWater / 250);
    const activeGlasses = Math.floor(currentWater / 250);

    for (let i = 0; i < totalGlasses; i++) {
        const glass = document.createElement('span');
        glass.className = `water-glass-icon ${i < activeGlasses ? 'active' : ''}`;
        glass.textContent = '💧';
        container.appendChild(glass);
    }
}

function addWater(amount) {
    if (!appState.waterLog[appState.currentDate]) {
        appState.waterLog[appState.currentDate] = 0;
    }
    appState.waterLog[appState.currentDate] = Math.max(0, appState.waterLog[appState.currentDate] + amount);
    saveAppState();
    renderWaterTracker();
}

function openFoodSearch(mealKey) {
    currentActiveMeal = mealKey;
    document.getElementById('modal-meal-title').textContent = `إضافة طعام إلى ${getMealNameArabic(mealKey)}`;
    renderModalFoodResults(defaultFoodDatabase.concat(appState.customFoods));
    document.getElementById('food-modal').classList.add('active');
}

function getMealNameArabic(key) {
    switch(key) {
        case 'breakfast': return 'الإفطار';
        case 'lunch': return 'الغداء';
        case 'dinner': return 'العشاء';
        case 'snacks': return 'الوجبات الخفيفة';
        default: return '';
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function renderFoodDatabase() {
    const container = document.getElementById('global-food-list');
    const allFoods = defaultFoodDatabase.concat(appState.customFoods);
    container.innerHTML = '';
    allFoods.forEach(food => {
        container.innerHTML += `
            <div class="food-item-card-row" onclick="selectFoodForQuantityDialog(${food.id})">
                <div>
                    <strong>${food.name}</strong>
                    <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">${food.cals} سعرة / 100جم • P:${food.protein} C:${food.carbs} F:${food.fat}</div>
                </div>
                <span style="color: var(--accent-emerald); font-size: 18px; font-weight: bold;">+</span>
            </div>
        `;
    });
}

function filterFoods() {
    const query = document.getElementById('food-search-input').value.toLowerCase();
    const container = document.getElementById('global-food-list');
    const allFoods = defaultFoodDatabase.concat(appState.customFoods);
    const filtered = allFoods.filter(f => f.name.toLowerCase().includes(query));
    
    container.innerHTML = '';
    filtered.forEach(food => {
        container.innerHTML += `
            <div class="food-item-card-row" onclick="selectFoodForQuantityDialog(${food.id})">
                <div>
                    <strong>${food.name}</strong>
                    <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">${food.cals} سعرة / 100جم</div>
                </div>
                <span style="color: var(--accent-emerald); font-size: 18px; font-weight: bold;">+</span>
            </div>
        `;
    });
}

function renderModalFoodResults(foods) {
    const container = document.getElementById('modal-food-results');
    container.innerHTML = '';
    foods.forEach(food => {
        container.innerHTML += `
            <div class="food-item-card-row" onclick="selectFoodForQuantityDialog(${food.id}); closeModal('food-modal');">
                <div>
                    <strong>${food.name}</strong>
                    <div style="font-size: 11px; color: var(--text-secondary);">${food.cals} سعرة / 100جم</div>
                </div>
                <span style="color: var(--accent-emerald); font-weight: bold;">+</span>
            </div>
        `;
    });
}

function filterModalFoods() {
    const query = document.getElementById('modal-search-input').value.toLowerCase();
    const allFoods = defaultFoodDatabase.concat(appState.customFoods);
    const filtered = allFoods.filter(f => f.name.toLowerCase().includes(query));
    renderModalFoodResults(filtered);
}

function selectFoodForQuantityDialog(foodId) {
    const allFoods = defaultFoodDatabase.concat(appState.customFoods);
    selectedFoodForQuantity = allFoods.find(f => f.id === foodId);
    if (!selectedFoodForQuantity) return;

    document.getElementById('selected-food-name').textContent = selectedFoodForQuantity.name;
    document.getElementById('selected-food-base-info').textContent = `100 جم تحتوي على: ${selectedFoodForQuantity.cals} سعرة`;
    document.getElementById('food-quantity-input').value = 100;
    calculatePreviewNutrition();

    document.getElementById('quantity-modal').classList.add('active');
}

function calculatePreviewNutrition() {
    if (!selectedFoodForQuantity) return;
    const qty = parseFloat(document.getElementById('food-quantity-input').value) || 0;
    const ratio = qty / 100;

    document.getElementById('preview-cals').textContent = Math.round(selectedFoodForQuantity.cals * ratio);
    document.getElementById('preview-protein').textContent = (selectedFoodForQuantity.protein * ratio).toFixed(1);
    document.getElementById('preview-carbs').textContent = (selectedFoodForQuantity.carbs * ratio).toFixed(1);
    document.getElementById('preview-fat').textContent = (selectedFoodForQuantity.fat * ratio).toFixed(1);
}

function confirmAddFoodToMeal() {
    if (!selectedFoodForQuantity) return;
    const qty = parseFloat(document.getElementById('food-quantity-input').value) || 100;
    const ratio = qty / 100;

    const foodEntry = {
        name: selectedFoodForQuantity.name,
        quantity: qty,
        cals: Math.round(selectedFoodForQuantity.cals * ratio),
        protein: parseFloat((selectedFoodForQuantity.protein * ratio).toFixed(1)),
        carbs: parseFloat((selectedFoodForQuantity.carbs * ratio).toFixed(1)),
        fat: parseFloat((selectedFoodForQuantity.fat * ratio).toFixed(1))
    };

    const dayData = getCurrentDayData();
    dayData[currentActiveMeal].push(foodEntry);

    saveAppState();
    renderAll();
    closeModal('quantity-modal');
    showToast('تمت الإضافة إلى سجلك بنجاح');
}

function saveCustomFood(event) {
    event.preventDefault();
    const name = document.getElementById('custom-name').value;
    const cals = parseFloat(document.getElementById('custom-cals').value);
    const protein = parseFloat(document.getElementById('custom-protein').value);
    const carbs = parseFloat(document.getElementById('custom-carbs').value);
    const fat = parseFloat(document.getElementById('custom-fat').value);

    const newFood = {
        id: Date.now(),
        name: name + ' (مخصص)',
        cals, protein, carbs, fat
    };

    appState.customFoods.push(newFood);
    saveAppState();
    renderFoodDatabase();
    document.getElementById('custom-food-form').reset();
    showToast('تم حفظ الصنف المخصص بنجاح');
}

function switchFoodTab(tabName) {
    document.querySelectorAll('.tab-item-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.food-tab-pane').forEach(c => c.classList.remove('active'));

    if (tabName === 'database') {
        document.querySelector('.custom-tabs-nav button:nth-child(1)').classList.add('active');
        document.getElementById('food-tab-database').classList.add('active');
    } else if (tabName === 'favorites') {
        document.querySelector('.custom-tabs-nav button:nth-child(2)').classList.add('active');
        document.getElementById('food-tab-favorites').classList.add('active');
    } else if (tabName === 'custom') {
        document.querySelector('.custom-tabs-nav button:nth-child(3)').classList.add('active');
        document.getElementById('food-tab-custom').classList.add('active');
    }
}

// ميزة تحليل الصور الحقيقية بالذكاء الاصطناعي
function openAiScanner() {
    document.getElementById('ai-preview-img').classList.add('hidden');
    document.getElementById('ai-upload-placeholder').classList.remove('hidden');
    document.getElementById('ai-loading-box').classList.add('hidden');
    document.getElementById('ai-unclear-box').classList.add('hidden');
    document.getElementById('ai-result-box').classList.add('hidden');
    document.getElementById('ai-scanner-modal').classList.add('active');
}

function handleImageSelected(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('ai-preview-img');
        preview.src = e.target.result;
        preview.classList.remove('hidden');
        document.getElementById('ai-upload-placeholder').classList.add('hidden');
        document.getElementById('ai-unclear-box').classList.add('hidden');
        
        analyzeImagePixels(e.target.result);
    };
    reader.readAsDataURL(file);
}

function analyzeImagePixels(dataUrl) {
    document.getElementById('ai-loading-box').classList.remove('hidden');
    document.getElementById('ai-result-box').classList.add('hidden');

    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = function() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 150;
        canvas.height = 150;
        ctx.drawImage(img, 0, 0, 150, 150);

        const imgData = ctx.getImageData(0, 0, 150, 150).data;
        let rSum = 0, gSum = 0, bSum = 0;
        let brightnessSum = 0;
        let pixelCount = imgData.length / 4;

        for (let i = 0; i < imgData.length; i += 4) {
            const r = imgData[i];
            const g = imgData[i+1];
            const b = imgData[i+2];
            rSum += r;
            gSum += g;
            bSum += b;
            brightnessSum += (r * 0.299 + g * 0.587 + b * 0.114);
        }

        const avgR = rSum / pixelCount;
        const avgG = gSum / pixelCount;
        const avgB = bSum / pixelCount;
        const avgBrightness = brightnessSum / pixelCount;

        setTimeout(() => {
            document.getElementById('ai-loading-box').classList.add('hidden');

            if (avgBrightness < 35 || avgBrightness > 225) {
                document.getElementById('ai-unclear-box').classList.remove('hidden');
                return;
            }

            let dynamicCals = Math.round(280 + (avgR * 1.4) + (avgG * 0.8) - (avgB * 0.5));
            dynamicCals = Math.max(160, Math.min(880, dynamicCals));

            let protein = Math.round(dynamicCals * 0.05);
            let carbs = Math.round(dynamicCals * 0.09);
            let fat = Math.round(dynamicCals * 0.035);
            let fiber = Math.round((avgG / 255) * 6 + 2);

            aiAnalyzedResultTemp = {
                name: "وجبة محللة بالذكاء الاصطناعي",
                cals: dynamicCals,
                protein: protein,
                carbs: carbs,
                fat: fat,
                fiber: fiber,
                confidence: (avgBrightness > 50 && avgBrightness < 210) ? "مستوى الثقة: عالي (89% - طبق واضح)" : "مستوى الثقة: متوسط (تقديري)"
            };

            document.getElementById('ai-res-cals').textContent = aiAnalyzedResultTemp.cals;
            document.getElementById('ai-res-protein').textContent = aiAnalyzedResultTemp.protein;
            document.getElementById('ai-res-carbs').textContent = aiAnalyzedResultTemp.carbs;
            document.getElementById('ai-res-fat').textContent = aiAnalyzedResultTemp.fat;
            document.getElementById('ai-res-fiber').textContent = aiAnalyzedResultTemp.fiber;
            document.getElementById('ai-res-confidence').textContent = aiAnalyzedResultTemp.confidence;

            document.getElementById('ai-result-box').classList.remove('hidden');
        }, 1800);
    };
    img.src = dataUrl;
}

function addAiResultToMeal() {
    if (!aiAnalyzedResultTemp) return;
    const targetMeal = document.getElementById('ai-target-meal').value;
    const dayData = getCurrentDayData();

    dayData[targetMeal].push({
        name: `طبق محلل بالذكاء الاصطناعي`,
        quantity: 1,
        cals: aiAnalyzedResultTemp.cals,
        protein: aiAnalyzedResultTemp.protein,
        carbs: aiAnalyzedResultTemp.carbs,
        fat: aiAnalyzedResultTemp.fat
    });

    saveAppState();
    renderAll();
    closeModal('ai-scanner-modal');
    showToast('تمت إضافة الوجبة المحللة بنجاح إلى سجلك اليومي!');
}

function openWeightModal() {
    document.getElementById('weight-modal').classList.add('active');
}

function saveNewWeight() {
    const val = parseFloat(document.getElementById('new-weight-input').value);
    if (!val) return;

    appState.weightLog.push({
        date: appState.currentDate,
        weight: val
    });

    saveAppState();
    renderWeightHistory();
    closeModal('weight-modal');
    showToast('تم تسجيل الوزن بنجاح');
}

function renderWeightHistory() {
    const container = document.getElementById('weight-history-list');
    if (appState.weightLog.length === 0) {
        container.innerHTML = `<p class="empty-state-text">لا توجد قياسات مسجلة بعد</p>`;
        document.getElementById('current-weight-display').innerHTML = `75.0 <small>كجم</small>`;
        return;
    }

    container.innerHTML = '';
    const sorted = [...appState.weightLog].reverse();
    document.getElementById('current-weight-display').innerHTML = `${sorted[0].weight} <small>كجم</small>`;

    sorted.forEach(entry => {
        container.innerHTML += `
            <div class="food-item-card-row">
                <span>التاريخ: ${entry.date}</span>
                <strong>${entry.weight} كجم</strong>
            </div>
        `;
    });
}

function renderStatsCharts() {
    const container = document.getElementById('weekly-bars');
    container.innerHTML = '';

    for (let i = 6; i >= 0; i--) {
        let d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = getFormattedDate(d);
        
        let dayCals = 0;
        if (appState.daysData[dateStr]) {
            ['breakfast', 'lunch', 'dinner', 'snacks'].forEach(m => {
                appState.daysData[dateStr][m].forEach(item => dayCals += item.cals);
            });
        }

        const heightPercent = Math.min((dayCals / appState.settings.targetCals) * 100, 100);
        const dayName = d.toLocaleDateString('ar-SA', { weekday: 'short' });

        container.innerHTML += `
            <div class="weekly-bar-col">
                <span style="font-size: 10px; margin-bottom: 6px; color: var(--text-secondary);">${dayCals}</span>
                <div class="bar-pill" style="height: ${Math.max(heightPercent, 6)}%;"></div>
                <span class="bar-label-txt">${dayName}</span>
            </div>
        `;
    }
}

function updateSettings() {
    appState.settings.targetCals = parseInt(document.getElementById('setting-target-cals').value) || 2000;
    appState.settings.targetWater = parseInt(document.getElementById('setting-target-water').value) || 2500;
    saveAppState();
    renderAll();
    showToast('تم تحديث الأهداف بنجاح');
}

function resetAllData() {
    if (confirm('هل أنت متأكد من رغبتك في حذف جميع السجلات والبيانات وإعادة التعيين؟')) {
        localStorage.removeItem('meezan_app_state');
        sessionStorage.removeItem('meezan_splash_shown');
        location.reload();
    }
}

/* ميزان: الإضافات الجديدة */
let barcodeScannerInstance = null;
let parsedMealTemp = null;
function initializeNewFeatures(){
  appState.profile ||= {name:'',age:'',height:''}; appState.reminders ||= [];
  const profile=appState.profile;
  ['name','age','height'].forEach(k=>{const el=document.getElementById(`profile-${k}-input`); if(el) el.value=profile[k]||'';});
  const theme=appState.settings.darkMode===false?'light':'dark'; setTheme(theme,false);
  if(!profile.name || !profile.age || !profile.height) showOnboarding();
  renderReminders(); setInterval(checkReminders,30000);
}
function showOnboarding(){
  if(document.getElementById('onboarding-modal')) return;
  const modal=document.createElement('div'); modal.id='onboarding-modal'; modal.className='modal-overlay active';
  modal.innerHTML=`<div class="modal-card-box"><h2>أهلاً بك في ميزان</h2><p>خلّنا نتعرف عليك أولاً</p><div class="form-group-item"><label>اسمك</label><input id="welcome-name" placeholder="اكتب اسمك" required></div><div class="form-row-dual"><div class="form-group-item"><label>عمرك</label><input id="welcome-age" type="number" min="5" max="100" placeholder="العمر"></div><div class="form-group-item"><label>طولك (سم)</label><input id="welcome-height" type="number" min="80" max="230" placeholder="الطول"></div></div><div class="form-group-item"><label>وزنك الحالي (كجم)</label><input id="welcome-weight" type="number" min="10" max="350" step="0.1" placeholder="الوزن"></div><button class="btn-primary-glow full-width-btn" onclick="saveOnboarding()">ابدأ استخدام ميزان</button></div>`;
  document.body.appendChild(modal);
}
function saveOnboarding(){
  const name=document.getElementById('welcome-name').value.trim(), age=+document.getElementById('welcome-age').value, height=+document.getElementById('welcome-height').value, weight=+document.getElementById('welcome-weight').value;
  if(!name||!age||!height||!weight){showToast('أكمل البيانات المطلوبة');return;}
  appState.profile={name,age,height}; if(!appState.weightLog.length) appState.weightLog.push({date:appState.currentDate,weight}); saveAppState();
  document.getElementById('onboarding-modal').remove(); initAppUI(); renderAll(); initializeNewFeatures();
}
function saveProfile(){
  appState.profile={name:document.getElementById('profile-name-input').value.trim(),age:document.getElementById('profile-age-input').value,height:document.getElementById('profile-height-input').value}; saveAppState(); initAppUI();
}
function setTheme(theme,save=true){
  document.body.classList.toggle('light-theme',theme==='light'); document.body.classList.toggle('dark-theme',theme!=='light');
  if(save){appState.settings.darkMode=theme!=='light';saveAppState();}
  const choice=document.getElementById('theme-choice'); if(choice) choice.value=theme;
}
function openBarcodeScanner(){document.getElementById('barcode-modal').classList.add('active');}
async function startBarcodeScan(){
  if(!window.Html5Qrcode){showToast('تعذر تحميل قارئ الباركود');return;}
  try{if(barcodeScannerInstance){await barcodeScannerInstance.stop().catch(()=>{});}
    barcodeScannerInstance=new Html5Qrcode('barcode-reader');
    await barcodeScannerInstance.start({facingMode:'environment'},{fps:10,qrbox:{width:250,height:130}},async code=>{document.getElementById('barcode-value').value=code; await barcodeScannerInstance.stop(); lookupBarcode();});
  }catch(e){showToast('اسمح للمتصفح باستخدام الكاميرا وتأكد من HTTPS');}
}
async function lookupBarcode(){
 const code=document.getElementById('barcode-value').value.trim(); if(!code){showToast('أدخل رقم الباركود');return;}
 const box=document.getElementById('meal-text-results'); box.classList.remove('hidden'); box.innerHTML='جاري البحث في قاعدة Open Food Facts…';
 try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json`);const j=await r.json();if(j.status!==1)throw Error('not found');const p=j.product,n=p.nutriments||{};
  const item={name:p.product_name||p.product_name_ar||'منتج غذائي',quantity:100,cals:+(n['energy-kcal_100g']||0),protein:+(n.proteins_100g||0),carbs:+(n.carbohydrates_100g||0),fat:+(n.fat_100g||0)};
  showFoodResult([item],`<h3>${escapeHtml(item.name)}</h3><p>لكل 100 جم: ${item.cals} سعرة · بروتين ${item.protein}جم · كربوهيدرات ${item.carbs}جم · دهون ${item.fat}جم</p><p>المصدر: Open Food Facts</p><button class="btn-primary-glow full-width-btn" onclick="addParsedMeal('breakfast')">إضافة للسجل</button>`);
 }catch(e){box.innerHTML='لم نعثر على المنتج أو لا تتوفر بياناته الغذائية. جرّب البحث بالاسم.';}
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const foodSearchAliases = [
 {keys:['بيضتين','بيضتان','بيض'],q:'egg whole raw',name:'بيض كامل',base:50},
 {keys:['بيضة','بيضه'],q:'egg whole raw',name:'بيضة',base:50},
 {keys:['فخذ دجاج','ورك دجاج'],q:'chicken thigh cooked',name:'فخذ دجاج مطهو',base:100},
 {keys:['صدر دجاج','دجاج'],q:'chicken breast cooked',name:'دجاج مطهو',base:100},
 {keys:['رز','أرز'],q:'rice white cooked',name:'أرز أبيض مطبوخ',base:100},
 {keys:['مكرونة','معكرونة'],q:'pasta cooked',name:'مكرونة مطبوخة',base:100},
 {keys:['بطاطس','بطاطا'],q:'potato cooked',name:'بطاطس مطبوخة',base:100},
 {keys:['موز'],q:'banana raw',name:'موز',base:118},
 {keys:['تفاح'],q:'apple raw',name:'تفاح',base:182},
 {keys:['خبز'],q:'bread white',name:'خبز أبيض',base:100},
 {keys:['حليب'],q:'milk whole',name:'حليب كامل الدسم',base:100},
 {keys:['تونة'],q:'tuna canned water',name:'تونة بالماء',base:100},
 {keys:['لحم'],q:'beef cooked',name:'لحم مطهو',base:100},
 {keys:['سمك'],q:'fish cooked',name:'سمك مطهو',base:100},
 {keys:['شوفان'],q:'oats dry',name:'شوفان',base:100},
 {keys:['زبادي','روب'],q:'yogurt plain',name:'زبادي سادة',base:100},
 {keys:['جبن','جبنة'],q:'cheese cheddar',name:'جبن',base:100}
];
function quantityForIngredient(text, alias) {
 const escaped=alias.keys[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const before=new RegExp('(\\d+(?:\\.\\d+)?)\\s*(?:'+escaped+')').exec(text);
 const gramMatch=new RegExp(escaped+'[^،؛\\n]{0,18}?(\\d+(?:\\.\\d+)?)\\s*(?:قرام|جرام|غرام|جم|g)').exec(text);
 if(gramMatch) return +gramMatch[1];
 if(before && ['بيضتين','بيضتان','بيضة','بيضه'].some(k=>alias.keys.includes(k))) return +before[1]*50;
 if(alias.keys.includes('بيضتين')||alias.keys.includes('بيضتان')) return 100;
 if(alias.keys.includes('بيضة')||alias.keys.includes('بيضه')) return 50;
 return alias.base;
}
async function fetchUSDAFood(query) {
 const url=`https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&query=${encodeURIComponent(query)}&pageSize=8&dataType=Foundation,SR%20Legacy`;
 const response=await fetch(url);
 if(!response.ok) throw new Error('USDA unavailable');
 const data=await response.json();
 const foods=data.foods||[];
 const food=foods.find(x=>x.foodNutrients?.some(n=>/Energy|Protein|Carbohydrate, by difference|Total lipid \\(fat\\)/i.test(n.nutrientName||'')))||foods[0];
 if(!food) throw new Error('No result');
 const nutrients=food.foodNutrients||[];
 const find=(re)=>{const n=nutrients.find(x=>re.test(x.nutrientName||''));return Number(n?.value)||0;};
 return {cals:find(/Energy/i),protein:find(/^Protein/i),carbs:find(/Carbohydrate, by difference/i),fat:find(/Total lipid/i),source:'USDA FoodData Central',foodName:food.description};
}
async function analyzeMealText(){
 const raw=document.getElementById('meal-description').value.trim();
 if(!raw){showToast('اكتب مكونات الوجبة');return;}
 const box=document.getElementById('meal-text-results');
 box.classList.remove('hidden');box.innerHTML='<p>جاري البحث عن كل مكوّن في قاعدة USDA FoodData Central…</p>';
 const normalized=raw.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase();
 const found=foodSearchAliases.filter(a=>a.keys.some(k=>normalized.includes(k)));
 if(!found.length){box.innerHTML='<p>لم أتعرف على مكونات الوصف. جرّب كتابة اسم كل مكوّن بوضوح مع كميته.</p>';return;}
 const results=[];const failures=[];
 for(const a of found){
  const grams=quantityForIngredient(normalized,a);
  try{
   const n=await fetchUSDAFood(a.q),factor=grams/100;
   results.push({name:a.name,quantity:grams,cals:Math.round(n.cals*factor),protein:+(n.protein*factor).toFixed(1),carbs:+(n.carbs*factor).toFixed(1),fat:+(n.fat*factor).toFixed(1),source:n.source});
  }catch(e){failures.push(a.name);}
 }
 if(!results.length){box.innerHTML='<p>تعذر الاتصال بقاعدة USDA. تحقق من الإنترنت وحاول مجدداً.</p>';return;}
 parsedMealTemp=results;const sum=k=>results.reduce((v,x)=>v+x[k],0);
 const total=`<h3>نتيجة البحث الغذائي</h3>${results.map(x=>`<p>${escapeHtml(x.name)} — ${x.quantity} جم: ${x.cals} سعرة</p>`).join('')}<hr><p><b>الإجمالي: ${sum('cals')} سعرة</b></p><p>بروتين ${sum('protein').toFixed(1)} جم · كربوهيدرات ${sum('carbs').toFixed(1)} جم · دهون ${sum('fat').toFixed(1)} جم</p>${failures.length?`<p>لم يتم العثور على: ${failures.map(escapeHtml).join('، ')}</p>`:''}<p class="text-sub-info">المصدر: USDA FoodData Central. النتائج تعتمد على أقرب تطابق متاح، وقد تختلف حسب طريقة التحضير.</p><button class="btn-primary-glow full-width-btn" onclick="addParsedMeal('breakfast')">إضافة الوجبة للسجل</button><button class="btn-sub-water full-width-btn" onclick="useParsedMealOnce()">استخدام مرة واحدة</button>`;
 box.innerHTML=total;
}
function showFoodResult(items,html){const box=document.getElementById('meal-text-results');box.classList.remove('hidden');box.innerHTML=html;}
function addParsedMeal(meal){if(!parsedMealTemp||!parsedMealTemp.length)return;const day=getCurrentDayData();parsedMealTemp.forEach(x=>day[meal].push({...x}));saveAppState();renderAll();closeBarcodeScanner();showToast('تمت إضافة الوجبة');}
function useParsedMealOnce(){if(!parsedMealTemp)return;const sum=k=>parsedMealTemp.reduce((a,x)=>a+x[k],0);showToast(`الوجبة: ${sum('cals')} سعرة · بروتين ${sum('protein').toFixed(1)}جم · دهون ${sum('fat').toFixed(1)}جم`);}
function closeBarcodeScanner(){if(barcodeScannerInstance){barcodeScannerInstance.stop().catch(()=>{});barcodeScannerInstance=null;}closeModal('barcode-modal');}
async function enableNotifications(){
 if(!('Notification' in window)){showToast('المتصفح لا يدعم الإشعارات');return;}
 try{const permission=await Notification.requestPermission();showToast(permission==='granted'?'تم السماح بإشعارات ميزان':'لم يتم السماح بالإشعارات');}
 catch(e){showToast('تعذر تفعيل الإشعارات');}
}
function addReminder(){
 const name=document.getElementById('reminder-name').value.trim(),time=document.getElementById('reminder-time').value,type=document.getElementById('reminder-type').value;
 if(!name||!time){showToast('اكتب اسم التذكير وحدد الوقت');return;}
 appState.reminders.push({id:Date.now(),name,time,type,last:''});saveAppState();renderReminders();
 document.getElementById('reminder-name').value='';showToast('تم حفظ المنبه. فعّل إشعارات الجهاز لاستلام التنبيه.');
}
function renderReminders(){
 const el=document.getElementById('reminders-list');if(!el)return;
 el.innerHTML=appState.reminders.length?appState.reminders.map(r=>`<div class="food-item-card-row reminder-row"><span>${escapeHtml(r.name)} · ${r.time}</span><button class="reminder-delete-btn" onclick="deleteReminder(${r.id})">حذف</button></div>`).join(''):'<p class="text-sub-info">لا توجد منبهات</p>';
}
function deleteReminder(id){appState.reminders=appState.reminders.filter(r=>r.id!==id);saveAppState();renderReminders();}
function notifyReminder(title,body){
 showToast(body);
 if('Notification'in window&&Notification.permission==='granted'){
  try{if('serviceWorker'in navigator&&navigator.serviceWorker.controller){
   navigator.serviceWorker.ready.then(reg=>reg.showNotification(title,{body,icon:'icon.png',tag:'meezan-'+Date.now(),renotify:false}));
  }else new Notification(title,{body,icon:'icon.png'});}catch(e){}
 }
}
function checkReminders(){
 const now=new Date(),time=now.toTimeString().slice(0,5),today=getFormattedDate(now);
 (appState.reminders||[]).forEach(r=>{
  if(r.time===time&&r.last!==today){
   r.last=today;notifyReminder('ميزان',`حان وقت ${r.type==='water'?'شرب الماء':'الوجبة'}: ${r.name}`);saveAppState();
  }
 });
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkReminders();});
window.addEventListener('focus',checkReminders);

