import * as path from 'path';
import { HttpService } from './http.service';
import { Estimate } from './models/estimate.model';
import { Takeoff } from './models/takeoff.model';
import { browser } from 'protractor';
import { deleteLocalStorageGridUserStateKey } from './local-storage-helper.util';
import { EstimatesPage } from '../../../estimates/pages/estimates.page';
import { setDrawingScale } from '../../../takeoff/utils/set-drawing-scale-helper.util';
import { navigateToSystemsPage, navigateToTakeoffPage } from '../../../common/utils/navigation-helper.util';
import { getAuthInfo } from './user.service';
import { Guid } from "guid-typescript";

export class SeedDataUtils {
  private estimatesUrl = 'https://dev-services.trimbleplatform.ninja/estimates/estimate';
  private convertUrl = 'https://dev-services.trimbleplatform.ninja/conversions/convert';
  private documentUrl = 'https://dev-services.trimbleplatform.ninja/drawings/document';
  private takeoffUrlV2 = 'https://dev-services.trimbleplatform.ninja/takeoffs/V2/takeoff';
  private drawingsUrl = 'https://dev-services.trimbleplatform.ninja/drawings/drawing/list';
  private queryConvertJobUrl = 'https://dev-services.trimbleplatform.ninja/conversions/convert/query';

  private uuid: string;
  private pathToDrawings = '../../../../../test-data/pdf-drawings/';

  private httpService = new HttpService();

  async setAuthorisationHeaders(): Promise<void> {
    const authInfo = await getAuthInfo();
    this.httpService.headers['Authorization'] = `Bearer ${authInfo.accessToken}`;
  }

  private async createEstimateUploadDrawings(estimateName: string, estimateId: string, drawingNames: string[]): Promise<{ estimateId: string, drawingIds: string[] }> {
    const estimateDrawingIds: string[] = [];

    const estimate = await this.createEstimate(estimateName, estimateId);

    for (let drawingIndex = 0; drawingIndex <= drawingNames.length - 1; drawingIndex++) {
      const absolutePathToDrawing = path.resolve(__dirname, this.pathToDrawings + this.ensureFileExtension(drawingNames[drawingIndex]));
      const uploadedDrawingId = await this.drawingUpload(estimate.id, drawingNames[drawingIndex], absolutePathToDrawing, 2);
      estimateDrawingIds.push(uploadedDrawingId);
    }

    return { estimateId: estimate.estimateid, drawingIds: estimateDrawingIds };
  }

  private async drawingUpload(estimateId, drawingName, absolutePathToDrawing, retryCount = 0) {
    try {
      const upload = await this.uploadDrawing(absolutePathToDrawing)
      await this.associateDrawingWithEstimate(upload.convertId, estimateId);
      await this.startConversion(upload.convertId, drawingName, this.uuid);
      await this.waitForConvert(upload.convertId);
      const drawings = await this.getDrawings(estimateId);

      const uploadedDrawing = <any>drawings.find((d) => d.originalFileName === drawingName);
      if (!uploadedDrawing && retryCount > 0) {
        return await this.drawingUpload(estimateId, drawingName, absolutePathToDrawing, --retryCount);
      }
      return uploadedDrawing.id;
    }
    catch (err) {
      console.log(err);
    }
  }

