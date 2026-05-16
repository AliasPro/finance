export type Operation={
    type: 'income' | 'expense';
    category: string;
    amount: number;
    date?: string;
    comment?: string;
    id?: number;
    category_id?: number;
}