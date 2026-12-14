import React, { useState, useEffect, useMemo } from 'react';
import {
  Flame,
  Footprints,
  Droplets,
  Plus,
  Search,
  ScanLine,
  ChevronLeft,
  ChevronRight,
  Trash2,
  X,
  Utensils,
  BarChart3,
  Settings,
  Coffee,
  Sun,
  Moon,
  Cookie,
  Check,
  Sparkles,
  BookOpen,
  Clock,
  Heart,
} from 'lucide-react';
import {
  UnitType,
  MealType,
  ProductItem,
  FoodLogEntry,
  DailyActivity,
  UserGoals,
  UNIT_LABELS,
  MEAL_LABELS,
} from './types';
import {
  BUILTIN_PRODUCTS,
  calculateNutrition,
  searchOnlineProducts,
  fetchProductByBarcode,
} from './foodApi';
import { ScannerModal } from './ScannerModal';
import { RECIPES_LIST, RecipeItem } from './recipesData';

const STORAGE_KEYS = {
  LOGS: 'mfit_logs_v1',
  ACTIVITY: 'mfit_activity_v1',
  GOALS: 'mfit_goals_v1',
  CUSTOM_PRODUCTS: 'mfit_custom_products_v1',
  CUSTOM_RECIPES: 'mfit_custom_recipes_v1',
  FAVORITE_RECIPES: 'mfit_fav_recipes_v1',
};

const DEFAULT_GOALS: UserGoals = {
  calories: 2200,
  protein: 150,
  fat: 70,
  carbs: 230,
  steps: 10000,
  waterMl: 2500,
  weightKg: 75,
};

const COOKING_FILTERS = ['Все', 'Варёное', 'Жареное', 'Запечённое', 'Копчёное', 'Сушёное', 'Сырая'];

function getTodayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftDate(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + delta);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

