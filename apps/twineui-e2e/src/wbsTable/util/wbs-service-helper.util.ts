import { browser } from "protractor";
import { HttpService } from '../../../../hcui-e2e/src/libs/summary/pricedItems/utils/http.service';
import { async } from "q";
import { WBSGlobals } from "../../globals/wbs-global";

export class WBSService {

  private httpService = new HttpService();

  private wbsTypesUrl = "https://dev-services.trimbleplatform.ninja/workbreakdowns/WbsTypes";

  public async getAuthInfo(): Promise<{ accessToken: string }> {
    const authInfo = await <string><any>browser.executeScript('return localStorage.getItem(\'auth\');');
    if (!authInfo) { throw {error : 'No authorization details found in local storage.'};}
    return JSON.parse(authInfo);
  }
  
  public async getWBSTypesHeaders(): Promise<any> {
    WBSGlobals.wbsTypesHeaders = await this.httpService.get(this.wbsTypesUrl + '/headers');
    return WBSGlobals.wbsTypesHeaders;
  };
  
  public async getWBSHierarchy(wbsHeaderName: string): Promise<{}> {

    const authInfo = await this.getAuthInfo();
    this.httpService.headers['Authorization'] = `Bearer ${authInfo.accessToken}`;
  
    await this.getWBSTypesHeaders();
  
    let rootWBSTypeId: string;
    
    for (let i = 0; i < WBSGlobals.wbsTypesHeaders.length; i++) {
      if (WBSGlobals.wbsTypesHeaders[i].code === wbsHeaderName) {
        rootWBSTypeId = WBSGlobals.wbsTypesHeaders[i].rootWorkBreakDownTypeId;
      }
    };
  
    WBSGlobals.wbsTypesHierarchy =  await this.httpService.get(this.wbsTypesUrl + '/' + rootWBSTypeId + '/hierarchy');
    return WBSGlobals.wbsTypesHierarchy;
  };

}

