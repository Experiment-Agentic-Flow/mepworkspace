import { browser, by, protractor } from "protractor";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";


const until = protractor.ExpectedConditions;
const fileName = 'E1.1 - Trimble WCO.pdf';
const estimateName = 'A test estimate';

async function login() {
    await browser.navigate().to(process.env.E2E_BASE_URL);
    const url = await browser.driver.getCurrentUrl();

    if(/^https:\/\/identity-(stg|dev)\.trimble\.com/.test(url)) {
        await browser.driver.findElement(by.id('user')).sendKeys(process.env.E2E_USER_NAME);
        await browser.driver.findElement(by.id('password')).sendKeys(process.env.E2E_USER_PWD);
        await browser.driver.findElement(by.id('signin')).click();
    }

    await browser.wait(until.urlContains('estimates'), 10000)   
}

async function seedData() {
    const seeder = new SeedDataUtils();
    await seeder.login(process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);
    await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

    //await seeder.deleteAllEstimates();

    await seeder.seedData(
        estimateName,
        '0000001',
        'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
        takeoffData);
}

async function selectedEstimate(estimateName: string) {
    await browser.element(by.css(`[data-test='estimate-name:${estimateName}']`)).click();
}

describe('test', () => {
    beforeAll(async () => {
        await seedData();
    });

    it('should', async () => {
        await login();
        await selectedEstimate(estimateName);
        await browser.wait(until.urlContains('takeoff'), 10000)   
        await browser.element(by.css(`[data-test='drop-down-arrow']`)).click();
        await browser.element(by.css(`[data-test='summary-link']`)).click();
    });
})