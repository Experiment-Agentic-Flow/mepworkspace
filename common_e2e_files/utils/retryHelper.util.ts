
import * as console from 'console';
import { browser, by, element, protractor } from 'protractor/built'



export class RetryHelper {

    

    public async retryHelperAddFailedSpecFile(specFile): Promise<any> {

        const fs = await require("fs");
        const path = './apps/hcui-e2e/retryTests.bat';

        //let data = 'call protractor protractor.conf.js --specs=.tmp/serve/app/Apps/'+ system + '/specs/' + specFile + '\r\n';
        const data = 'call npm run e2e:feature -- --specs=./specs/' + specFile + '\r\n';

        await fs.appendFile(path, data, function(error) {
            if (error) {
            console.error("write error:  " + error.message);
            } else {
            console.log("Successful Write to " + path);
            }
        });
        
    };

    public async retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName): Promise<any> {

        const retryHelper = new RetryHelper();
        const specName = 'zz_temp_' + specFileName;

        await retryHelper.retryHelperAddFailedSpecFile(specName);

        let namesToRerun = '';        
        
        const fs2 = await require("fs");
        const path = './apps/hcui-e2e/reports/fileWithMultipleIts.txt';

        // loop through nameOfFailedItStatementsArray and add record in fileWithMultipleIts.txt
        // had to use substring since Powershell command I used in later code replaces a word not entire string
        // in oder to use this - your it statement should be: Test01, Test02, etc 
        // ex. Test01 should Add System Potable Water Cold
        // tslint:disable-next-line:forin
        for (const j in nameOfFailedItStatementsArray) {

            namesToRerun = 'it\\(\'\'' + nameOfFailedItStatementsArray[j].substring(0,6) + ':' + specFileName + ':fit(\'\'' + nameOfFailedItStatementsArray[j].substring(0,6) + '\r\n';

            await fs2.appendFile(path, namesToRerun, function(error) {

                if (error) {
                    console.error("write error:  " + error.message);
                } else {
                    console.log("Successful Write to " + path);
                }; // end else

            }); // end fs.appendFile()

            // reset namesToRerun to blank for next loop so we have a clean record to start with
            namesToRerun = '';

        }; // end for loop
        
    }; // end retryHelperAddFailedSpecFileMultipleIts()

}; // end RetryHelper