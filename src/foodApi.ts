import { ProductItem, UnitType } from './types';

export const BUILTIN_PRODUCTS: ProductItem[] = [
  // Куриная грудка в разных форматах
  { id: 'ch_breast_boiled', name: 'Куриная грудка (варёная)', brand: 'База блюд', calories: 137, protein: 29.8, fat: 1.8, carbs: 0, pieceWeight: 180, tbspWeight: 15 },
  { id: 'ch_breast_fried', name: 'Куриная грудка (жареная)', brand: 'База блюд', calories: 197, protein: 28.5, fat: 8.8, carbs: 0.5, pieceWeight: 160, tbspWeight: 15 },
  { id: 'ch_breast_baked', name: 'Куриная грудка (запечённая в духовке)', brand: 'База блюд', calories: 153, protein: 29.5, fat: 3.4, carbs: 0, pieceWeight: 170, tbspWeight: 15 },
  { id: 'ch_breast_smoked', name: 'Куриная грудка (копчёная)', brand: 'База блюд', calories: 184, protein: 24.5, fat: 9.2, carbs: 0.4, pieceWeight: 160, tbspWeight: 15 },
  { id: 'ch_breast_dried', name: 'Куриная грудка (сушёная / джерки)', brand: 'База блюд', calories: 295, protein: 62.0, fat: 3.5, carbs: 2.0, pieceWeight: 50, tbspWeight: 15 },
  { id: 'ch_breast_raw', name: 'Куриная грудка (сырая филе)', brand: 'База блюд', calories: 113, protein: 23.6, fat: 1.9, carbs: 0.4, pieceWeight: 200, tbspWeight: 15 },
  { id: 'ch_breast_steam', name: 'Куриная грудка (на пару)', brand: 'База блюд', calories: 132, protein: 29.0, fat: 1.6, carbs: 0, pieceWeight: 180, tbspWeight: 15 },

  // Куриное бедро / крылья
  { id: 'ch_thigh_boiled', name: 'Куриное бедро (варёное без кожи)', brand: 'База блюд', calories: 170, protein: 24.0, fat: 8.0, carbs: 0, pieceWeight: 110 },
  { id: 'ch_thigh_fried', name: 'Куриное бедро (жареное)', brand: 'База блюд', calories: 245, protein: 22.5, fat: 17.0, carbs: 0.5, pieceWeight: 100 },
  { id: 'ch_thigh_baked', name: 'Куриное бедро (запечённое)', brand: 'База блюд', calories: 210, protein: 23.5, fat: 12.8, carbs: 0, pieceWeight: 105 },

  // Говядина в разных форматах
  { id: 'beef_boiled', name: 'Говядина (варёная)', brand: 'База блюд', calories: 218, protein: 25.8, fat: 12.5, carbs: 0 },
  { id: 'beef_fried', name: 'Говядина (жареная / стейк)', brand: 'База блюд', calories: 275, protein: 26.2, fat: 18.8, carbs: 0 },
  { id: 'beef_baked', name: 'Говядина (запечённая)', brand: 'База блюд', calories: 232, protein: 26.0, fat: 14.0, carbs: 0 },
  { id: 'beef_stewed', name: 'Говядина (тушёная)', brand: 'База блюд', calories: 205, protein: 24.5, fat: 11.5, carbs: 0.8 },
  { id: 'beef_dried', name: 'Говядина (сушёная / вяленая)', brand: 'База блюд', calories: 315, protein: 56.0, fat: 7.5, carbs: 3.0 },

  // Индейка
  { id: 'turkey_boiled', name: 'Филе индейки (варёное)', brand: 'База блюд', calories: 130, protein: 25.4, fat: 2.8, carbs: 0 },
  { id: 'turkey_fried', name: 'Филе индейки (жареное)', brand: 'База блюд', calories: 185, protein: 24.8, fat: 9.2, carbs: 0.4 },
  { id: 'turkey_baked', name: 'Филе индейки (запечённое)', brand: 'База блюд', calories: 148, protein: 25.2, fat: 4.8, carbs: 0 },

  // Яйца
  { id: 'egg_boiled', name: 'Яйцо куриное (варёное)', brand: 'База блюд', calories: 155, protein: 12.6, fat: 10.6, carbs: 1.1, pieceWeight: 55 },
  { id: 'egg_fried', name: 'Яичница-глазунья (жареная)', brand: 'База блюд', calories: 196, protein: 13.6, fat: 14.8, carbs: 0.8, pieceWeight: 60 },
  { id: 'egg_omelet', name: 'Омлет с молоком (жареный)', brand: 'База блюд', calories: 165, protein: 10.5, fat: 12.6, carbs: 2.1, pieceWeight: 120 },

  // Молочные продукты (сметана, творог, молоко, кефир, сыр, йогурт, ряженка, сливки)
  { id: 'smetana_10', name: 'Сметана 10%', brand: 'База продуктов', calories: 119, protein: 3.0, fat: 10.0, carbs: 4.2, tbspWeight: 20 },
  { id: 'smetana_15', name: 'Сметана 15%', brand: 'База продуктов', calories: 162, protein: 2.6, fat: 15.0, carbs: 3.6, tbspWeight: 20 },
  { id: 'smetana_20', name: 'Сметана 20%', brand: 'База продуктов', calories: 206, protein: 2.5, fat: 20.0, carbs: 3.4, tbspWeight: 20 },
  { id: 'smetana_25', name: 'Сметана 25%', brand: 'База продуктов', calories: 248, protein: 2.4, fat: 25.0, carbs: 3.2, tbspWeight: 20 },
  { id: 'tvorog_0', name: 'Творог обезжиренный 0.5%', brand: 'База продуктов', calories: 85, protein: 18.0, fat: 0.5, carbs: 1.8, tbspWeight: 20 },
  { id: 'tvorog_5', name: 'Творог 5%', brand: 'База продуктов', calories: 121, protein: 17.2, fat: 5.0, carbs: 1.8, tbspWeight: 20 },
  { id: 'tvorog_9', name: 'Творог 9%', brand: 'База продуктов', calories: 159, protein: 16.7, fat: 9.0, carbs: 2.0, tbspWeight: 20 },
  { id: 'milk_15', name: 'Молоко 1.5%', brand: 'База продуктов', calories: 44, protein: 2.9, fat: 1.5, carbs: 4.8, tbspWeight: 15 },
  { id: 'milk_25', name: 'Молоко 2.5%', brand: 'База продуктов', calories: 52, protein: 2.8, fat: 2.5, carbs: 4.7, tbspWeight: 15 },
  { id: 'milk_32', name: 'Молоко 3.2%', brand: 'База продуктов', calories: 60, protein: 2.9, fat: 3.2, carbs: 4.7, tbspWeight: 15 },
  { id: 'kefir_1', name: 'Кефир 1%', brand: 'База продуктов', calories: 40, protein: 3.0, fat: 1.0, carbs: 4.0, tbspWeight: 15 },
  { id: 'kefir_25', name: 'Кефир 2.5%', brand: 'База продуктов', calories: 53, protein: 2.9, fat: 2.5, carbs: 4.0, tbspWeight: 15 },
  { id: 'ryazhenka_4', name: 'Ряженка 4%', brand: 'База продуктов', calories: 67, protein: 2.8, fat: 4.0, carbs: 4.2, tbspWeight: 15 },
  { id: 'cream_10', name: 'Сливки 10%', brand: 'База продуктов', calories: 118, protein: 2.7, fat: 10.0, carbs: 4.0, tbspWeight: 15 },
  { id: 'cream_20', name: 'Сливки 20%', brand: 'База продуктов', calories: 205, protein: 2.5, fat: 20.0, carbs: 3.7, tbspWeight: 15 },
  { id: 'greek_yogurt', name: 'Йогурт греческий натуральный 2%', brand: 'База продуктов', calories: 66, protein: 8.0, fat: 2.0, carbs: 4.0, tbspWeight: 20 },
  { id: 'cheese_ross', name: 'Сыр Российский 50%', brand: 'База продуктов', calories: 363, protein: 24.1, fat: 29.5, carbs: 0.3, pieceWeight: 25 },
  { id: 'cheese_light', name: 'Сыр лёгкий 15-20%', brand: 'База продуктов', calories: 255, protein: 30.0, fat: 15.0, carbs: 0, pieceWeight: 25 },

  // Гарниры (сухие и готовые)
  { id: 'buckwheat_boiled', name: 'Гречка (варёная на воде)', brand: 'База блюд', calories: 110, protein: 4.2, fat: 1.1, carbs: 21.3, tbspWeight: 25 },
  { id: 'buckwheat_dry', name: 'Гречка (сухая крупа)', brand: 'База блюд', calories: 313, protein: 12.6, fat: 3.3, carbs: 62.1, tbspWeight: 20 },
  { id: 'rice_boiled', name: 'Рис белый (варёный)', brand: 'База блюд', calories: 116, protein: 2.2, fat: 0.5, carbs: 24.9, tbspWeight: 25 },
  { id: 'rice_dry', name: 'Рис белый (сухой)', brand: 'База блюд', calories: 344, protein: 6.7, fat: 0.7, carbs: 78.9, tbspWeight: 20 },
  { id: 'oatmeal_boiled', name: 'Овсяная каша (на воде)', brand: 'База блюд', calories: 88, protein: 3.0, fat: 1.7, carbs: 15.0, tbspWeight: 25 },
  { id: 'potato_boiled', name: 'Картофель (варёный)', brand: 'База блюд', calories: 82, protein: 2.0, fat: 0.4, carbs: 16.7, pieceWeight: 100 },
  { id: 'potato_fried', name: 'Картофель (жареный)', brand: 'База блюд', calories: 192, protein: 2.8, fat: 9.5, carbs: 23.4 },
  { id: 'potato_baked', name: 'Картофель (запечённый)', brand: 'База блюд', calories: 95, protein: 2.1, fat: 0.5, carbs: 19.5, pieceWeight: 100 },

  // Масла, соусы, хлеб, овощи и фрукты
  { id: 'oil_sunflower', name: 'Масло подсолнечное', brand: 'База продуктов', calories: 899, protein: 0, fat: 99.9, carbs: 0, tbspWeight: 15 },
  { id: 'oil_olive', name: 'Масло оливковое', brand: 'База продуктов', calories: 884, protein: 0, fat: 100, carbs: 0, tbspWeight: 15 },
  { id: 'butter', name: 'Масло сливочное 82.5%', brand: 'База продуктов', calories: 748, protein: 0.5, fat: 82.5, carbs: 0.8, tbspWeight: 15 },
  { id: 'mayo_67', name: 'Майонез Провансаль 67%', brand: 'База продуктов', calories: 624, protein: 2.8, fat: 67.0, carbs: 2.6, tbspWeight: 20 },
  { id: 'bread_white', name: 'Хлеб белый (батон)', brand: 'База продуктов', calories: 265, protein: 7.5, fat: 2.9, carbs: 50.9, pieceWeight: 30 },
  { id: 'bread_rye', name: 'Хлеб ржаной (чёрный)', brand: 'База продуктов', calories: 214, protein: 6.6, fat: 1.2, carbs: 40.7, pieceWeight: 35 },
  { id: 'lavash', name: 'Лаваш тонкий армянский', brand: 'База продуктов', calories: 236, protein: 7.9, fat: 1.0, carbs: 47.8, pieceWeight: 100 },
  { id: 'banana', name: 'Банан (без кожуры)', brand: 'База продуктов', calories: 96, protein: 1.5, fat: 0.5, carbs: 21.0, pieceWeight: 120 },
  { id: 'apple', name: 'Яблоко свежее', brand: 'База продуктов', calories: 47, protein: 0.4, fat: 0.4, carbs: 9.8, pieceWeight: 150 },
  { id: 'cucumber', name: 'Огурец свежий', brand: 'База продуктов', calories: 15, protein: 0.8, fat: 0.1, carbs: 2.8, pieceWeight: 100 },
  { id: 'tomato', name: 'Помидор свежий', brand: 'База продуктов', calories: 20, protein: 1.1, fat: 0.2, carbs: 3.7, pieceWeight: 110 },
];

