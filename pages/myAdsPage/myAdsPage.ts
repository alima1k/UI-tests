import { Locator, Page, expect } from "@playwright/test";
import {BasePage} from "../basePage";
import {MyAdPage} from "../myAdPage/myAdPage";

export class MyAdsPage extends BasePage {
    protected pageName = "Мои объявления";

    readonly emptyStateTitle: Locator;
    readonly myAdsTitle: Locator;
    readonly myAdCards: Locator;

    constructor(page: Page) {
        super(page);
        this.myAdsTitle = page.locator("[data-marker=\"my-ads-title\"]");
        this.emptyStateTitle = page.locator("[data-marker=\"empty-state-title\"]");
        this.myAdCards = page.locator("[data-marker=\"my-ad-card\"]");
    }

    protected root(): Locator {
        return this.myAdsTitle;
    }

    async assertEmptyStateTitleIsVisible() {
        await expect(
            this.emptyStateTitle,
            "Заголовок заглушки отсутствия объявлений не отображается")
            .toBeVisible();
    }

    async getFirstAd(): Promise<{uid: string, adPage: MyAdPage}> {
        const firstAd = this.myAdCards.first();
        await expect(
            firstAd,
            "В профиле нет объявлений"
        ).toBeVisible();

        const firstAdLink = this.getLink(firstAd);

        await expect(firstAdLink,  "Не получилось извлечь ссылку на карточку").toHaveCount(1);

        await this.clickAndWaitForUrl(firstAdLink, /\/advertisements\/[^/?#]+/);

        const adPage = new MyAdPage(this.page);

        return {uid: adPage.getUid(), adPage};
    }

    protected getLink(card : Locator):Locator {
        return card.locator("a[href*=\"/advertisements/\"]");
    }

    async assertAdAbsent(uid: string){
        const adLink = this.page.locator(`a[href*="/advertisements/${uid}"]`);

        do{
            await expect(adLink,  "Ссылка все еще видна в профиле").toHaveCount(0);
        } while (await this.scrollToEnd());
    }

    protected async scrollToEnd(): Promise<boolean> {
        const respPromise = this.page.waitForResponse((res) => {
            if (!res.ok()) return false;
            if (res.request().method() !== "GET") return false;

            const u = new URL(res.url());

            return (
                u.pathname === "/api/v1/my/advertisements" &&
                u.searchParams.has("cursor") &&
                u.searchParams.get("limit") === "12"
            );
        }, {timeout: 5000});

        await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

        try {
            const response = await respPromise;
            const data = await response.json();
            return data.has_next;
        } catch {
            return false;
        }
    }

}
