import { HttpRequestUtil } from './httpRequest.util'

export class MEPEstimatesAPIUtil {
    

    public async getEstimatesSystemSetupTenantSystems(url, accessToken): Promise<any> {

        let httpRequestUtil = new HttpRequestUtil();

        let method = 'GET';
         
        // From Swagger documentation
        // https://dev-services.trimbleplatform.ninja/estimates/swagger/index.html?urls.primaryName=V1

        let body = {

        };
               
        let result = httpRequestUtil.apiRequest(method, url, body, accessToken);
        
        return result;
        
    };
    
    public async postEstimatesEstimate(url, accessToken, physicalDrawings, mcaaLaborChosen, name, estimatorName, laborUnits, estimateid, measurementSystem, dueDate, currency): Promise<any> {

        let httpRequestUtil = new HttpRequestUtil();

        let method = 'POST';
         
        // From Swagger documentation
        // https://dev-services.trimbleplatform.ninja/estimates/swagger/index.html?urls.primaryName=V1

        let body = {

            "physicalDrawings": physicalDrawings,
            "mcaaLaborChosen": mcaaLaborChosen,
            "name": name,
            "estimatorName": estimatorName,
            "laborUnits": laborUnits,
            "estimateid": estimateid,
            "measurementSystem": measurementSystem,
            "dueDate": dueDate,
            "currency": currency
        };
               
        let result = httpRequestUtil.apiRequest(method, url, body, accessToken);
        
        return result;
        
    };

}; // end MEPEstimatesAPIUtil