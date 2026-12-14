import React, { useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Footprints,
  Droplets,
  Search,
  ScanBarcode,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Utensils,
  Settings,
  Coffee,
  Sun,
  Moon,
  Apple,
  X,
  Check,
  Loader2,
  PlusCircle,
} from 'lucide-react';
import {
  DailyActivity,
  FoodLogEntry,
  MEAL_LABELS,
  MealType,
  ProductItem,
  UNIT_LABELS,
  UnitType,
  UserGoals,
} from './types';
import {
  BUILTIN_PRODUCTS,
  calculateNutrition,
  fetchProductByBarcode,
  searchOnlineProducts,
} from './foodApi';
import { ScannerModal } from './ScannerModal';

const STORAGE_KEYS = {
  LOGS: 'mfit_logs_v1',
  ACTIVITY: 'mfit_activity_v1',
  CUSTOM_PRODUCTS: 'mfit_custom_products_v1',
  GOALS: 'mfit_goals_v1',
};

const DEFAULT_GOALS: UserGoals = {
  calories: 2200,
  protein: 160,
  fat: 70,
  carbs: 230,
  steps: 10000,
  waterMl: 2500,
  weightKg: 80,
};

function getTodayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

function formatDateRu(dateStr: string): string {
  const today = getTodayStr();
  if (dateStr === today) return 'Сегодня';
  if (dateStr === shiftDate(today, -1)) return 'Вчера';
  if (dateStr === shiftDate(today, 1)) return 'Завтра';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

export default function App() {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayStr);
  const [activeTab, setActiveTab] = useState<'diary' | 'goals'>('diary');

  const [logs, setLogs] = useState<FoodLogEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [activities, setActivities] = useState<Record<string, DailyActivity>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ACTIVITY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [customProducts, setCustomProducts] = useState<ProductItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_PRODUCTS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [goals, setGoals] = useState<UserGoals>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GOALS);
      return raw ? { ...DEFAULT_GOALS, ...JSON.parse(raw) } : DEFAULT_GOALS;
    } catch {
      return DEFAULT_GOALS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_PRODUCTS, JSON.stringify(customProducts));
  }, [customProducts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  }, [goals]);

  // Search & Add modals
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [targetMeal, setTargetMeal] = useState<MealType>('breakfast');
  const [searchQuery, setSearchQuery] = useState('');
  const [prepFilter, setPrepFilter] = useState<string>('all');
  const [onlineResults, setOnlineResults] = useState<ProductItem[]>([]);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);

  // Selected product portion sheet
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [amountInput, setAmountInput] = useState<string>('100');
  const [unit, setUnit] = useState<UnitType>('g');
  const [customPieceWeight, setCustomPieceWeight] = useState<string>('100');
  const [customTbspWeight, setCustomTbspWeight] = useState<string>('15');

  // Scanner modal
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [barcodeLoading, setBarcodeLoading] = useState(false);
  const [barcodeNotice, setBarcodeNotice] = useState<string | null>(null);

  // Create custom product modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newBarcode, setNewBarcode] = useState('');
  const [newKcal, setNewKcal] = useState('');
  const [newProt, setNewProt] = useState('');
  const [newFat, setNewFat] = useState('');
  const [newCarbs, setNewCarbs] = useState('');
  const [newPieceGrams, setNewPieceGrams] = useState('100');

  // Steps manual modal
  const [isStepsModalOpen, setIsStepsModalOpen] = useState(false);
  const [stepsInput, setStepsInput] = useState('');

  const dayLogs = useMemo(
    () => logs.filter((l) => l.date === selectedDate),
    [logs, selectedDate]
  );

  const dayActivity: DailyActivity = activities[selectedDate] || {
    date: selectedDate,
    steps: 0,
    waterMl: 0,
  };

  const totals = useMemo(() => {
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

  const burnedStepCalories = Math.round(dayActivity.steps * 0.04 * (goals.weightKg / 75));
  const remainingCalories = goals.calories + burnedStepCalories - totals.calories;
  const ringRatio = Math.min(totals.calories / Math.max(goals.calories + burnedStepCalories, 1), 1);
  const circumference = 2 * Math.PI * 60;
  const strokeOffset = circumference * (1 - ringRatio);

  // Online search debounce
  useEffect(() => {
    if (!isSearchOpen) return;
    const q = searchQuery.trim();
    if (q.length < 2) {
      setOnlineResults([]);
      setIsSearchingOnline(false);
      return;
    }

    let cancelled = false;
    setIsSearchingOnline(true);
    const timer = setTimeout(async () => {
      const res = await searchOnlineProducts(q);
      if (!cancelled) {
        setOnlineResults(res);
        setIsSearchingOnline(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, isSearchOpen]);

  const filteredLocalProducts = useMemo(() => {
    const all = [...customProducts, ...BUILTIN_PRODUCTS];
    const q = searchQuery.trim().toLowerCase();

    return all.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.barcode && p.barcode.includes(q));

      if (!matchesQuery) return false;
      if (prepFilter === 'all') return true;
      return p.name.toLowerCase().includes(prepFilter);
    });
  }, [customProducts, searchQuery, prepFilter]);

  const openSearchForMeal = (meal: MealType) => {
    setTargetMeal(meal);
    setSearchQuery('');
    setPrepFilter('all');
    setOnlineResults([]);
    setBarcodeNotice(null);
    setIsSearchOpen(true);
  };

  const openPortionSelector = (product: ProductItem) => {
    setSelectedProduct(product);
    setUnit('g');
    setAmountInput('100');
    setCustomPieceWeight(String(product.pieceWeight ?? 100));
    setCustomTbspWeight(String(product.tbspWeight ?? 15));
  };

  const handleUnitChange = (nextUnit: UnitType) => {
    setUnit(nextUnit);
    if (nextUnit === 'g' || nextUnit === 'ml') setAmountInput('100');
    else if (nextUnit === 'kg' || nextUnit === 'l') setAmountInput('0.5');
    else if (nextUnit === 'pcs') setAmountInput('1');
    else if (nextUnit === 'tbsp') setAmountInput('1');
  };

  const portionPreview = useMemo(() => {
    if (!selectedProduct) return null;
    const amt = Math.max(0, parseFloat(amountInput.replace(',', '.')) || 0);
    const pw = Math.max(1, parseFloat(customPieceWeight) || 100);
    const tw = Math.max(1, parseFloat(customTbspWeight) || 15);
    return calculateNutrition(selectedProduct, amt, unit, pw, tw);
  }, [selectedProduct, amountInput, unit, customPieceWeight, customTbspWeight]);

  const handleAddFoodEntry = () => {
    if (!selectedProduct || !portionPreview) return;
    const amt = Math.max(0.01, parseFloat(amountInput.replace(',', '.')) || 0);

    const entry: FoodLogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: selectedDate,
      meal: targetMeal,
      productName: selectedProduct.name,
      brand: selectedProduct.brand,
      amount: amt,
      unit,
      gramsEquivalent: portionPreview.gramsEquivalent,
      calories: portionPreview.calories,
      protein: portionPreview.protein,
      fat: portionPreview.fat,
      carbs: portionPreview.carbs,
      createdAt: Date.now(),
    };

    setLogs((prev) => [entry, ...prev]);
    setSelectedProduct(null);
    setIsSearchOpen(false);
  };

  const handleDeleteEntry = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const updateActivity = (patch: Partial<DailyActivity>) => {
    setActivities((prev) => {
      const current = prev[selectedDate] || { date: selectedDate, steps: 0, waterMl: 0 };
      return {
        ...prev,
        [selectedDate]: {
          ...current,
          ...patch,
          steps: Math.max(0, patch.steps !== undefined ? patch.steps : current.steps),
          waterMl: Math.max(0, patch.waterMl !== undefined ? patch.waterMl : current.waterMl),
        },
      };
    });
  };

  const handleBarcodeDetected = async (code: string) => {
    setIsScannerOpen(false);
    setBarcodeLoading(true);
    setBarcodeNotice(null);

    const localMatch = [...customProducts, ...BUILTIN_PRODUCTS].find(
      (p) => p.barcode === code
    );
    if (localMatch) {
      setBarcodeLoading(false);
      openPortionSelector(localMatch);
      return;
    }

    const remoteProduct = await fetchProductByBarcode(code);
    setBarcodeLoading(false);

    if (remoteProduct) {
      openPortionSelector(remoteProduct);
    } else {
      setNewBarcode(code);
      setNewName('');
      setNewBrand('');
      setNewKcal('');
      setNewProt('');
      setNewFat('');
      setNewCarbs('');
      setBarcodeNotice(`Штрихкод ${code} не найден в онлайн-базе. Добавь его один раз вручную:`);
      setIsCreateOpen(true);
    }
  };

  const handleSaveCustomProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const item: ProductItem = {
      id: `custom_${Date.now()}`,
      name: newName.trim(),
      brand: newBrand.trim() || 'Мой продукт',
      barcode: newBarcode.trim() || undefined,
      calories: Math.max(0, parseFloat(newKcal.replace(',', '.')) || 0),
      protein: Math.max(0, parseFloat(newProt.replace(',', '.')) || 0),
      fat: Math.max(0, parseFloat(newFat.replace(',', '.')) || 0),
      carbs: Math.max(0, parseFloat(newCarbs.replace(',', '.')) || 0),
      pieceWeight: Math.max(1, parseFloat(newPieceGrams) || 100),
      tbspWeight: 15,
      isCustom: true,
    };

    setCustomProducts((prev) => [item, ...prev]);
    setIsCreateOpen(false);
    setBarcodeNotice(null);
    openPortionSelector(item);
  };

  const mealIcons: Record<MealType, React.ReactNode> = {
    breakfast: <Coffee size={18} />,
    lunch: <Sun size={18} />,
    dinner: <Moon size={18} />,
    snack: <Apple size={18} />,
  };

  return (
    <div className="app-shell">
      {/* Top Bar */}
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
            <ChevronLeft size={18} />
          </button>
          <span className="date-label">{formatDateRu(selectedDate)}</span>
          <button
            className="date-nav-btn"
            onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
            aria-label="Следующий день"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </header>

      {barcodeLoading && (
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Loader2 size={20} className="accent-icon" />
          <span>Ищу товар по штрихкоду в онлайн-базе...</span>
        </div>
      )}

      {activeTab === 'diary' ? (
        <>
          {/* Hero Calorie Ring + Macros */}
          <section className="card hero-card">
            <div className="hero-top">
              <div className="ring-wrap">
                <svg className="ring-svg" viewBox="0 0 148 148">
                  <circle className="ring-bg" cx="74" cy="74" r="60" />
                  <circle
                    className={`ring-progress ${remainingCalories < 0 ? 'over' : ''}`}
                    cx="74"
                    cy="74"
                    r="60"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                  />
                </svg>
                <div className="ring-center">
                  <span className="ring-value">
                    {remainingCalories >= 0 ? remainingCalories : Math.abs(remainingCalories)}
                  </span>
                  <span className="ring-sub">
                    {remainingCalories >= 0 ? 'осталось ккал' : 'перебор ккал'}
                  </span>
                </div>
              </div>

              <div className="hero-stats">
                <div className="stat-row">
                  <span className="stat-row-label">Съедено</span>
                  <span className="stat-row-val">{totals.calories} ккал</span>
                </div>
                <div className="stat-row">
                  <span className="stat-row-label">Цель + шаги</span>
                  <span className="stat-row-val accent">
                    {goals.calories + burnedStepCalories} ккал
                  </span>
                </div>
                <div className="stat-row">
                  <span className="stat-row-label">Сожжено шагами</span>
                  <span className="stat-row-val">+{burnedStepCalories} ккал</span>
                </div>
              </div>
            </div>

            {/* Macros Bars */}
            <div className="macros-grid">
              <div className="macro-item">
                <div className="macro-head">
                  <span className="macro-name">Белки</span>
                  <span className="macro-nums">
                    {totals.protein}/{goals.protein}г
                  </span>
                </div>
                <div className="macro-bar">
                  <div
                    className="macro-fill protein"
                    style={{
                      width: `${Math.min(100, (totals.protein / Math.max(goals.protein, 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-head">
                  <span className="macro-name">Жиры</span>
                  <span className="macro-nums">
                    {totals.fat}/{goals.fat}г
                  </span>
                </div>
                <div className="macro-bar">
                  <div
                    className="macro-fill fat"
                    style={{
                      width: `${Math.min(100, (totals.fat / Math.max(goals.fat, 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-head">
                  <span className="macro-name">Углеводы</span>
                  <span className="macro-nums">
                    {totals.carbs}/{goals.carbs}г
                  </span>
                </div>
                <div className="macro-bar">
                  <div
                    className="macro-fill carbs"
                    style={{
                      width: `${Math.min(100, (totals.carbs / Math.max(goals.carbs, 1)) * 100)}%`,
                    }}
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
                  <Footprints size={16} className="accent-icon" />
                  Шаги
                </span>
                <button
                  className="mini-pill-btn"
                  style={{ flex: 'none', padding: '4px 8px' }}
                  onClick={() => {
                    setStepsInput(String(dayActivity.steps));
                    setIsStepsModalOpen(true);
                  }}
                >
                  Ввод
                </button>
              </div>
              <div>
                <div className="tracker-main-val">
                  {dayActivity.steps.toLocaleString('ru-RU')}
                </div>
                <div className="tracker-sub">
                  Цель: {goals.steps.toLocaleString('ru-RU')} • ~
                  {(dayActivity.steps * 0.00075).toFixed(1)} км
                </div>
              </div>
              <div className="tracker-actions">
                <button
                  className="mini-pill-btn accent"
                  onClick={() => updateActivity({ steps: dayActivity.steps + 1000 })}
                >
                  +1 000
                </button>
                <button
                  className="mini-pill-btn"
                  onClick={() => updateActivity({ steps: dayActivity.steps + 2500 })}
                >
                  +2 500
                </button>
              </div>
            </div>

            <div className="tracker-card">
              <div className="tracker-top">
                <span className="tracker-title">
                  <Droplets size={16} style={{ color: 'var(--blue)' }} />
                  Вода
                </span>
                {dayActivity.waterMl > 0 && (
                  <button
                    className="mini-pill-btn"
                    style={{ flex: 'none', padding: '4px 8px' }}
                    onClick={() => updateActivity({ waterMl: dayActivity.waterMl - 250 })}
                  >
                    -250
                  </button>
                )}
              </div>
              <div>
                <div className="tracker-main-val">
                  {(dayActivity.waterMl / 1000).toFixed(2)} л
                </div>
                <div className="tracker-sub">
                  Цель: {(goals.waterMl / 1000).toFixed(1)} л ({dayActivity.waterMl} мл)
                </div>
              </div>
              <div className="tracker-actions">
                <button
                  className="mini-pill-btn blue"
                  onClick={() => updateActivity({ waterMl: dayActivity.waterMl + 250 })}
                >
                  +250 мл
                </button>
                <button
                  className="mini-pill-btn"
                  onClick={() => updateActivity({ waterMl: dayActivity.waterMl + 500 })}
                >
                  +500 мл
                </button>
              </div>
            </div>
          </section>

          {/* Quick Search & Barcode Row */}
          <div className="search-trigger-row">
            <button
              className="search-trigger-btn"
              onClick={() => openSearchForMeal('lunch')}
            >
              <Search size={18} />
              <span>Поиск еды, курицы, товаров...</span>
            </button>
            <button
              className="scan-square-btn"
              onClick={() => setIsScannerOpen(true)}
              aria-label="Сканировать штрихкод"
            >
              <ScanBarcode size={24} />
            </button>
          </div>

          {/* Meals List */}
          {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((meal) => {
            const entries = dayLogs.filter((l) => l.meal === meal);
            const mealKcal = entries.reduce((sum, e) => sum + e.calories, 0);

            return (
              <div className="meal-card" key={meal}>
                <div className="meal-header">
                  <div className="meal-title-group">
                    <div className="meal-icon-box">{mealIcons[meal]}</div>
                    <div>
                      <div className="meal-name">{MEAL_LABELS[meal]}</div>
                      <div className="meal-kcal">{mealKcal} ккал</div>
                    </div>
                  </div>
                  <button
                    className="add-meal-btn"
                    onClick={() => openSearchForMeal(meal)}
                    aria-label={`Добавить в ${MEAL_LABELS[meal]}`}
                  >
                    <Plus size={20} />
                  </button>
                </div>

                {entries.length > 0 && (
                  <div className="meal-entries">
                    {entries.map((entry) => (
                      <div className="entry-row" key={entry.id}>
                        <div className="entry-info">
                          <div className="entry-name">{entry.productName}</div>
                          <div className="entry-meta">
                            {entry.amount} {UNIT_LABELS[entry.unit]} ({entry.gramsEquivalent} г) • Б:{' '}
                            {entry.protein} Ж: {entry.fat} У: {entry.carbs}
                          </div>
                        </div>
                        <div className="entry-right">
                          <span className="entry-kcal">{entry.calories} ккал</span>
                          <button
                            className="del-entry-btn"
                            onClick={() => handleDeleteEntry(entry.id)}
                            aria-label="Удалить запись"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </>
      ) : (
        /* Goals & Body Tab */
        <section className="card">
          <div className="modal-header">
            <div className="modal-title-wrap">
              <Flame size={20} className="accent-icon" />
              <h3>Мои нормы и параметры</h3>
            </div>
          </div>

          <div className="two-col-grid">
            <div>
              <label className="input-label">Цель калорий (ккал)</label>
              <input
                type="number"
                className="text-input"
                value={goals.calories}
                onChange={(e) =>
                  setGoals({ ...goals, calories: Math.max(500, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div>
              <label className="input-label">Мой вес (кг)</label>
              <input
                type="number"
                className="text-input"
                value={goals.weightKg}
                onChange={(e) =>
                  setGoals({ ...goals, weightKg: Math.max(30, Number(e.target.value) || 70) })
                }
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
                onChange={(e) =>
                  setGoals({ ...goals, protein: Math.max(0, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div>
              <label className="input-label">Жиры (г)</label>
              <input
                type="number"
                className="text-input"
                value={goals.fat}
                onChange={(e) =>
                  setGoals({ ...goals, fat: Math.max(0, Number(e.target.value) || 0) })
                }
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
                onChange={(e) =>
                  setGoals({ ...goals, carbs: Math.max(0, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div>
              <label className="input-label">Цель шагов</label>
              <input
                type="number"
                className="text-input"
                value={goals.steps}
                onChange={(e) =>
                  setGoals({ ...goals, steps: Math.max(1000, Number(e.target.value) || 10000) })
                }
              />
            </div>
          </div>

          <div className="form-group">
            <label className="input-label">Норма воды (мл)</label>
            <input
              type="number"
              className="text-input"
              value={goals.waterMl}
              onChange={(e) =>
                setGoals({ ...goals, waterMl: Math.max(500, Number(e.target.value) || 2000) })
              }
            />
          </div>

          <button
            className="secondary-btn"
            onClick={() => setIsCreateOpen(true)}
            style={{ marginTop: 8 }}
          >
            <PlusCircle size={18} className="accent-icon" />
            <span>Добавить свой продукт в базу</span>
          </button>
        </section>
      )}

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <button
          className={`nav-item ${activeTab === 'diary' ? 'active' : ''}`}
          onClick={() => setActiveTab('diary')}
        >
          <Utensils size={20} />
          <span>Дневник</span>
        </button>
        <button
          className="nav-item"
          onClick={() => setIsScannerOpen(true)}
        >
          <ScanBarcode size={20} />
          <span>Сканер</span>
        </button>
        <button
          className={`nav-item ${activeTab === 'goals' ? 'active' : ''}`}
          onClick={() => setActiveTab('goals')}
        >
          <Settings size={20} />
          <span>Нормы</span>
        </button>
      </nav>

      {/* Product Search Modal */}
      {isSearchOpen && (
        <div className="modal-overlay" onClick={() => setIsSearchOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Добавить в {MEAL_LABELS[targetMeal]}</h3>
              <button className="icon-btn" onClick={() => setIsSearchOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="search-bar-wrap">
              <input
                type="text"
                className="text-input"
                placeholder="Название (напр. куриная грудка, творог...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <button
                className="scan-square-btn"
                onClick={() => {
                  setIsSearchOpen(false);
                  setIsScannerOpen(true);
                }}
              >
                <ScanBarcode size={22} />
              </button>
            </div>

            {/* Cooking Method Quick Filters */}
            <div className="filter-chips">
              {[
                { id: 'all', label: 'Все' },
                { id: 'варён', label: 'Варёное' },
                { id: 'жарен', label: 'Жареное' },
                { id: 'запечён', label: 'Запечённое' },
                { id: 'копчён', label: 'Копчёное' },
                { id: 'сушён', label: 'Сушёное' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  className={`chip-btn ${prepFilter === chip.id ? 'active' : ''}`}
                  onClick={() => setPrepFilter(chip.id)}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="product-list">
              {filteredLocalProducts.map((item) => (
                <button
                  key={item.id}
                  className="product-card"
                  onClick={() => openPortionSelector(item)}
                >
                  <div>
                    <div className="product-card-title">{item.name}</div>
                    <div className="product-card-sub">
                      {item.brand} • Б:{item.protein} Ж:{item.fat} У:{item.carbs} на 100г
                    </div>
                  </div>
                  <div className="product-card-kcal">{item.calories} ккал</div>
                </button>
              ))}

              {isSearchingOnline && (
                <div className="empty-hint">Поиск в онлайн-базе магазинов...</div>
              )}

              {onlineResults.map((item) => (
                <button
                  key={item.id}
                  className="product-card"
                  onClick={() => openPortionSelector(item)}
                >
                  <div>
                    <div className="product-card-title">{item.name}</div>
                    <div className="product-card-sub">
                      {item.brand} • Б:{item.protein} Ж:{item.fat} У:{item.carbs} на 100г
                    </div>
                  </div>
                  <div className="product-card-kcal">{item.calories} ккал</div>
                </button>
              ))}

              {!isSearchingOnline &&
                filteredLocalProducts.length === 0 &&
                onlineResults.length === 0 && (
                  <div className="empty-hint">
                    Ничего не найдено. Нажми кнопку ниже, чтобы создать продукт вручную.
                  </div>
                )}
            </div>

            <button
              className="secondary-btn"
              style={{ marginTop: 12 }}
              onClick={() => {
                setNewName(searchQuery);
                setIsCreateOpen(true);
              }}
            >
              <Plus size={18} />
              <span>Создать свой продукт вручную</span>
            </button>
          </div>
        </div>
      )}

      {/* Portion & Unit Calculator Modal */}
      {selectedProduct && portionPreview && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{selectedProduct.name}</h3>
                <div className="meal-kcal">
                  {selectedProduct.brand} • {selectedProduct.calories} ккал / 100 г
                </div>
              </div>
              <button className="icon-btn" onClick={() => setSelectedProduct(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="form-group">
              <label className="input-label">Приём пищи</label>
              <select
                className="select-input"
                value={targetMeal}
                onChange={(e) => setTargetMeal(e.target.value as MealType)}
              >
                {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((m) => (
                  <option key={m} value={m}>
                    {MEAL_LABELS[m]}
                  </option>
                ))}
              </select>
            </div>

            <label className="input-label">Единица измерения</label>
            <div className="units-grid">
              {(['g', 'kg', 'ml', 'l', 'pcs', 'tbsp'] as UnitType[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  className={`unit-btn ${unit === u ? 'active' : ''}`}
                  onClick={() => handleUnitChange(u)}
                >
                  {UNIT_LABELS[u]}
                </button>
              ))}
            </div>

            <div className="two-col-grid">
              <div>
                <label className="input-label">Количество ({UNIT_LABELS[unit]})</label>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className="text-input"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                />
              </div>

              {unit === 'pcs' && (
                <div>
                  <label className="input-label">Вес 1 шт (г)</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    className="text-input"
                    value={customPieceWeight}
                    onChange={(e) => setCustomPieceWeight(e.target.value)}
                  />
                </div>
              )}

              {unit === 'tbsp' && (
                <div>
                  <label className="input-label">Вес 1 ст. л. (г)</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    className="text-input"
                    value={customTbspWeight}
                    onChange={(e) => setCustomTbspWeight(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="calc-preview-box">
              <div>
                <div className="calc-val" style={{ color: 'var(--accent)' }}>
                  {portionPreview.calories}
                </div>
                <div className="calc-lbl">ккал</div>
              </div>
              <div>
                <div className="calc-val">{portionPreview.protein}г</div>
                <div className="calc-lbl">Белки</div>
              </div>
              <div>
                <div className="calc-val">{portionPreview.fat}г</div>
                <div className="calc-lbl">Жиры</div>
              </div>
              <div>
                <div className="calc-val">{portionPreview.carbs}г</div>
                <div className="calc-lbl">Углеводы</div>
              </div>
            </div>

            <button className="primary-btn" onClick={handleAddFoodEntry}>
              <Check size={20} />
              <span>Добавить ({portionPreview.gramsEquivalent} г)</span>
            </button>
          </div>
        </div>
      )}

      {/* Create Custom Product Modal */}
      {isCreateOpen && (
        <div className="modal-overlay" onClick={() => setIsCreateOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Новый продукт (на 100 г)</h3>
              <button className="icon-btn" onClick={() => setIsCreateOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {barcodeNotice && (
              <div
                style={{
                  background: 'var(--accent-dim)',
                  color: 'var(--accent)',
                  padding: '10px 12px',
                  borderRadius: 12,
                  fontSize: 13,
                  marginBottom: 12,
                }}
              >
                {barcodeNotice}
              </div>
            )}

            <form onSubmit={handleSaveCustomProduct}>
              <div className="form-group">
                <label className="input-label">Название продукта *</label>
                <input
                  type="text"
                  required
                  className="text-input"
                  placeholder="Например: Творог Домик в деревне 5%"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>

              <div className="two-col-grid">
                <div>
                  <label className="input-label">Бренд / Магазин</label>
                  <input
                    type="text"
                    className="text-input"
                    placeholder="Пятёрочка / Магнит"
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                  />
                </div>
                <div>
                  <label className="input-label">Штрихкод (если есть)</label>
                  <input
                    type="tel"
                    className="text-input"
                    placeholder="460..."
                    value={newBarcode}
                    onChange={(e) => setNewBarcode(e.target.value)}
                  />
                </div>
              </div>

              <div className="two-col-grid">
                <div>
                  <label className="input-label">Калории (на 100г) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    inputMode="decimal"
                    className="text-input"
                    value={newKcal}
                    onChange={(e) => setNewKcal(e.target.value)}
                  />
                </div>
                <div>
                  <label className="input-label">Белки (г) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    inputMode="decimal"
                    className="text-input"
                    value={newProt}
                    onChange={(e) => setNewProt(e.target.value)}
                  />
                </div>
              </div>

              <div className="two-col-grid">
                <div>
                  <label className="input-label">Жиры (г) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    inputMode="decimal"
                    className="text-input"
                    value={newFat}
                    onChange={(e) => setNewFat(e.target.value)}
                  />
                </div>
                <div>
                  <label className="input-label">Углеводы (г) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    inputMode="decimal"
                    className="text-input"
                    value={newCarbs}
                    onChange={(e) => setNewCarbs(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="input-label">Вес 1 штуки в граммах (для расчёта по шт)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  className="text-input"
                  value={newPieceGrams}
                  onChange={(e) => setNewPieceGrams(e.target.value)}
                />
              </div>

              <button type="submit" className="primary-btn">
                <Check size={20} />
                <span>Сохранить и выбрать порцию</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Manual Steps Modal */}
      {isStepsModalOpen && (
        <div className="modal-overlay" onClick={() => setIsStepsModalOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Шаги за {formatDateRu(selectedDate).toLowerCase()}</h3>
              <button className="icon-btn" onClick={() => setIsStepsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="form-group">
              <label className="input-label">Количество шагов</label>
              <input
                type="number"
                inputMode="numeric"
                className="text-input"
                value={stepsInput}
                onChange={(e) => setStepsInput(e.target.value)}
                autoFocus
              />
            </div>
            <button
              className="primary-btn"
              onClick={() => {
                updateActivity({ steps: Math.max(0, parseInt(stepsInput, 10) || 0) });
                setIsStepsModalOpen(false);
              }}
            >
              <Check size={20} />
              <span>Сохранить шаги</span>
            </button>
          </div>
        </div>
      )}

      {/* Barcode Scanner Modal */}
      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onDetected={handleBarcodeDetected}
      />
    </div>
  );
}