  async createEstimate(name: string, estimateId: string): Promise<Estimate> {
    console.log(`Creating estimate ${name}/${estimateId}...`);
    return await this.httpService.post(
      this.estimatesUrl,
      {
        dueDate: '2019-05-01T09:54:00.000Z',
        estimatorName: 'qa.solihull qa.solihull',
        laborUnits: 'Trimble Labor',
        measurementSystem: 'US customary units (feet, inches)',
        priceUpdateAvailable: true,
        physicalDrawings: [],
        name
      });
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
        laborUnits: 'UK Labour',
        measurementSystem: 'Metric (centimeters, meters)',
        name: `${name}`,
        priceUpdateAvailable: false,
        physicalDrawings: [],
        region: 'UK',
        status: 'Draft'
      });
  }

  private async waitForConvert(convertId: string): Promise<void> {
    console.log(`Wait for conversion...`);
    let r;
    do {
      await new Promise(resolve => setTimeout(resolve, 1000));
      r = await this.httpService.get<{ completed: Date }>(`${this.queryConvertJobUrl}/${convertId}`);
    } while (!r.completed)
  }

  private async uploadDrawing(file: string): Promise<{ convertId: string }> {
    console.log(`Uploading drawing ${file}...`);
    return await this.httpService.putFile(this.convertUrl, file);
  }

  private startConversion(convertId: string, filename: string, userId: string): Promise<{ convertId: string }> {
    console.log(`Starting conversion...`);
    return this.httpService.post(this.convertUrl, { convertId, fileName: filename, userId });
  }

  private associateDrawingWithEstimate(documentId: string, estimateId: string) {
    console.log(`Associating drawing(${documentId}) with estimate(${estimateId})...`);
    return this.httpService.put(this.documentUrl, { documentId, estimateId, scaleId: 'Not Set' });
  }

  async getDrawings(estimateId: string) {
    console.log(`Getting drawings...`);
    return await this.httpService.get<{ id: string, originalFileName: string }[]>(`${this.drawingsUrl}/${estimateId}`);
  }

  private async uploadTakeoff(estimateId: string, drawingId: string, drawingName: string, takeoffItems: Takeoff[]) {
    for (let i = 0; i < takeoffItems.length; i++) {
      takeoffItems[i].estimateId = estimateId;
      takeoffItems[i].drawingId = drawingId;
      takeoffItems[i].drawingName = drawingName;
      takeoffItems[i].catalog = 'e2e';
      takeoffItems[i].id = Guid.create().toString();

      await this.httpService.put<{ itemId: string }>(this.takeoffUrlV2 + '/records', {
        groupId: drawingId,
        itemId: takeoffItems[i].id,
        auditType: 'composite',
        primaryPayload: 'null',
        secondaryPayload: JSON.stringify(takeoffItems[i])
      });
    }
  }

  private ensureFileExtension(filename: string) {
    return filename.indexOf('.pdf') > 0 ? filename : filename.concat('.pdf');
  }

  async setEstimateUpAndUploadTakeoff(estimateName: string, drawingNames: string[], takeoffs): Promise<void> {
    const estimatesPage = new EstimatesPage();

    await this.setAuthorisationHeaders();
    const estimateInfo = await this.createEstimateUploadDrawings(estimateName, '0001', drawingNames);

    await browser.refresh();
    await browser.executeScript(deleteLocalStorageGridUserStateKey);
    await estimatesPage.clickOnEstimate(estimateName);
    await navigateToSystemsPage();
    await navigateToTakeoffPage();
    await setDrawingScale(drawingNames);

    for (let drawingIndex = 0; drawingIndex <= estimateInfo.drawingIds.length - 1; drawingIndex++) {
      await this.uploadTakeoff(estimateInfo.estimateId, estimateInfo.drawingIds[drawingIndex], drawingNames[drawingIndex], takeoffs[drawingIndex]);
    }
  }

  async createEstimateWithNoDrawingUploadTakeoff(estimateName: string, takeoffItems, catalog: string = 'e2e'): Promise<void> {
    await this.setAuthorisationHeaders();
    const estimate = await this.createEstimate(estimateName, '0001');

    console.log(`Uploading ${takeoffItems.length} takeoff items...`);

    for (let i = 0; i < takeoffItems.length; i++) {
      takeoffItems[i].estimateId = estimate.id;
      takeoffItems[i].drawingName = 'No Drawing';
      takeoffItems[i].catalog = catalog;
      takeoffItems[i].id = Guid.create().toString();
   
      await this.httpService.put<{ itemId: string }>(this.takeoffUrlV2 + '/records', {
        groupId: estimate.id,
        itemId: takeoffItems[i].id,
        auditType: 'composite',
        primaryPayload: 'null',
        secondaryPayload: JSON.stringify(takeoffItems[i])
      })
    }
  }

  async createEUEstimateWithNoDrawingUploadTakeoff(estimateName: string, takeoffItems, catalog: string = 'luckins'): Promise<void> {
    await this.setAuthorisationHeaders();
    const estimate = await this.createEUEstimate(estimateName, estimateName);

    console.log(`Uploading ${takeoffItems.length} takeoff items...`);

    for (let i = 0; i < takeoffItems.length; i++) {
      takeoffItems[i].estimateId = estimate.id;
      takeoffItems[i].drawingName = 'No Drawing';
      takeoffItems[i].catalog = catalog;
      takeoffItems[i].id = Guid.create().toString();
   
      await this.httpService.put<{ itemId: string }>(this.takeoffUrlV2 + '/records', {
        groupId: estimate.id,
        itemId: takeoffItems[i].id,
        auditType: 'composite',
        primaryPayload: 'null',
        secondaryPayload: JSON.stringify(takeoffItems[i])
      })
    }
  }
}