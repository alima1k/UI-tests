import { test } from "../../fixtures/auth.fixture";
import {MyAdsPage} from "../../pages/myAdsPage/myAdsPage";
import {MainPage} from "../../pages/mainPage/mainPage";

test.describe("Мои объявления", async () => {

    test("Открытие страницы Мои объявления", async ( {authedPage} ) => {
        //arrange
        const mainPage = new MainPage(authedPage);
        const myAdsPage = new MyAdsPage(authedPage);

        //act
        await mainPage.openMainPage();
        await mainPage.openMyAdsPage();

        //assert
        await myAdsPage.waitForOpen();
        await myAdsPage.waitForUrl(/\/my\/advertisements/);
    });

    test("Показывается Empty State, если объявлений нет", async ( {emptyAuthedPage} ) => {
        //arrange
        const mainPage = new MainPage(emptyAuthedPage);
        const myAdsPage = new MyAdsPage(emptyAuthedPage);

        //act
        await mainPage.openMyAdsPage();

        //assert
        await myAdsPage.waitForOpen();
        await myAdsPage.assertEmptyStateTitleIsVisible();
    });
});
