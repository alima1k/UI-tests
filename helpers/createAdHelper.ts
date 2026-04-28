import {APIRequestContext} from "@playwright/test";
import {AdId, CreateAdDto} from "./types";
import * as fs from "node:fs";
import * as path from "node:path";


/*
    Хелпер для создания объявлений по API
    Отправляет POST /api/v1/advertisement для каждого dto и возвращает список id созданных объявлений
    Использвание: const ids = await createAds(api, token, ads, filePath); перед тестами, чтобы обеспечить наличие данных
    и их дальнейшую очистку после с помощью списка ids
 */
export async function createAds(
    api: APIRequestContext,
    token: string,
    ads: CreateAdDto[]
): Promise<AdId[]> {
    const createdAds: AdId[] = [];
    const filePath = path.resolve("fixtures/image/photo.jpg");

    for (const ad of ads) {
        const response = await api.post("/api/v1/advertisement", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            multipart: {
                title: ad.title,
                description: ad.description,
                price: ad.price,
                photos: fs.createReadStream(filePath),
            },

        });

        if (response.status() !== 201) {
            throw new Error(`Unable to create ad: ${response.status()}`);
        };

        const body = await response.json();
        createdAds.push({ id: body.id });
    }

    return createdAds;
}
