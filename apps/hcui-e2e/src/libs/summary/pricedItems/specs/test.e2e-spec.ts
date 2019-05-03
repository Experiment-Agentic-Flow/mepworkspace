import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";

describe('Test seeding data', () => {
  it('should seed data', async () => {
    const seeder = new SeedDataUtils();        

    try {
      const uuid = await seeder.login(
          process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

      await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

      await seeder.seedData(
        'TEST DATA',
        '0000001',
        'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\E1.1 - Trimble WCO.pdf',
        takeoffData);
    }
    catch(error) {
      console.log(error);
    }


  });
});