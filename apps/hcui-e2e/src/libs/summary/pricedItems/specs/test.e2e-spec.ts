import { SeedDataUtils } from "../utils/seed-data.util";
import { browser } from "protractor";

describe('Test seeding data', () => {
  it('should seed data', () => {
    browser.driver.manage().window().maximize();
    browser.driver.get(browser.baseUrl);

    const seeder = new SeedDataUtils();

    return seeder.login(
      process.env.E2E_USER_NAME,
      process.env.E2E_USER_PWD,
      process.env.E2E_USER_CUSTOMER_ID).toPromise().then(token => console.log(token));
  });
});