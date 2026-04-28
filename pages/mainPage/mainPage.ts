import { Locator, Page, expect } from "@playwright/test";
import {BasePage} from "../basePage";
import {isSortedAsc, isTitlesCompare} from "../../helpers/adsListHelper";
import {getRandomText, parsePrice} from "../../helpers/stringHelper";

export class MainPage extends BasePage {
    protected pageName = "Главная страница";

    readonly header: Locator;
    readonly mobileMenuButton: Locator;
    readonly loginButtonDesktop: Locator;
    readonly loginButtonMobile: Locator;
    readonly myAdsBtn: Locator;
    readonly userMenuBtn: Locator;
    readonly loginModal: Locator;
    readonly searchInput: Locator;
    readonly createButton: Locator;
    readonly sortButton: Locator;
    readonly adsPrices: Locator;
    readonly adsTitles: Locator;

    readonly notFoundStateTitle: Locator;
    readonly notFoundStateDescription: Locator;
    readonly notFoundStateIcon: Locator;
    readonly notFoundStateCreateButton: Locator;

    constructor(page: Page) {
        super(page);
        this.header = page.locator("header");
        this.mobileMenuButton = page.locator("[data-marker=\"mobile-menu-button\"]");
        this.loginButtonDesktop = page.locator("[data-marker=\"login-button-desktop\"]");
        this.loginButtonMobile = page.locator("[data-marker=\"login-button-mobile\"]");
        this.myAdsBtn = page.locator("[data-marker=\"my-ads-link\"]");
        this.userMenuBtn = page.locator("[data-marker=\"user-menu-button\"]");
        this.loginModal = page.locator("[data-marker=\"login-modal-content\"]");
        this.searchInput = page.locator("[data-marker=\"search-input\"]");
        this.createButton = page.locator("[data-marker=\"create-ad-button-desktop\"]");
        this.sortButton = page.locator("[data-marker=\"sort-button\"]");
        this.adsPrices = page.locator("[data-marker=\"ad-card-price\"]");
        this.adsTitles = page.locator("[data-marker=\"ad-card-title\"]");

        this.notFoundStateTitle = page.locator( "h3", { hasText : "Ничего не найдено" });
        this.notFoundStateDescription = page.locator("p", {hasText : "Задайте запрос по-другому или"});
        this.notFoundStateIcon = page.locator("img[alt='Ничего не найдено']");
        this.notFoundStateCreateButton = page.locator("button", { hasText : "Создать объявление"});
    }

    protected root(): Locator {
        return this.header;
    }

    async openMainPage() {
        await this.page.goto("/");
        await this.waitForOpen();
    }

    async openMyAdsPage() {
        await this.myAdsBtn.click();
    }

    async openLoginDesktop() {
        await this.loginButtonDesktop.click();
    }
    async openLoginMobile() {
        await this.loginButtonMobile.click();
    }

    async assertUserIsLoggedIn() {
        await expect(
            this.userMenuBtn,
            "Пользователь не авторизован")
            .toBeVisible();
    }

    async fillRandomSearchInput(length: number) {
        const randomInput = getRandomText(length);
        await this.fillSearchInput(randomInput);
    }

    async fillSearchInput(input: string) {
        await this.fill(this.searchInput, input);
    }

    async assertSearchNotFoundStateVisible(){
        await expect(
            this.notFoundStateTitle,
            "Заголовок состояния \"Ничего не найдено\" не отображается"
        ).toBeVisible();
        await expect(
            this.notFoundStateDescription,
            "Описание состояния \"Ничего не найдено\" не отображается"
        ).toBeVisible();
        await expect(
            this.notFoundStateIcon,
            "Изображение для состояния \"Ничего не найдено\" не отображается"
        ).toBeVisible();
        await expect(
            this.notFoundStateCreateButton,
            "Кнопка создания объявления при состоянии \"Ничего не найдено\" не отображается"
        ).toBeVisible();
    }


    async assertAdAbsent(uid: string){
        const adLink = this.page.locator(`a[href*="/advertisements/${uid}"]`);

        do{
            await expect(adLink,  "Объявление все еще видно на главной").toHaveCount(0);
        } while (await this.scrollToEnd());
    }

    async getPrices(count: number): Promise<number[]> {
        const prices: number[] = [];
        const length = Math.min(count, await this.adsPrices.count());

        for (let i = 0; i < length; i++) {
            const price = await this.adsPrices.nth(i).innerText();
            prices.push(parsePrice(price));
        }

        return prices;
    }

    async assertTitlesHaveKeywords(titles: string[], words: string){
        expect(isTitlesCompare(titles, words)).toBeTruthy();
    }

    async assertPricesSortedAsc(prices: number[]) {
        expect(isSortedAsc(prices)).toBeTruthy();
    }

    async getTitles(count: number): Promise<string[]> {
        const titles: string[] = [];
        const length = Math.min(count, await this.adsTitles.count());
        for (let i = 0; i < length; i++) {
            const title = String(await this.adsTitles.nth(i).allInnerTexts());
            titles.push(title);
        }

        return titles;
    }

    private sortOption(option: "newest" | "oldest" | "cheapest" | "expensive"): Locator {
        const map = {
            newest: this.page.locator("[data-marker=\"sort-option-newest\"]"),
            oldest: this.page.locator("[data-marker=\"sort-option-oldest\"]"),
            cheapest: this.page.locator("[data-marker=\"sort-option-cheapest\"]"),
            expensive: this.page.locator("[data-marker=\"sort-option-expensive\"]"),
        };

        return map[option];
    }

    async setSortOption(option: "newest" | "oldest" | "cheapest" | "expensive") {
        await this.click(this.sortButton);
        await this.click(this.sortOption(option));
    }

    protected async scrollToEnd(): Promise<boolean> {
        const respPromise = this.page.waitForResponse((res) => {
            if (!res.ok()) return false;
            if (res.request().method() !== "GET") return false;

            const u = new URL(res.url());

            return (
                u.pathname === "/api/v1/advertisements" &&
                u.searchParams.has("offset") &&
                u.searchParams.get("limit") === "24"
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
