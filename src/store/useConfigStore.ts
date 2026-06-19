import { create } from "zustand";
import { persist } from "zustand/middleware";
import { TradeRules, Category } from "../types";
import { mockTradeRules, mockCategories } from "../utils/mockData";
import { generateId } from "../utils/formatters";

interface ConfigState {
  tradeRules: TradeRules;
  categories: Category[];
  updateTradeRules: (partial: Partial<TradeRules>) => void;
  addCategory: (name: string, icon: string) => void;
  updateCategory: (id: string, data: Partial<Omit<Category, "id">>) => void;
  deleteCategory: (id: string) => void;
  toggleCategoryActive: (id: string) => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      tradeRules: mockTradeRules,
      categories: mockCategories,
      updateTradeRules: (partial) =>
        set((state) => ({
          tradeRules: { ...state.tradeRules, ...partial },
        })),
      addCategory: (name, icon) =>
        set((state) => ({
          categories: [
            ...state.categories,
            { id: generateId(), name, icon, active: true },
          ],
        })),
      updateCategory: (id, data) =>
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === id ? { ...cat, ...data } : cat
          ),
        })),
      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((cat) => cat.id !== id),
        })),
      toggleCategoryActive: (id) =>
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === id ? { ...cat, active: !cat.active } : cat
          ),
        })),
    }),
    {
      name: "config-storage",
    }
  )
);
