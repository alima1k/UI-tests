import {BasePage} from "../basePage";
import {Locator, Page} from "@playwright/test";

export class MyAdPage extends BasePage{
    protected pageName = "Мое объявление";

    readonly adTitle: Locator;
    readonly deleteButton: Locator;
    readonly deleteConfirmButton: Locator;

    constructor(page: Page) {
        super(page);
        this.adTitle = page.locator("[data-marker=\"ad-title\"]");
        this.deleteButton = page.locator("[data-marker=\"ad-actions-delete-button\"]");
        this.deleteConfirmButton = page.locator("[data-marker=\"delete-modal-confirm\"]");
    }

    protected root(): Locator {
        return this.adTitle;
    }

    getUid(): string {
        const uid = this.page.url().split("/").pop();
        if (!uid) {
            throw new Error("Не удалось извлечь UID из url");
        }
        return uid;
    }

    async deleteAd(){
        await this.deleteButton.click();
        await this.deleteConfirmButton.click();
    }
}
