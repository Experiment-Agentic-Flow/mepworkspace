import { browser } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Delete Picklist', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const systemsHelper = new SystemsHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();
        //let systemsHelper = await new SystemsHelper(); 

        await hcui_navigationHelperUtil.navigateToUploadDrawing();

        let savePicklist = 'save';
        
        await systemsHelper.addSystemDeletePicklist(savePicklist);

    });
     
    afterEach(async () => {

        await browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
        });
            
    });

    afterAll(async () => {        

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();

        await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should delete all picklists except PEX, Crimp/Expansion Ring, Plastic Fittings',
        async () => {
            
            // Create instance of SystemsHelper page object
            //let systemsHelper = await new SystemsHelper();

            // access the first item in the array
            //expect(await systemsHelper.verifyAddSystemDeletePicklist()[0]).toBe('PEX, Crimp/Expansion Ring, Plastic Fittings');

            let result1 = await systemsHelper.verifyAddSystemDeletePicklist();
            expect(result1[0]).toBe('PEX, Crimp/Expansion Ring, Plastic Fittings');
             
    });

    it('Test02 should delete all picklists except PEX, Crimp/Expansion Ring, Brass Fittings',
        async () => {
            
            // Create instance of SystemsHelper page object
            //let systemsHelper = await new SystemsHelper();

            // access the second item in the array
            //expect(await systemsHelper.verifyAddSystemDeletePicklist()[1]).toBe('PEX, Crimp/Expansion Ring, Brass Fittings');

            let result2 = await systemsHelper.verifyAddSystemDeletePicklist();
            expect(result2[1]).toBe('PEX, Crimp/Expansion Ring, Brass Fittings');
                        
    });
    
    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specFileName = 'add-system-delete-picklist.e2e-spec.ts';

            //let retryHelper = new RetryHelper();

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});