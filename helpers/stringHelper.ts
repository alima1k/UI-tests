/*
    Хелпер для генерации случайной строки фиксированной длины из латинских букв
    length - нужная длина строки
 */
export function getRandomText(length: number) {
    const chars = "abcdefghijklmnopqrstuvwxyz";
    let result = "";

    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}
/*
    Хелпер для парсинга текстового представления цены.
    Использование: parsePrice("1 300 ₽") = 1300
 */
export function parsePrice(text: string): number {
    const str = text.trim().toLowerCase();

    if (str.includes("бесплатно")) return 0;

    const digits = str.replace(/\D/g, "");
    if (!digits) throw new Error(`Cannot parse price from: "${text}"`);

    return Number(digits);
}
