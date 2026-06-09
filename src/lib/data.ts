import type { Category } from "./types";
import { addCategory } from "./firebase-services";
import type { Firestore } from "firebase/firestore";

export const initialCategories: Omit<Category, "id">[] = [
    { name: "Work", emoji: "💼" },
    { name: "Personal", emoji: "👤" },
    { name: "Health", emoji: "❤️" },
    { name: "Shopping", emoji: "🛒" },
];

export const seedInitialCategories = (firestore: Firestore, userId: string) => {
    const categoryPromises = initialCategories.map(category => {
        return addCategory(firestore, userId, category);
    });
    return Promise.all(categoryPromises);
};
