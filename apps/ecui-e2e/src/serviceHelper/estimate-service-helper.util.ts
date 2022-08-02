import { browser } from 'protractor';
import { HttpService } from '../common/utils/http.service';
import { EstimateGridGlobals } from '../globals/estimate-grid-globals';
import { AuthorizationUtil } from './authorization-helper.util';

const params = browser.params;

const authorizationUtil = new AuthorizationUtil();

export class EstimateServiceUtil {
  private httpService = new HttpService();

  private estimatesResourceUrlDev = 'https://dev-services.trimbleplatform.ninja/estimates/estimate';
  private estimatesResourceUrlStg = 'https://stg-services.trimbleplatform.ninja/estimates/estimate';
  private takeoffResourceUrlDev = 'https://dev-services.trimbleplatform.ninja/takeoffs/V2/takeoff';
  private takeoffResourceUrlStg = 'https://stg-services.trimbleplatform.ninja/takeoffs/V2/takeoff';
  private estimateTotalsUrlDev = 'https://dev-services.trimbleplatform.ninja/estimatetotals/estimatetotals/Estimate';
  private estimateTotalsUrlStg = 'https://stg-services.trimbleplatform.ninja/estimatetotals/estimatetotals/Estimate';

  public async getEstimatesList(): Promise<object[]> {
    const authInfo = await authorizationUtil.getAuthInfo();
    this.httpService.headers['Authorization'] = await `Bearer ${authInfo.accessToken}`;
    this.httpService.headers['X-Application'] = await `EstimationConstruct`;

    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja/') {
      EstimateGridGlobals.estimatesList = await this.httpService.get(this.estimatesResourceUrlStg + '/list');
    } else {
      EstimateGridGlobals.estimatesList = await this.httpService.get(this.estimatesResourceUrlDev + '/list');
    }
    return await EstimateGridGlobals.estimatesList;
  }

  public async getEstimateId(estimateName: string): Promise<string> {
    await this.getEstimatesList();
    EstimateGridGlobals.estimateId = await '';

    for (let i = 0; i < EstimateGridGlobals.estimatesList.length; i++) {
      if (EstimateGridGlobals.estimatesList[i].name === estimateName) {
        EstimateGridGlobals.estimateId = await EstimateGridGlobals.estimatesList[i].id;
      }
    }
    return await EstimateGridGlobals.estimateId;
  }

  public async getTakeoffRecords(estimateName: string): Promise<{}> {
    await this.getEstimateId(estimateName);

    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja/') {
      EstimateGridGlobals.takeoffRecords = await this.httpService.get(
        this.takeoffResourceUrlStg + '/records' + '/' + EstimateGridGlobals.estimateId
      );
    } else {
      EstimateGridGlobals.takeoffRecords = await this.httpService.get(
        this.takeoffResourceUrlDev + '/records' + '/' + EstimateGridGlobals.estimateId
      );
    }
    return await EstimateGridGlobals.takeoffRecords;
  }

  public async getTakeoffRecordPayloadByIndex(estimateName: string, takeoffRecordIndex: number): Promise<{}> {
    EstimateGridGlobals.takeoffRecordSecondaryPayload = await {};
    await this.getTakeoffRecords(estimateName);
    EstimateGridGlobals.takeoffRecordSecondaryPayload = await JSON.parse(
      EstimateGridGlobals.takeoffRecords['auditList'][takeoffRecordIndex]['secondaryPayload']
    );
    return await EstimateGridGlobals.takeoffRecordSecondaryPayload;
  }

  public async getTakeoffRecordSelectedCostTypesByIndex(estimateName: string, takeoffRecordIndex: number): Promise<string[]> {
    EstimateGridGlobals.takeoffRecordSelectedCostTypes = await [];
    await this.getTakeoffRecordPayloadByIndex(estimateName, takeoffRecordIndex);
    await Object.keys(EstimateGridGlobals.takeoffRecordSecondaryPayload['costs']).forEach(
      async key => {
        await EstimateGridGlobals.takeoffRecordSelectedCostTypes.push(key);
      }
    );
    return await EstimateGridGlobals.takeoffRecordSelectedCostTypes;
  }

  public async getWBSMinorIdsLinkedToTakeoffRecordByIndex(estimateName: string, takeoffRecordIndex: number): Promise<string[]> {
    EstimateGridGlobals.WBSMinorIdsLinkedToTakeoffRecord = await [];
    await this.getTakeoffRecordPayloadByIndex(estimateName, takeoffRecordIndex);
    await Object.keys(EstimateGridGlobals.takeoffRecordSecondaryPayload['workBreakDownIds']).forEach(
      async key => {
        await EstimateGridGlobals.WBSMinorIdsLinkedToTakeoffRecord.push(EstimateGridGlobals.takeoffRecordSecondaryPayload['workBreakDownIds'][key]);
      }
    );
    return await EstimateGridGlobals.WBSMinorIdsLinkedToTakeoffRecord.sort();
  }

  public async getWBSesAttributedToTheTakeoffRecordByIndex(estimateName: string, takeoffRecordIndex: number): Promise<string[]> {
    EstimateGridGlobals.wbsesAttributedToTheTakeoffRecord = await [];
    await this.getTakeoffRecordPayloadByIndex(estimateName, takeoffRecordIndex);
    await Object.keys(EstimateGridGlobals.takeoffRecordSecondaryPayload['workBreakDownIds']).forEach(
      async key => {
        await EstimateGridGlobals.wbsesAttributedToTheTakeoffRecord.push(key);
      }
    );
    await console.log(EstimateGridGlobals.wbsesAttributedToTheTakeoffRecord);
    return await EstimateGridGlobals.wbsesAttributedToTheTakeoffRecord;
  }

  public async getEstInfoByEstimateName(estimateName: string): Promise<{}> {
    await this.getEstimateId(estimateName);
    
    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja/') {
      EstimateGridGlobals.estInfo = await this.httpService.get(
        this.estimatesResourceUrlStg + '/' + EstimateGridGlobals.estimateId
      );
    } else {
      EstimateGridGlobals.estInfo = await this.httpService.get(
        this.estimatesResourceUrlDev + '/' +  EstimateGridGlobals.estimateId
      );
    }
    return EstimateGridGlobals.estInfo;
  }

  public async getDetailsAboutEstTotalsByEstName(estimateName: string): Promise<{}[]> {
    await this.getEstimateId(estimateName);
    let markupObjArr = [{}];
    const markupNames: string[] = [];

    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja/') {
      markupObjArr = await this.httpService.get(
        this.estimateTotalsUrlStg + '/' + EstimateGridGlobals.estimateId
      );
    } else {
      markupObjArr = await this.httpService.get(
        this.estimateTotalsUrlDev + '/' + EstimateGridGlobals.estimateId
      );
    }

    markupObjArr.forEach(obj => {
      markupNames.push(obj['name']);
    });

    markupNames.sort();

    markupNames.forEach(markupName => {
      markupObjArr.forEach(obj => {
        if (obj['name'] === markupName) {
          EstimateGridGlobals.estTotalsInfo.push(obj);
        }
      })
    })
    return EstimateGridGlobals.estTotalsInfo;
  }
}
