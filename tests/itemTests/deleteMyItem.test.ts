import {test} from "../../fixtures/auth.fixture";
import {MyAdsPage} from "../../pages/myAdsPage/myAdsPage";
import {MainPage} from "../../pages/mainPage/mainPage";
import {generateAds} from "../../helpers/adFactoryHelper";
import {createAds} from "../../helpers/createAdHelper";
import {deleteAds} from "../../helpers/deleteAdsHelper";


test.describe("Удаление", async () => {

    let createdAds = [];

    test.beforeEach(async ({api, auth}) => {
        const ads = generateAds("Объявление", 1);
        createdAds = await createAds(api, auth.token, ads);
    });

    test.afterEach(async ({ api, auth }) => {
        if (createdAds.length > 0) {
            await deleteAds(api, auth.token, createdAds);
            createdAds = [];
        }
    });

    test("Успешное удаление своего объявления", async({ authedPage }) =>{
        //arrange
        const mainPage = new MainPage(authedPage);
        const myAdsPage = new MyAdsPage(authedPage);

        //act - удаление
        await mainPage.openMyAdsPage();
        await myAdsPage.waitForOpen();
        const {uid, adPage} = await myAdsPage.getFirstAd();
        await adPage.deleteAd();

        //assert - проверка отсутствия в профиле
        await myAdsPage.waitForOpen();
        await myAdsPage.reloadPage();
        await myAdsPage.assertAdAbsent(uid);

        //assert - порверка отсутствия на главной
        await mainPage.openMainPage();
        await mainPage.reloadPage();
        await mainPage.assertAdAbsent(uid);
    });
});
