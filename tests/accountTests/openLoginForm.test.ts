import { test } from "@playwright/test";
import {LoginPopupPage} from "../../pages/loginPopupPage/loginPopupPage";
import {MainPage} from "../../pages/mainPage/mainPage";
import {getUserData} from "../../helpers/authHelper";

test.describe("Проверки попапа с авторизацией", () => {
    test("Успешная авторизация", async ({ page }) => {
        //arrange
        const loginPopupPage = new LoginPopupPage(page);
        const mainPage = new MainPage(page);
        const {email, password} = getUserData();

        //act
        await mainPage.openMainPage();
        await mainPage.openLoginDesktop();
        await loginPopupPage.login(email, password);

        //assert
        await mainPage.waitForOpen();
        await mainPage.assertUserIsLoggedIn();
    });

    test("Переход на регистрацию по кнопке на Desktop", async ({ page }) => {
        //arrange
        const loginPopup = new LoginPopupPage(page);
        const mainPage = new MainPage(page);

        //act
        await mainPage.openMainPage();
        await mainPage.openLoginDesktop();
        await loginPopup.clickRegisterBtn();

        //assert
        await loginPopup.waitForUrl(/\/auth\/register/);
    });

    test("Ошибки авторизации с пустыми полями", async ({ page }) => {
        //arrange
        const loginPopup = new LoginPopupPage(page);
        const mainPage = new MainPage(page);

        //act
        await mainPage.openMainPage();
        await mainPage.openLoginDesktop();
        await loginPopup.clickLoginBtn();

        //assert
        await loginPopup.assertEmailErrorIsVisible();
        await loginPopup.assertPasswordErrorIsVisible();
    });
});
