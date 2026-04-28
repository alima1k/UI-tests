import {CreateAdDto} from "./types";

/*
Данный хелпер генерирует заданное число объявлений с названием, в котором присутствует передаваемое слово
baseTitle - слово, которое должно быть в названии
count - кол-во сгенерированных объявлений
*/
export function generateAds(baseTitle: string, count: number): CreateAdDto[] {
    const createAdDto: CreateAdDto[] = [];

    for (let i = 1; i <= count; i++) {
        createAdDto.push({
            title: String(baseTitle + i),
            description: "Тестовое описание",
            price: i * 100,
        });
    }

    return createAdDto;
}
