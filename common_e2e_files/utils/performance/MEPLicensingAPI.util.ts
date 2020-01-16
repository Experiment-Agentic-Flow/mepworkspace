import { HttpRequestUtil } from './httpRequest.util'

export class MEPLicensingAPIUtil {
    

    public async getLicensesV2Customeractivations(url, accessToken): Promise<any> {

        let httpRequestUtil = new HttpRequestUtil();        

        let method = 'GET';

        let body = {
                       
        }
        
        let result = httpRequestUtil.apiRequest(method, url, body, accessToken);

        return result;
                
    };

    public async postLicensesV2LicenseSku(url, accessToken): Promise<any> {

        let httpRequestUtil = new HttpRequestUtil();        

        let method = 'GET';

        let body = {
                       
        }
        
        let result = httpRequestUtil.apiRequest(method, url, body, accessToken);

        return result;
                
    };

}; // end MEPLicensingAPIUtil