import {APIRequestContext} from "@playwright/test";
import {AdId} from "./types";

/*
    Хелпер для удаления объявлений по списку id
    Делает DELETE /api/v1/advertisement?id={id} для каждого объявления
    Удаление идемпотентно, так как статусы 204, 404, 403 считаются успешными
    Использование: await deleteAds(api, token, [{ id: "..." }, { id: "..." }])
*/

export async function deleteAds(
    api: APIRequestContext,
    token: string,
    ads: AdId[]
) {

    /*
        Удаление принимает статусы 204, 404, 403
        API возвращает 403 при повторном удалении своего объявления, поэтому статус включён в разрешённые,
        несмотря на логическую несостыковку. Это нужно для очистки данных после упавших тестов удаления например
    */
    const allowedStatuses = [204, 404, 403];

    for (const ad of ads) {

        const response = await api.delete(`/api/v1/advertisement?id=${ad.id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const status = response.status();
        if (!allowedStatuses.includes(status)) {
            throw new Error(`Delete failed for ${ad.id}: ${status}`);
        }
    }
}

/*
    Хелпер для очистки объявлений пользователя
    Запрашивает GET /api/v1/my/advertisements, берёт items и удаляет все объявления через deleteAds.
    Использование: await deleteAllAds(api, token) перед тестом, чтобы гарантировать, что аккаунт пустой
*/
export async function deleteAllAds(
    api: APIRequestContext,
    token: string,
){
    const response = await api.get("/api/v1/my/advertisements", {
        headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status() !== 200) {
        throw new Error(`Error getting my advertisements: ${response.status()}`);
    }

    const body = await response.json() as {items: AdId[]};

    const ads = body.items ?? [];

    if (ads.length === 0) {
        return;
    }
    await deleteAds(api, token, ads);
}
