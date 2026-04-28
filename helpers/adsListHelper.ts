/*
    Хелпер для проверки, что все переданные названия содержат указанную подстроку
*/
export function isTitlesCompare(titles: string[], words: string): boolean{
    return titles.every((title) => title.toLowerCase().includes(words.toLowerCase()));
}

/*
    Хелпер для проверки, что массив цен отсортирован по возрастанию
*/
export function isSortedAsc(array: number[]): boolean {
    for (let i = 1; i < array.length; i++) {
        if (array[i] < array[i-1]) {
            return false;
        }
    }
    return true;
}
