import { HttpService } from './http.service';
import { Estimate } from './models/estimate.model';
import { browser } from 'protractor';
import { getAuthInfo } from './user.service';
import { Guid } from "guid-typescript";

export class SeedDataHelper {
  private estimatesUrl = browser.params.baseWSUrl + '/estimates/estimate';
  private estimateLineItemUrl = browser.params.baseWSUrl + '/estimatelineitem/EstimateLineItem';

  private httpService = new HttpService();

  async setAuthorisationHeaders(): Promise<void> {
    const authInfo = await getAuthInfo();
    this.httpService.headers['Authorization'] = `Bearer ${authInfo.token.accessToken}`;
  }

  createEUEstimate(name: string, estimateId: string): Promise<Estimate> {
    console.log(`Creating EU estimate ${name}/${estimateId}...`);
    return this.httpService.post(
      this.estimatesUrl,
      {
        currency: 'GBP',
        dueDate: '2021-05-01T09:54:00.000Z',
        estimateid: `${estimateId}`,
        estimatorName: 'qa.solihull qa.solihull',
        industry: 'Mechanical',
        laborUnits: 'UK Labour',
        measurementSystem: 'Metric (centimeters, meters)',
        name: `${name}`,
        priceUpdateAvailable: false,
        physicalDrawings: [],
        region: 'UK',
        status: 'Draft',
        version: 2,
      });
  }

  async createEUEstimateWithNoDrawingUploadTakeoff(estimateName: string, takeoffItems): Promise<void> {
    await this.setAuthorisationHeaders();
    const estimate = await this.createEUEstimate(estimateName, estimateName);

    console.log(`Uploading ${takeoffItems.length} takeoff items...`);

    this.httpService.headers['Content-Type'] = 'application/x-www-form-urlencoded';

    const resultsArray = [];
    for (let i = 0; i < takeoffItems.length; i++) {
      takeoffItems[i].estimateId = estimate.id;
      takeoffItems[i].id = Guid.create().toString();
      
       await this.httpService.postForm(`${this.estimateLineItemUrl}`, {values: JSON.stringify(takeoffItems[i])});
   }
    await Promise.all(resultsArray);

    await browser.refresh();
    await browser.sleep(10000);
  }
}