function formatRuDate(dateStr: string): string {
  const today = getTodayStr();
  if (dateStr === today) return 'Сегодня';
  if (dateStr === shiftDate(today, -1)) return 'Вчера';
  if (dateStr === shiftDate(today, 1)) return 'Завтра';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y.slice(2)}`;
}

export default function App() {
  const [tab, setTab] = useState<'diary' | 'recipes' | 'stats' | 'settings'>('diary');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayStr());

  const [logs, setLogs] = useState<FoodLogEntry[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGS) || '[]');
    } catch {
      return [];
    }
  });

  const [activities, setActivities] = useState<Record<string, DailyActivity>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITY) || '{}');
    } catch {
      return {};
    }
  });

  const [goals, setGoals] = useState<UserGoals>(() => {
    try {
      return { ...DEFAULT_GOALS, ...JSON.parse(localStorage.getItem(STORAGE_KEYS.GOALS) || '{}') };
    } catch {
      return DEFAULT_GOALS;
    }
  });

  const [customProducts, setCustomProducts] = useState<ProductItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_PRODUCTS) || '[]');
    } catch {
      return [];
    }
  });

  const [customRecipes, setCustomRecipes] = useState<RecipeItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_RECIPES) || '[]');
    } catch {
      return [];
    }
  });

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITE_RECIPES) || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_PRODUCTS, JSON.stringify(customProducts));
  }, [customProducts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_RECIPES, JSON.stringify(customRecipes));
  }, [customRecipes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FAVORITE_RECIPES, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  };

  // Поиск и модальные окна еды
  const [searchOpen, setSearchOpen] = useState(false);
  const [targetMeal, setTargetMeal] = useState<MealType>('breakfast');
  const [searchQuery, setSearchQuery] = useState('');
  const [cookingFilter, setCookingFilter] = useState('Все');
  const [onlineResults, setOnlineResults] = useState<ProductItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Выбор граммовки
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [amountInput, setAmountInput] = useState('100');
  const [unitInput, setUnitInput] = useState<UnitType>('g');
  const [pieceWeightInput, setPieceWeightInput] = useState('100');
  const [tbspWeightInput, setTbspWeightInput] = useState('15');

  // Сканер и создание продукта
  const [scannerOpen, setScannerOpen] = useState(false);
  const [barcodeLoading, setBarcodeLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdBrand, setNewProdBrand] = useState('');
  const [newProdKcal, setNewProdKcal] = useState('');
  const [newProdProt, setNewProdProt] = useState('');
  const [newProdFat, setNewProdFat] = useState('');
  const [newProdCarb, setNewProdCarb] = useState('');
  const [newProdPieceW, setNewProdPieceW] = useState('100');

  // Шагомер ручной ввод
  const [stepsModalOpen, setStepsModalOpen] = useState(false);
  const [manualStepsInput, setManualStepsInput] = useState('');

  // Рецепты
  const [recipeCat, setRecipeCat] = useState<'all' | 'favorites' | MealType>('all');
  const [recipeSearch, setRecipeSearch] = useState('');
  const [openedRecipe, setOpenedRecipe] = useState<RecipeItem | null>(null);
  const [recipeGramsInput, setRecipeGramsInput] = useState('300');
  const [recipeTargetMeal, setRecipeTargetMeal] = useState<MealType>('lunch');

  // Создание своего рецепта
  const [createRecipeOpen, setCreateRecipeOpen] = useState(false);
  const [newRecTitle, setNewRecTitle] = useState('');
  const [newRecCat, setNewRecCat] = useState<MealType>('lunch');
  const [newRecTime, setNewRecTime] = useState('20');
  const [newRecPortion, setNewRecPortion] = useState('300');
  const [newRecKcal, setNewRecKcal] = useState('');
  const [newRecProt, setNewRecProt] = useState('');
  const [newRecFat, setNewRecFat] = useState('');
  const [newRecCarb, setNewRecCarb] = useState('');
  const [newRecIngredients, setNewRecIngredients] = useState('');
  const [newRecSteps, setNewRecSteps] = useState('');

  // Онлайн-поиск с задержкой
  useEffect(() => {
    if (!searchOpen) return;
    const q = searchQuery.trim();
    if (q.length < 2) {
      setOnlineResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      const res = await searchOnlineProducts(q);
      setOnlineResults(res);
      setIsSearching(false);
    }, 450);

    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const dayLogs = useMemo(
    () => logs.filter((item) => item.date === selectedDate),
    [logs, selectedDate]
  );

  const dayTotals = useMemo(() => {
    return dayLogs.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calories,
        protein: Math.round((acc.protein + item.protein) * 10) / 10,
        fat: Math.round((acc.fat + item.fat) * 10) / 10,
        carbs: Math.round((acc.carbs + item.carbs) * 10) / 10,
      }),
      { calories: 0, protein: 0, fat: 0, carbs: 0 }
    );
  }, [dayLogs]);

  const currentActivity: DailyActivity = activities[selectedDate] || {
    date: selectedDate,
    steps: 0,
    waterMl: 0,
  };

  const burnedKcal = Math.round(currentActivity.steps * 0.04 * (goals.weightKg / 70));
  const remainingKcal = goals.calories + burnedKcal - dayTotals.calories;
  const totalBudget = Math.max(1, goals.calories + burnedKcal);
  const progressRatio = Math.min(1, dayTotals.calories / totalBudget);

  const ringRadius = 60;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressRatio);

  const updateSteps = (delta: number) => {
    setActivities((prev) => {
      const cur = prev[selectedDate] || { date: selectedDate, steps: 0, waterMl: 0 };
      return {
        ...prev,
        [selectedDate]: { ...cur, steps: Math.max(0, cur.steps + delta) },
      };
    });
  };

  const setExactSteps = (val: number) => {
    setActivities((prev) => {
      const cur = prev[selectedDate] || { date: selectedDate, steps: 0, waterMl: 0 };
      return {
        ...prev,
        [selectedDate]: { ...cur, steps: Math.max(0, Math.round(val)) },
      };
    });
  };

  const updateWater = (deltaMl: number) => {
    setActivities((prev) => {
      const cur = prev[selectedDate] || { date: selectedDate, steps: 0, waterMl: 0 };
      return {
        ...prev,
        [selectedDate]: { ...cur, waterMl: Math.max(0, cur.waterMl + deltaMl) },
      };
    });
  };

  const openSearchForMeal = (meal: MealType) => {
    setTargetMeal(meal);
    setSearchQuery('');
    setCookingFilter('Все');
    setOnlineResults([]);
    setSearchOpen(true);
  };

  const selectProductForPortion = (prod: ProductItem) => {
    setActiveProduct(prod);
    setUnitInput('g');
    setAmountInput('100');
    setPieceWeightInput(String(prod.pieceWeight || 100));
    setTbspWeightInput(String(prod.tbspWeight || 15));
  };

  const handleUnitChange = (u: UnitType) => {
    setUnitInput(u);
    if (u === 'g' || u === 'ml') setAmountInput('100');
    if (u === 'kg' || u === 'l') setAmountInput('0.5');
    if (u === 'pcs' || u === 'tbsp') setAmountInput('1');
  };

  const previewCalc = useMemo(() => {
    if (!activeProduct) return null;
    const amt = Math.max(0, parseFloat(amountInput.replace(',', '.')) || 0);
    const pw = Math.max(1, parseFloat(pieceWeightInput) || 100);
    const tw = Math.max(1, parseFloat(tbspWeightInput) || 15);
    return calculateNutrition(activeProduct, amt, unitInput, pw, tw);
  }, [activeProduct, amountInput, unitInput, pieceWeightInput, tbspWeightInput]);

  const confirmAddFood = () => {
    if (!activeProduct || !previewCalc) return;
    const amt = Math.max(0, parseFloat(amountInput.replace(',', '.')) || 0);
    if (amt <= 0) return;

    const entry: FoodLogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: selectedDate,
      meal: targetMeal,
      productName: activeProduct.name,
      brand: activeProduct.brand,
      amount: amt,
      unit: unitInput,
      gramsEquivalent: previewCalc.gramsEquivalent,
      calories: previewCalc.calories,
      protein: previewCalc.protein,
      fat: previewCalc.fat,
      carbs: previewCalc.carbs,
      createdAt: Date.now(),
    };

    setLogs((prev) => [entry, ...prev]);
    setActiveProduct(null);
    setSearchOpen(false);
  };

  const deleteEntry = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleBarcodeDetected = async (code: string) => {
    setScannerOpen(false);
    setBarcodeLoading(true);
    setSearchOpen(true);

    const localMatch = [...customProducts, ...BUILTIN_PRODUCTS].find((p) => p.barcode === code);
    if (localMatch) {
      setBarcodeLoading(false);
      selectProductForPortion(localMatch);
      return;
    }

    const found = await fetchProductByBarcode(code);
    setBarcodeLoading(false);

    if (found) {
      selectProductForPortion(found);
    } else {
      setNewProdName('');
      setNewProdBrand(`Штрихкод ${code}`);
      setNewProdKcal('');
      setNewProdProt('');
      setNewProdFat('');
      setNewProdCarb('');
      setCreateOpen(true);
    }
  };

  const saveCustomProduct = () => {
    if (!newProdName.trim()) return;
    const item: ProductItem = {
      id: `cust_${Date.now()}`,
      name: newProdName.trim(),
      brand: newProdBrand.trim() || 'Мой продукт',
      calories: Math.max(0, parseFloat(newProdKcal) || 0),
      protein: Math.max(0, parseFloat(newProdProt) || 0),
      fat: Math.max(0, parseFloat(newProdFat) || 0),
      carbs: Math.max(0, parseFloat(newProdCarb) || 0),
      pieceWeight: Math.max(1, parseFloat(newProdPieceW) || 100),
      tbspWeight: 15,
      isCustom: true,
    };
    setCustomProducts((prev) => [item, ...prev]);
    setCreateOpen(false);
    selectProductForPortion(item);
  };

  const filteredProducts = useMemo(() => {
    const allLocal = [...customProducts, ...BUILTIN_PRODUCTS];
    const q = searchQuery.trim().toLowerCase();

    const localFiltered = allLocal.filter((p) => {
      const matchesText =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q));
      const matchesCook =
        cookingFilter === 'Все' ||
        p.name.toLowerCase().includes(cookingFilter.toLowerCase().slice(0, 5));
      return matchesText && matchesCook;
    });

    if (cookingFilter !== 'Все') {
      return localFiltered;
    }

    const seenIds = new Set(localFiltered.map((x) => x.id));
    const mergedOnline = onlineResults.filter((x) => !seenIds.has(x.id));
    return [...localFiltered, ...mergedOnline];
  }, [customProducts, searchQuery, cookingFilter, onlineResults]);

  // Рецепты фильтрация и добавление
  const allRecipes = useMemo(() => [...customRecipes, ...RECIPES_LIST], [customRecipes]);

  const filteredRecipes = useMemo(() => {
    const q = recipeSearch.trim().toLowerCase();
    return allRecipes.filter((r) => {
      const okCat =
        recipeCat === 'all'
          ? true
          : recipeCat === 'favorites'
          ? favoriteIds.includes(r.id)
          : r.category === recipeCat;
      const okText =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q));
      return okCat && okText;
    });
  }, [allRecipes, recipeCat, recipeSearch, favoriteIds]);

  const openRecipeDetail = (r: RecipeItem) => {
    setOpenedRecipe(r);
    setRecipeGramsInput(String(r.portionGrams));
    setRecipeTargetMeal(r.category);
  };

  const addRecipeToDiary = () => {
    if (!openedRecipe) return;
    const grams = Math.max(1, parseFloat(recipeGramsInput.replace(',', '.')) || openedRecipe.portionGrams);
    const ratio = grams / 100;

    const entry: FoodLogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: selectedDate,
      meal: recipeTargetMeal,
      productName: openedRecipe.title,
      brand: 'Рецепт',
      amount: grams,
      unit: 'g',
      gramsEquivalent: grams,
      calories: Math.round(openedRecipe.caloriesPer100 * ratio),
      protein: Math.round(openedRecipe.proteinPer100 * ratio * 10) / 10,
      fat: Math.round(openedRecipe.fatPer100 * ratio * 10) / 10,
      carbs: Math.round(openedRecipe.carbsPer100 * ratio * 10) / 10,
      createdAt: Date.now(),
    };

    setLogs((prev) => [entry, ...prev]);
    setOpenedRecipe(null);
    setTab('diary');
  };

  const saveCustomRecipe = () => {
    if (!newRecTitle.trim()) return;
    const newId = `crec_${Date.now()}`;
    const rec: RecipeItem = {
      id: newId,
      title: newRecTitle.trim(),
      category: newRecCat,
      cookTimeMin: Math.max(1, parseInt(newRecTime, 10) || 15),
      portionGrams: Math.max(10, parseInt(newRecPortion, 10) || 250),
      imageUrl: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=80',
      caloriesPer100: Math.max(0, parseFloat(newRecKcal) || 0),
      proteinPer100: Math.max(0, parseFloat(newRecProt) || 0),
      fatPer100: Math.max(0, parseFloat(newRecFat) || 0),
      carbsPer100: Math.max(0, parseFloat(newRecCarb) || 0),
      ingredients: newRecIngredients
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      steps: newRecSteps
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    };
    setCustomRecipes((prev) => [rec, ...prev]);
    setFavoriteIds((prev) => [newId, ...prev]);
    setCreateRecipeOpen(false);
    setNewRecTitle('');
    setNewRecKcal('');
    setNewRecProt('');
    setNewRecFat('');
    setNewRecCarb('');
    setNewRecIngredients('');
    setNewRecSteps('');
  };

  const last7Days = useMemo(() => {
    const arr = [];
    for (let i = 6; i >= 0; i--) {
      const dt = shiftDate(getTodayStr(), -i);
      const dLogs = logs.filter((l) => l.date === dt);
      const kcal = dLogs.reduce((s, x) => s + x.calories, 0);
      const st = activities[dt]?.steps || 0;
      arr.push({ date: dt, label: dt.slice(8, 10) + '.' + dt.slice(5, 7), kcal, steps: st });
    }
    return arr;
  }, [logs, activities]);

  const renderMealIcon = (meal: MealType) => {
    switch (meal) {
      case 'breakfast':
        return <Coffee size={18} />;
      case 'lunch':
        return <Sun size={18} />;
      case 'dinner':
        return <Moon size={18} />;
      case 'snack':
        return <Cookie size={18} />;
    }
  };

  return (
    <div className="app-shell">
      {/* Top Header */}
      <header className="top-bar">
        <div className="brand-title">
          <span>Malakhov Fit</span>
          <span className="brand-badge">PRO</span>
        </div>

        <div className="date-pill">
          <button
            className="date-nav-btn"
            onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
            aria-label="Предыдущий день"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="date-label" onClick={() => setSelectedDate(getTodayStr())}>
            {formatRuDate(selectedDate)}
          </span>
          <button
            className="date-nav-btn"
            onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
            aria-label="Следующий день"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </header>

      {tab === 'diary' && (
        <>
          {/* Hero Calorie Ring + Macros */}
          <section className="card hero-card">
            <div className="hero-top">
              <div className="ring-wrap">
                <svg className="ring-svg" viewBox="0 0 144 144">
                  <circle className="ring-bg" cx="72" cy="72" r={ringRadius} />
                  <circle
                    className={`ring-progress ${remainingKcal < 0 ? 'over' : ''}`}
                    cx="72"
                    cy="72"
                    r={ringRadius}
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <div className="ring-center">
                  <span className="ring-value">{Math.abs(remainingKcal)}</span>
                  <span className="ring-sub">
                    {remainingKcal >= 0 ? 'ккал осталось' : 'ккал сверх'}
                  </span>
                </div>
              </div>

              <div className="hero-stats">
                <div className="stat-row">
                  <span className="stat-row-label">Цель</span>
                  <span className="stat-row-val">{goals.calories} ккал</span>
                </div>
                <div className="stat-row">
                  <span className="stat-row-label">Съедено</span>
                  <span className="stat-row-val">{dayTotals.calories} ккал</span>
                </div>
                <div className="stat-row">
                  <span className="stat-row-label">Шаги сожгли</span>
                  <span className="stat-row-val accent">+{burnedKcal} ккал</span>
                </div>
              </div>
            </div>

            <div className="macros-grid">
              <div className="macro-item">
                <div className="macro-head">
                  <span className="macro-name">Белки</span>
                  <span className="macro-nums">
                    {dayTotals.protein} / {goals.protein}г
                  </span>
                </div>
                <div className="macro-bar">
                  <div
                    className="macro-fill protein"
                    style={{ width: `${Math.min(100, (dayTotals.protein / Math.max(1, goals.protein)) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-head">
                  <span className="macro-name">Жиры</span>
                  <span className="macro-nums">
                    {dayTotals.fat} / {goals.fat}г
                  </span>
                </div>
                <div className="macro-bar">
                  <div
                    className="macro-fill fat"
                    style={{ width: `${Math.min(100, (dayTotals.fat / Math.max(1, goals.fat)) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-head">
                  <span className="macro-name">Углеводы</span>
                  <span className="macro-nums">
                    {dayTotals.carbs} / {goals.carbs}г
                  </span>
                </div>
                <div className="macro-bar">
                  <div
                    className="macro-fill carbs"
                    style={{ width: `${Math.min(100, (dayTotals.carbs / Math.max(1, goals.carbs)) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Steps & Water Trackers */}
          <section className="trackers-grid">
            <div className="tracker-card">
              <div className="tracker-top">
                <span className="tracker-title">
                  <Footprints size={15} className="accent-icon" /> Шаги
                </span>
                <button
                  className="mini-pill-btn"
                  style={{ flex: 'none', padding: '4px 8px' }}
                  onClick={() => {
                    setManualStepsInput(String(currentActivity.steps));
                    setStepsModalOpen(true);
                  }}
                >
                  Ввод
                </button>
              </div>
              <div>
                <div className="tracker-main-val">
                  {currentActivity.steps.toLocaleString('ru-RU')}
                </div>
                <div className="tracker-sub">
                  Цель: {goals.steps.toLocaleString('ru-RU')} • ~{burnedKcal} ккал
                </div>
              </div>
              <div className="tracker-actions">
                <button className="mini-pill-btn accent" onClick={() => updateSteps(1000)}>
                  +1000
                </button>
                <button className="mini-pill-btn accent" onClick={() => updateSteps(3000)}>
                  +3000
                </button>
              </div>
            </div>

            <div className="tracker-card">
              <div className="tracker-top">
                <span className="tracker-title">
                  <Droplets size={15} style={{ color: 'var(--blue)' }} /> Вода
                </span>
                <span className="tracker-sub">
                  {Math.round((currentActivity.waterMl / Math.max(1, goals.waterMl)) * 100)}%
                </span>
              </div>
              <div>
                <div className="tracker-main-val">
                  {(currentActivity.waterMl / 1000).toFixed(2)} л
                </div>
                <div className="tracker-sub">
                  Цель: {(goals.waterMl / 1000).toFixed(1)} л
                </div>
              </div>
              <div className="tracker-actions">
                <button className="mini-pill-btn blue" onClick={() => updateWater(250)}>
                  +250 мл
                </button>
                <button className="mini-pill-btn blue" onClick={() => updateWater(500)}>
                  +500 мл
                </button>
              </div>
            </div>
          </section>

          {/* Search & Scan Trigger */}
          <div className="search-trigger-row">
            <button
              className="search-trigger-btn"
              onClick={() => openSearchForMeal('lunch')}
            >
              <Search size={18} />
              <span>Найти продукт, блюдо или бренд...</span>
            </button>
            <button
              className="scan-square-btn"
              onClick={() => {
                setTargetMeal('lunch');
                setScannerOpen(true);
              }}
              aria-label="Сканировать штрихкод"
            >
              <ScanLine size={22} />
            </button>
          </div>

          {/* Meals Diary */}
          {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((meal) => {
            const items = dayLogs.filter((l) => l.meal === meal);
            const mealKcal = items.reduce((s, x) => s + x.calories, 0);

            return (
              <section className="meal-card" key={meal}>
                <div className="meal-header">
                  <div className="meal-title-group">
                    <div className="meal-icon-box">{renderMealIcon(meal)}</div>
                    <div>
                      <div className="meal-name">{MEAL_LABELS[meal]}</div>
                      <div className="meal-kcal">
                        {items.length > 0 ? `${mealKcal} ккал` : 'Пусто'}
                      </div>
                    </div>
                  </div>
                  <button
                    className="add-meal-btn"
                    onClick={() => openSearchForMeal(meal)}
                    aria-label={`Добавить в ${MEAL_LABELS[meal]}`}
                  >
                    <Plus size={18} />
                  </button>
                </div>

                {items.length > 0 && (
                  <div className="meal-entries">
                    {items.map((entry) => (
                      <div className="entry-row" key={entry.id}>
                        <div className="entry-info">
                          <div className="entry-name">{entry.productName}</div>
                          <div className="entry-meta">
                            {entry.amount} {UNIT_LABELS[entry.unit]} ({entry.gramsEquivalent}г) • Б:
                            {entry.protein} Ж:{entry.fat} У:{entry.carbs}
                          </div>
                        </div>
                        <div className="entry-right">
                          <span className="entry-kcal">{entry.calories}</span>
                          <button
                            className="del-entry-btn"
                            onClick={() => deleteEntry(entry.id)}
                            aria-label="Удалить запись"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </>
      )}

      {tab === 'recipes' && (
        <section>
          <div className="search-bar-wrap">
            <input
              type="text"
              className="text-input"
              placeholder="Поиск рецепта или ингредиента..."
              value={recipeSearch}
              onChange={(e) => setRecipeSearch(e.target.value)}
            />
            <button
              className="scan-square-btn"
              onClick={() => setCreateRecipeOpen(true)}
              aria-label="Добавить свой рецепт"
            >
              <Plus size={22} />
            </button>
          </div>

          <div className="filter-chips">
            {[
              { id: 'all', label: 'Все блюда' },
              { id: 'favorites', label: `❤️ Избранное (${favoriteIds.length})` },
              { id: 'breakfast', label: 'Завтраки' },
              { id: 'lunch', label: 'Обеды' },
              { id: 'dinner', label: 'Ужины' },
              { id: 'snack', label: 'Перекусы' },
            ].map((c) => (
              <button
                key={c.id}
                className={`chip-btn ${recipeCat === c.id ? 'active' : ''}`}
                onClick={() => setRecipeCat(c.id as 'all' | 'favorites' | MealType)}
              >
                {c.label}
              </button>
            ))}
          </div>

          {filteredRecipes.length === 0 && (
            <div className="empty-hint">
              {recipeCat === 'favorites'
                ? 'В избранном пока пусто. Нажми сердечко на любом рецепте, чтобы сохранить его сюда.'
                : 'Ничего не найдено. Попробуй другой запрос или создай свой рецепт.'}
            </div>
          )}

          <div className="recipes-grid">
            {filteredRecipes.map((rec) => {
              const portionKcal = Math.round((rec.caloriesPer100 * rec.portionGrams) / 100);
              const isFav = favoriteIds.includes(rec.id);

              return (
                <article
                  className="recipe-card"
                  key={rec.id}
                  onClick={() => openRecipeDetail(rec)}
                >
                  <div className="recipe-img-wrap">
                    <img
                      src={rec.imageUrl}
                      alt={rec.title}
                      className="recipe-img"
                      loading="lazy"
                    />
                    <div className="recipe-badge-row">
                      <span className="recipe-pill">
                        <Clock size={12} /> {rec.cookTimeMin} мин
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="recipe-pill accent">
                          {rec.caloriesPer100} ккал / 100г
                        </span>
                        <button
                          type="button"
                          onClick={(e) => toggleFavorite(rec.id, e)}
                          aria-label="В избранное"
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'rgba(8, 9, 13, 0.78)',
                            backdropFilter: 'blur(12px)',
                            border: '1px solid rgba(255, 255, 255, 0.16)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <Heart
                            size={16}
                            fill={isFav ? '#fb7185' : 'none'}
                            color={isFav ? '#fb7185' : '#ffffff'}
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="recipe-body">
                    <div className="recipe-title">{rec.title}</div>
                    <div className="recipe-macros-line">
                      <span>Порция {rec.portionGrams}г ≈ {portionKcal} ккал</span>
                      <span>•</span>
                      <span>
                        Б:{rec.proteinPer100} Ж:{rec.fatPer100} У:{rec.carbsPer100}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'stats' && (
        <section className="card">
          <div className="modal-title-wrap" style={{ marginBottom: 16 }}>
            <Flame size={20} className="accent-icon" />
            <h3 style={{ fontSize: 18 }}>Динамика за 7 дней</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {last7Days.map((d) => {
              const pct = Math.min(100, Math.round((d.kcal / Math.max(1, goals.calories)) * 100));
              return (
                <div key={d.date}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600 }}>{d.label}</span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {d.kcal} ккал • {d.steps.toLocaleString('ru-RU')} шагов
                    </span>
                  </div>
                  <div className="macro-bar" style={{ height: 8 }}>
                    <div
                      className="macro-fill"
                      style={{
                        width: `${pct}%`,
                        background: d.kcal > goals.calories ? 'var(--danger)' : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'settings' && (
        <section className="card">
          <div className="modal-title-wrap" style={{ marginBottom: 16 }}>
            <Sparkles size={20} className="accent-icon" />
            <h3 style={{ fontSize: 18 }}>Мои цели и параметры</h3>
          </div>

          <div className="two-col-grid">
            <div>
              <label className="input-label">Цель калорий (ккал)</label>
              <input
                type="number"
                className="text-input"
                value={goals.calories}
                onChange={(e) => setGoals({ ...goals, calories: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="input-label">Мой вес (кг)</label>
              <input
                type="number"
                className="text-input"
                value={goals.weightKg}
                onChange={(e) => setGoals({ ...goals, weightKg: Number(e.target.value) || 70 })}
              />
            </div>
          </div>

          <div className="two-col-grid">
            <div>
              <label className="input-label">Белки (г)</label>
              <input
                type="number"
                className="text-input"
                value={goals.protein}
                onChange={(e) => setGoals({ ...goals, protein: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="input-label">Жиры (г)</label>
              <input
                type="number"
                className="text-input"
                value={goals.fat}
                onChange={(e) => setGoals({ ...goals, fat: Number(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="two-col-grid">
            <div>
              <label className="input-label">Углеводы (г)</label>
              <input
                type="number"
                className="text-input"
                value={goals.carbs}
                onChange={(e) => setGoals({ ...goals, carbs: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="input-label">Цель шагов</label>
              <input
                type="number"
                className="text-input"
                value={goals.steps}
                onChange={(e) => setGoals({ ...goals, steps: Number(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="input-label">Норма воды (мл)</label>
            <input
              type="number"
              className="text-input"
              value={goals.waterMl}
              onChange={(e) => setGoals({ ...goals, waterMl: Number(e.target.value) || 0 })}
            />
          </div>
        </section>
      )}

      {/* Bottom Tab Bar */}
      <nav className="bottom-nav">
        <button
          className={`nav-item ${tab === 'diary' ? 'active' : ''}`}
          onClick={() => setTab('diary')}
        >
          <Utensils size={20} />
          <span>Дневник</span>
        </button>
        <button
          className={`nav-item ${tab === 'recipes' ? 'active' : ''}`}
          onClick={() => setTab('recipes')}
        >
          <BookOpen size={20} />
          <span>Рецепты</span>
        </button>
        <button
          className={`nav-item ${tab === 'stats' ? 'active' : ''}`}
          onClick={() => setTab('stats')}
        >
          <BarChart3 size={20} />
          <span>Отчёт</span>
        </button>
        <button
          className={`nav-item ${tab === 'settings' ? 'active' : ''}`}
          onClick={() => setTab('settings')}
        >
          <Settings size={20} />
          <span>Цели</span>
        </button>
      </nav>

      {/* Modal 1: Recipe Detail */}
      {openedRecipe && (
        <div className="modal-overlay" onClick={() => setOpenedRecipe(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ flex: 1 }}>{openedRecipe.title}</h3>
              <button
                className="icon-btn"
                onClick={(e) => toggleFavorite(openedRecipe.id, e)}
                aria-label="В избранное"
              >
                <Heart
                  size={18}
                  fill={favoriteIds.includes(openedRecipe.id) ? '#fb7185' : 'none'}
                  color={favoriteIds.includes(openedRecipe.id) ? '#fb7185' : '#ffffff'}
                />
              </button>
              <button className="icon-btn" onClick={() => setOpenedRecipe(null)}>
                <X size={18} />
              </button>
            </div>

            <img
              src={openedRecipe.imageUrl}
              alt={openedRecipe.title}
              className="recipe-detail-img"
            />

            <div className="calc-preview-box" style={{ marginTop: 0 }}>
              <div>
                <div className="calc-val" style={{ color: 'var(--accent)' }}>
                  {openedRecipe.caloriesPer100}
                </div>
                <div className="calc-lbl">ккал/100г</div>
              </div>
              <div>
                <div className="calc-val">{openedRecipe.proteinPer100}г</div>
                <div className="calc-lbl">Белки</div>
              </div>
              <div>
                <div className="calc-val">{openedRecipe.fatPer100}г</div>
                <div className="calc-lbl">Жиры</div>
              </div>
              <div>
                <div className="calc-val">{openedRecipe.carbsPer100}г</div>
                <div className="calc-lbl">Углеводы</div>
              </div>
            </div>

            <div className="recipe-section-title">Состав (на порцию {openedRecipe.portionGrams} г)</div>
            <ul className="recipe-list">
              {openedRecipe.ingredients.map((ing, idx) => (
                <li key={idx}>{ing}</li>
              ))}
            </ul>

            <div className="recipe-section-title">Способ приготовления ({openedRecipe.cookTimeMin} мин)</div>
            <ol className="recipe-steps">
              {openedRecipe.steps.map((st, idx) => (
                <li key={idx}>{st}</li>
              ))}
            </ol>

            <div className="recipe-section-title">Добавить в мой дневник</div>
            <div className="two-col-grid">
              <div>
                <label className="input-label">Вес порции (г)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  className="text-input"
                  value={recipeGramsInput}
                  onChange={(e) => setRecipeGramsInput(e.target.value)}
                />
              </div>
              <div>
                <label className="input-label">Приём пищи</label>
                <select
                  className="select-input"
                  value={recipeTargetMeal}
                  onChange={(e) => setRecipeTargetMeal(e.target.value as MealType)}
                >
                  <option value="breakfast">Завтрак</option>
                  <option value="lunch">Обед</option>
                  <option value="dinner">Ужин</option>
                  <option value="snack">Перекус</option>
                </select>
              </div>
            </div>

            <button className="primary-btn" onClick={addRecipeToDiary}>
              <Check size={18} />
              <span>
                Записать (
                {Math.round(
                  (openedRecipe.caloriesPer100 *
                    (parseFloat(recipeGramsInput) || openedRecipe.portionGrams)) /
                    100
                )}{' '}
                ккал)
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Modal 2: Create Custom Recipe */}
      {createRecipeOpen && (
        <div className="modal-overlay" onClick={() => setCreateRecipeOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Добавить свой рецепт</h3>
              <button className="icon-btn" onClick={() => setCreateRecipeOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="form-group">
              <label className="input-label">Название блюда</label>
              <input
                type="text"
                className="text-input"
                placeholder="Например: Плов с куриной грудкой"
                value={newRecTitle}
                onChange={(e) => setNewRecTitle(e.target.value)}
              />
            </div>

            <div className="two-col-grid">
              <div>
                <label className="input-label">Категория</label>
                <select
                  className="select-input"
                  value={newRecCat}
                  onChange={(e) => setNewRecCat(e.target.value as MealType)}
                >
                  <option value="breakfast">Завтрак</option>
                  <option value="lunch">Обед</option>
                  <option value="dinner">Ужин</option>
                  <option value="snack">Перекус</option>
                </select>
              </div>
              <div>
                <label className="input-label">Время (мин) / Порция (г)</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="number"
                    className="text-input"
                    placeholder="25"
                    value={newRecTime}
                    onChange={(e) => setNewRecTime(e.target.value)}
                  />
                  <input
                    type="number"
                    className="text-input"
                    placeholder="300"
                    value={newRecPortion}
                    onChange={(e) => setNewRecPortion(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="two-col-grid">
              <div>
                <label className="input-label">Калории на 100 г</label>
                <input
                  type="number"
                  className="text-input"
                  placeholder="145"
                  value={newRecKcal}
                  onChange={(e) => setNewRecKcal(e.target.value)}
                />
              </div>
              <div>
                <label className="input-label">Белки на 100 г</label>
                <input
                  type="number"
                  className="text-input"
                  placeholder="14"
                  value={newRecProt}
                  onChange={(e) => setNewRecProt(e.target.value)}
                />
              </div>
            </div>

            <div className="two-col-grid">
              <div>
                <label className="input-label">Жиры на 100 г</label>
                <input
                  type="number"
                  className="text-input"
                  placeholder="4.5"
                  value={newRecFat}
                  onChange={(e) => setNewRecFat(e.target.value)}
                />
              </div>
              <div>
                <label className="input-label">Углеводы на 100 г</label>
                <input
                  type="number"
                  className="text-input"
                  placeholder="12"
                  value={newRecCarb}
                  onChange={(e) => setNewRecCarb(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="input-label">Ингредиенты (каждый с новой строки)</label>
              <textarea
                className="text-input"
                rows={3}
                placeholder={'Куриная грудка — 150 г\nРис басмати — 100 г\nМорковь — 40 г'}
                value={newRecIngredients}
                onChange={(e) => setNewRecIngredients(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="input-label">Способ приготовления (по шагам с новой строки)</label>
              <textarea
                className="text-input"
                rows={3}
                placeholder={'Обжарь курицу с морковью 5 минут\nДобавь рис и воду, туши 15 минут'}
                value={newRecSteps}
                onChange={(e) => setNewRecSteps(e.target.value)}
              />
            </div>

            <button className="primary-btn" onClick={saveCustomRecipe}>
              <Check size={18} />
              <span>Сохранить рецепт</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal 3: Search Food */}
      {searchOpen && !activeProduct && !createOpen && (
        <div className="modal-overlay" onClick={() => setSearchOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Добавить в {MEAL_LABELS[targetMeal]}</h3>
              <button className="icon-btn" onClick={() => setSearchOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="search-bar-wrap">
              <input
                type="text"
                className="text-input"
                placeholder="Куриная грудка, молоко, творог..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <button
                className="scan-square-btn"
                onClick={() => {
                  setSearchOpen(false);
                  setScannerOpen(true);
                }}
              >
                <ScanLine size={20} />
              </button>
            </div>

            <div className="filter-chips">
              {COOKING_FILTERS.map((f) => (
                <button
                  key={f}
                  className={`chip-btn ${cookingFilter === f ? 'active' : ''}`}
                  onClick={() => setCookingFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>

            {(isSearching || barcodeLoading) && (
              <div className="empty-hint">Ищем в онлайн-базе магазинов...</div>
            )}

            <div className="product-list">
              {filteredProducts.map((item) => (
                <button
                  key={item.id}
                  className="product-card"
                  onClick={() => selectProductForPortion(item)}
                >
                  <div>
                    <div className="product-card-title">{item.name}</div>
                    <div className="product-card-sub">
                      {item.brand || 'Продукт'} • Б:{item.protein} Ж:{item.fat} У:{item.carbs} на 100г
                    </div>
                  </div>
                  <div className="product-card-kcal">{item.calories} ккал</div>
                </button>
              ))}

              {!isSearching && filteredProducts.length === 0 && (
                <div className="empty-hint">
                  Ничего не найдено. Нажми кнопку ниже, чтобы создать продукт вручную.
                </div>
              )}
            </div>

            <div style={{ marginTop: 12 }}>
              <button
                className="secondary-btn"
                onClick={() => {
                  setNewProdName(searchQuery);
                  setNewProdBrand('');
                  setNewProdKcal('');
                  setNewProdProt('');
                  setNewProdFat('');
                  setNewProdCarb('');
                  setCreateOpen(true);
                }}
              >
                <Plus size={16} />
                <span>Создать свой продукт вручную</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 4: Portion & Units Selector */}
      {activeProduct && previewCalc && (
        <div className="modal-overlay" onClick={() => setActiveProduct(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{activeProduct.name}</h3>
                <div className="product-card-sub">
                  На 100г: {activeProduct.calories} ккал • Б:{activeProduct.protein} Ж:
                  {activeProduct.fat} У:{activeProduct.carbs}
                </div>
              </div>
              <button className="icon-btn" onClick={() => setActiveProduct(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="form-group">
              <label className="input-label">Количество ({UNIT_LABELS[unitInput]})</label>
              <input
                type="number"
                inputMode="decimal"
                className="text-input"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                autoFocus
              />
            </div>

            <div className="units-grid">
              {(['g', 'kg', 'ml', 'l', 'pcs', 'tbsp'] as UnitType[]).map((u) => (
                <button
                  key={u}
                  className={`unit-btn ${unitInput === u ? 'active' : ''}`}
                  onClick={() => handleUnitChange(u)}
                >
                  {u === 'g' && 'Граммы (г)'}
                  {u === 'kg' && 'Килограммы (кг)'}
                  {u === 'ml' && 'Миллилитры (мл)'}
                  {u === 'l' && 'Литры (л)'}
                  {u === 'pcs' && 'Штуки (шт)'}
                  {u === 'tbsp' && 'Ст. ложка'}
                </button>
              ))}
            </div>

            {unitInput === 'pcs' && (
              <div className="form-group">
                <label className="input-label">Вес 1 штуки (в граммах)</label>
                <input
                  type="number"
                  className="text-input"
                  value={pieceWeightInput}
                  onChange={(e) => setPieceWeightInput(e.target.value)}
                />
              </div>
            )}

            {unitInput === 'tbsp' && (
              <div className="form-group">
                <label className="input-label">Вес 1 столовой ложки (в граммах)</label>
                <input
                  type="number"
                  className="text-input"
                  value={tbspWeightInput}
                  onChange={(e) => setTbspWeightInput(e.target.value)}
                />
              </div>
            )}

            <div className="calc-preview-box">
              <div>
                <div className="calc-val" style={{ color: 'var(--accent)' }}>
                  {previewCalc.calories}
                </div>
                <div className="calc-lbl">ккал</div>
              </div>
              <div>
                <div className="calc-val">{previewCalc.protein}г</div>
                <div className="calc-lbl">Белки</div>
              </div>
              <div>
                <div className="calc-val">{previewCalc.fat}г</div>
                <div className="calc-lbl">Жиры</div>
              </div>
              <div>
                <div className="calc-val">{previewCalc.carbs}г</div>
                <div className="calc-lbl">Углеводы</div>
              </div>
            </div>

            <button className="primary-btn" onClick={confirmAddFood}>
              <Check size={18} />
              <span>
                Добавить в {MEAL_LABELS[targetMeal]} ({previewCalc.gramsEquivalent} г)
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Modal 5: Create Custom Product */}
      {createOpen && (
        <div className="modal-overlay" onClick={() => setCreateOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Новый продукт (на 100 г)</h3>
              <button className="icon-btn" onClick={() => setCreateOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="form-group">
              <label className="input-label">Название продукта</label>
              <input
                type="text"
                className="text-input"
                placeholder="Например: Творог Простоквашино 5%"
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="input-label">Магазин или бренд (необязательно)</label>
              <input
                type="text"
                className="text-input"
                placeholder="Пятёрочка / Магнит"
                value={newProdBrand}
                onChange={(e) => setNewProdBrand(e.target.value)}
              />
            </div>

            <div className="two-col-grid">
              <div>
                <label className="input-label">Калории (ккал)</label>
                <input
                  type="number"
                  className="text-input"
                  placeholder="121"
                  value={newProdKcal}
                  onChange={(e) => setNewProdKcal(e.target.value)}
                />
              </div>
              <div>
                <label className="input-label">Белки (г)</label>
                <input
                  type="number"
                  className="text-input"
                  placeholder="17.2"
                  value={newProdProt}
                  onChange={(e) => setNewProdProt(e.target.value)}
                />
              </div>
            </div>

            <div className="two-col-grid">
              <div>
                <label className="input-label">Жиры (г)</label>
                <input
                  type="number"
                  className="text-input"
                  placeholder="5.0"
                  value={newProdFat}
                  onChange={(e) => setNewProdFat(e.target.value)}
                />
              </div>
              <div>
                <label className="input-label">Углеводы (г)</label>
                <input
                  type="number"
                  className="text-input"
                  placeholder="1.8"
                  value={newProdCarb}
                  onChange={(e) => setNewProdCarb(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="input-label">Вес 1 штуки в граммах (для расчёта в шт)</label>
              <input
                type="number"
                className="text-input"
                value={newProdPieceW}
                onChange={(e) => setNewProdPieceW(e.target.value)}
              />
            </div>

            <button className="primary-btn" onClick={saveCustomProduct}>
              <Check size={18} />
              <span>Сохранить и выбрать порцию</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal 6: Manual Steps */}
      {stepsModalOpen && (
        <div className="modal-overlay" onClick={() => setStepsModalOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Шаги за {formatRuDate(selectedDate)}</h3>
              <button className="icon-btn" onClick={() => setStepsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="form-group">
              <label className="input-label">Количество шагов из приложения «Здоровье»</label>
              <input
                type="number"
                className="text-input"
                value={manualStepsInput}
                onChange={(e) => setManualStepsInput(e.target.value)}
                autoFocus
              />
            </div>
            <button
              className="primary-btn"
              onClick={() => {
                setExactSteps(Number(manualStepsInput) || 0);
                setStepsModalOpen(false);
              }}
            >
              <Check size={18} />
              <span>Сохранить шаги</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal 7: Barcode Scanner */}
      {scannerOpen && (
        <ScannerModal
          onDetected={handleBarcodeDetected}
          onClose={() => setScannerOpen(false)}
        />
      )}
    </div>
  );
}
