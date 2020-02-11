
import * as console from 'console';
import { browser, by, element, protractor } from 'protractor/built'



export class RetryHelper {

    

    public async retryHelperAddFailedSpecFile(specFile, application, folder): Promise<any> {

        const fs = await require("fs");
        const path = './apps/' + application + '/retryTests.bat';

        const data = 'call npm run e2e:feature -- --specs=./' + folder + '/' + specFile + '\r\n';

        await fs.appendFile(path, data, function(error) {
            if (error) {
            console.error("write error:  " + error.message);
            } else {
            console.log("Successful Write to " + path);
            }
        });
        
    };

    public async retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName, application, folder): Promise<any> {

        const retryHelper = new RetryHelper();
        const specName = 'zz_temp_' + specFileName;

        await retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);

        let namesToRerun = '';        
        
        const fs2 = await require("fs");
        const path = './apps/' + application + '/reports/fileWithMultipleIts.txt';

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