export function calculateGramsEquivalent(
  amount: number,
  unit: UnitType,
  pieceWeight = 100,
  tbspWeight = 15
): number {
  switch (unit) {
    case 'g':
      return amount;
    case 'kg':
      return amount * 1000;
    case 'ml':
      return amount;
    case 'l':
      return amount * 1000;
    case 'pcs':
      return amount * pieceWeight;
    case 'tbsp':
      return amount * tbspWeight;
    default:
      return amount;
  }
}

export function calculateNutrition(
  product: ProductItem,
  amount: number,
  unit: UnitType,
  customPieceWeight?: number,
  customTbspWeight?: number
) {
  const grams = calculateGramsEquivalent(
    amount,
    unit,
    customPieceWeight ?? product.pieceWeight ?? 100,
    customTbspWeight ?? product.tbspWeight ?? 15
  );
  const ratio = grams / 100;

  return {
    gramsEquivalent: Math.round(grams * 10) / 10,
    calories: Math.round(product.calories * ratio),
    protein: Math.round(product.protein * ratio * 10) / 10,
    fat: Math.round(product.fat * ratio * 10) / 10,
    carbs: Math.round(product.carbs * ratio * 10) / 10,
  };
}

function mapOffProduct(raw: any): ProductItem | null {
  if (!raw) return null;
  const name = raw.product_name_ru || raw.product_name || raw.generic_name_ru || raw.generic_name;
  if (!name || typeof name !== 'string' || !name.trim()) return null;

  const n = raw.nutriments || {};
  const kcal =
    Number(n['energy-kcal_100g']) ||
    Number(n['energy-kcal']) ||
    (Number(n['energy_100g']) ? Math.round(Number(n['energy_100g']) / 4.184) : 0);

  const protein = Number(n['proteins_100g'] ?? n['proteins'] ?? 0);
  const fat = Number(n['fat_100g'] ?? n['fat'] ?? 0);
  const carbs = Number(n['carbohydrates_100g'] ?? n['carbohydrates'] ?? 0);

  if (kcal === 0 && protein === 0 && fat === 0 && carbs === 0) {
    return null;
  }

  return {
    id: `off_${raw.code || raw._id || Math.random().toString(36).slice(2)}`,
    name: name.trim(),
    brand: raw.brands ? String(raw.brands).split(',')[0].trim() : 'Онлайн-база',
    barcode: raw.code ? String(raw.code) : undefined,
    calories: Math.round(kcal),
    protein: Math.round(protein * 10) / 10,
    fat: Math.round(fat * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    pieceWeight: 100,
    tbspWeight: 15,
  };
}

async function queryOff(term: string): Promise<ProductItem[]> {
  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
      term
    )}&search_simple=1&action=process&json=1&page_size=25&fields=code,product_name,product_name_ru,brands,nutriments`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) return [];

    const data = await res.json();
    if (!Array.isArray(data?.products)) return [];
    return data.products
      .map(mapOffProduct)
      .filter((p: ProductItem | null): p is ProductItem => p !== null);
  } catch {
    return [];
  }
}

export async function searchOnlineProducts(query: string): Promise<ProductItem[]> {
  const clean = query.trim();
  if (!clean) return [];

  let items = await queryOff(clean);

  if (items.length === 0 && clean.includes(' ')) {
    const words = clean.split(/\s+/).filter((w) => w.length >= 3);
    for (const w of words) {
      const sub = await queryOff(w);
      if (sub.length > 0) {
        items = sub;
        break;
      }
    }
  }

  return items;
}

export async function fetchProductByBarcode(barcode: string): Promise<ProductItem | null> {
  const clean = barcode.replace(/\D/g, '');
  if (!clean) return null;

  const endpoints = [
    `https://world.openfoodfacts.org/api/v2/product/${clean}.json?fields=code,product_name,product_name_ru,brands,nutriments`,
    `https://ru.openfoodfacts.org/api/v2/product/${clean}.json?fields=code,product_name,product_name_ru,brands,nutriments`,
    `https://world.openfoodfacts.net/api/v2/product/${clean}.json?fields=code,product_name,product_name_ru,brands,nutriments`,
  ];

  for (const url of endpoints) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) continue;

      const data = await res.json();
      if (data?.status === 1 && data?.product) {
        const mapped = mapOffProduct({ ...data.product, code: clean });
        if (mapped) return mapped;
      }
    } catch {
      // Переходим к резервному зеркалу
    }
  }

  return null;
}
