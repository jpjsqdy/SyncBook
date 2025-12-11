export type ViewMode = 'day' | 'week' | 'month' | 'year';

export const getStartOfDay = (date: Date): Date => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};

export const getEndOfDay = (date: Date): Date => {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
};

export const getStartOfWeek = (date: Date): Date => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
};

export const getEndOfWeek = (date: Date): Date => {
    const d = getStartOfWeek(date);
    d.setDate(d.getDate() + 6);
    d.setHours(23, 59, 59, 999);
    return d;
};

export const getStartOfMonth = (date: Date): Date => {
    const d = new Date(date);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
};

export const getEndOfMonth = (date: Date): Date => {
    const d = new Date(date);
    d.setMonth(d.getMonth() + 1);
    d.setDate(0);
    d.setHours(23, 59, 59, 999);
    return d;
};

export const getStartOfYear = (date: Date): Date => {
    const d = new Date(date);
    d.setMonth(0, 1);
    d.setHours(0, 0, 0, 0);
    return d;
};

export const getEndOfYear = (date: Date): Date => {
    const d = new Date(date);
    d.setMonth(11, 31);
    d.setHours(23, 59, 59, 999);
    return d;
};

export const addDays = (date: Date, amount: number): Date => {
    const d = new Date(date);
    d.setDate(d.getDate() + amount);
    return d;
};

export const addMonths = (date: Date, amount: number): Date => {
    const d = new Date(date);
    d.setMonth(d.getMonth() + amount);
    return d;
};

export const addYears = (date: Date, amount: number): Date => {
    const d = new Date(date);
    d.setFullYear(d.getFullYear() + amount);
    return d;
};

export const formatDateLabel = (date: Date, mode: ViewMode): string => {
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();

    switch (mode) {
        case 'day':
            return `${y}年${m}月${d}日`;
        case 'week': {
            const start = getStartOfWeek(date);
            const end = getEndOfWeek(date);
            return `${start.getMonth() + 1}月${start.getDate()}日 - ${end.getMonth() + 1}月${end.getDate()}日`;
        }
        case 'month':
            return `${y}年${m}月`;
        case 'year':
            return `${y}年`;
    }
};
