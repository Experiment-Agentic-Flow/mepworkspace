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
        takeoffData
        // [
        //   {
        //     id: '1',
        //     systemName: 'Chilled Water (Return)',
        //     itemName: 'Type L Hard Copper Tube PE',
        //     type: 'Pipe',
        //     quantity: 4,
        //     unitPrice: 1.56,
        //     unitLabor: 0.039,
        //     estimateId: ''
        //   },
        //   {
        //       id: '2',
        //       systemName: 'Chilled Water (Return)',
        //       itemName: 'PC607 90 Elbow PxP',
        //       type: 'Elbow',
        //       quantity: 16,
        //       unitPrice: 5.32,
        //       unitLabor: 0.104,
        //       estimateId: ''
        //   },
        //   {
        //       id: '3',
        //       systemName: 'Chilled Water (Return)',
        //       itemName: '611 Tee Straight CxCxC',
        //       type: 'Tee',
        //       quantity: 5,
        //       unitPrice: 51.53,
        //       unitLabor: 0.669,
        //       estimateId: ''
        //   },
        //   {
        //       id: '4',
        //       systemName: 'Chilled Water (Return)',
        //       itemName: '600-2 Fitting Reducer FtgxC',
        //       type: 'Reducer',
        //       quantity: 7,
        //       unitPrice: 2767.00,
        //       unitLabor: 0.494,
        //       estimateId: ''
        //   },
        //   {
        //       id: '5',
        //       systemName: 'Chilled Water (Return)',
        //       itemName: '702 Eccentric Cplg CxC',
        //       type: '',
        //       quantity: 10,
        //       unitPrice: 0.00,
        //       unitLabor: 0.000,
        //       estimateId: ''
        //   },
        //   {
        //       id: '6',
        //       systemName: 'Chilled Water (Return)',
        //       itemName: '619 Air Chamber Fitting x6',
        //       type: 'Fitting',
        //       quantity: 45,
        //       unitPrice: 26.12,
        //       unitLabor: 0.149,
        //       estimateId: ''
        //   },
        //   {
        //       id: '7',
        //       systemName: 'Chilled Water (Return)',
        //       itemName: 'PC600_DS Coupling PxP',
        //       type: 'Coupling',
        //       quantity: 20,
        //       unitPrice: 82.54,
        //       unitLabor: 0.202,
        //       estimateId: ''
        //   },
        //   {
        //       id: '8',
        //       systemName: 'Chilled Water (Return)',
        //       itemName: '702 Eccentric Cplg CxC',
        //       type: '',
        //       quantity: 10,
        //       unitPrice: 0.00,
        //       unitLabor: 0.000,
        //       estimateId: ''
        //   }
        // ]
        );
    }
    catch(error) {
      console.log(error);
    }


  });
});