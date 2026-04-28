import {MainPage} from "../../pages/mainPage/mainPage";
import {test} from "../../fixtures/auth.fixture";
import {createAds} from "../../helpers/createAdHelper";
import {deleteAds} from "../../helpers/deleteAdsHelper";
import {generateAds} from "../../helpers/adFactoryHelper";


test.describe("Поиск", async () => {

    const baseInput = "ноутбук";
    const numberForAsserts = 5;

    let createdAds = [];

    test.beforeEach(async ({ api, auth }) => {
        const ads = generateAds(baseInput, 4);
        createdAds = await createAds(api, auth.token, ads);
    });

    test.afterEach(async ({ api, auth }) => {
        if (createdAds.length > 0) {
            await deleteAds(api, auth.token, createdAds);
            createdAds = [];
        }
    });

    test("Поиск несуществующего объявления, показывается 'Ничего не найдено'", async ({page}) => {
        //arrange
        const mainPage = new MainPage(page);

        //act
        await mainPage.openMainPage();
        await mainPage.fillRandomSearchInput(30);

        //assert
        await mainPage.assertSearchNotFoundStateVisible();
    });

    test("Успешный поиск и сортировка", async ({page}) => {
        //arrange
        const mainPage = new MainPage(page);

        //act
        await mainPage.openMainPage();
        await mainPage.fillSearchInput(baseInput);
        await mainPage.setSortOption("cheapest");

        const titles = await mainPage.getTitles(numberForAsserts);
        const prices = await mainPage.getPrices(numberForAsserts);

        //assert
        await mainPage.assertTitlesHaveKeywords(titles, baseInput);
        await mainPage.assertPricesSortedAsc(prices);

    });
});
