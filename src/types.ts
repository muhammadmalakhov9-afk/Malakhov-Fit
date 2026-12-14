export type UnitType = 'g' | 'kg' | 'ml' | 'l' | 'pcs' | 'tbsp';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface ProductItem {
  id: string;
  name: string;
  brand?: string;
  barcode?: string;
  // КБЖУ строго на 100 г / 100 мл базового веса
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  // Вес 1 штуки (в граммах/мл) и 1 столовой ложки (по умолчанию 100 и 15)
  pieceWeight?: number;
  tbspWeight?: number;
  isCustom?: boolean;
}

export interface FoodLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  meal: MealType;
  productName: string;
  brand?: string;
  amount: number;
  unit: UnitType;
  gramsEquivalent: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  createdAt: number;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  steps: number;
  waterMl: number;
}

export interface UserGoals {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  steps: number;
  waterMl: number;
  weightKg: number;
}

export const UNIT_LABELS: Record<UnitType, string> = {
  g: 'г',
  kg: 'кг',
  ml: 'мл',
  l: 'л',
  pcs: 'шт',
  tbsp: 'ст. л.',
};

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Завтрак',
  lunch: 'Обед',
  dinner: 'Ужин',
  snack: 'Перекус',
};
