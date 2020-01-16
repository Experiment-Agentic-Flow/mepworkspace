import { HttpRequestUtil } from './httpRequest.util'

export class MEPAuthenticationsAPIUtil {
    

    public async postAuthenticationsAuthentication(url, username, password): Promise<any> {
                
        let accessToken;
        let httpRequestUtil = new HttpRequestUtil();

        let method = 'POST';

        let body = {
            "username": username,
            "password": password,
        }
        
        let result = httpRequestUtil.apiRequest(method, url, body, accessToken);

        return result;
        
    };

    public async postAuthenticationsAuthenticationCustomerCustomerIdV2(url, accessToken): Promise<any> {                
        
        let httpRequestUtil = new HttpRequestUtil();

        let method = 'POST';

        let body = {
            
        }
        
        let result = httpRequestUtil.apiRequest(method, url, body, accessToken);

        return result;
        
    };

    public async postAuthenticationsAuthenticationCodeProductID(url, accessToken): Promise<any> {                
        
        let httpRequestUtil = new HttpRequestUtil();

        let method = 'POST';

        let body = {
            
        }
        
        let result = httpRequestUtil.apiRequest(method, url, body, accessToken);

        return result;
        
    };

}; // end MEPAuthenticationsAPIUtil