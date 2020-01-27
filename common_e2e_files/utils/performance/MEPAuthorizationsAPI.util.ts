import { HttpRequestUtil } from './httpRequest.util'

export class MEPAuthorizationsAPIUtil {
    

    public async getAuthorizationsRoleUuid(url, uuid, accessToken): Promise<any> {
                
        
        let httpRequestUtil = new HttpRequestUtil();

        let method = 'GET';

        let body = {
            "uuid": uuid            
        }
        
        let result = httpRequestUtil.apiRequest(method, url, body, accessToken);

        return result;
        
    };
    
}; // end MEPAuthorizationsAPIUtil