import * as request from 'request-promise-native';
import { CoreOptions } from 'request';
import * as fs from 'fs';
import * as path from 'path';

export class SeedDataUtils {
  private authUrl = 'https://dev-services.trimbleplatform.ninja/authentications/authentication';
  private authUrl2 = 'https://dev-services.trimbleplatform.ninja/authentications/v2/authentication';
  private estimatesUrl = 'https://dev-services.trimbleplatform.ninja/estimates/estimate';
  private convertUrl = 'https://dev-services.trimbleplatform.ninja/conversions/convert';
  private documentUrl = 'https://dev-services.trimbleplatform.ninja/drawings/document';
  private takeoffUrl = 'https://dev-services.trimbleplatform.ninja/takeoffs/takeoff';
  private drawingsUrl = 'https://dev-services.trimbleplatform.ninja/drawings/drawing/list';
  private queryConvertJobUrl = 'https://dev-services.trimbleplatform.ninja/conversions/convert/query';

  private accessToken: string;
  private uuid: string;
  private pathToDrawings = '../../../../../test-data/pdf-drawings/';

  login(username: string, password: string): Promise<string> {
    return this.post<{ accessToken: string, uuid: string }>(this.authUrl, { userName: username, password })
      .then(r => {
        this.accessToken = r.accessToken;
        this.uuid = r.uuid;
        return r.uuid;
      });
  }

  chooseCustomer(customerId: string): Promise<void> {
    return this.post(`${this.authUrl2}/customer/${customerId}?sku=SUB-TRUEST-12M`);
  }

  async seedData(estimateName: string, estimateId: string, drawingName: string, data: Takeoff[]) {
    if (!this.accessToken) { throw new Error('You must login first.'); }

    const absolutePathToDrawing = path.resolve(__dirname, this.pathToDrawings + this.ensureFileExtension(drawingName));
    const estimate = await this.createEstimate(estimateName, estimateId);
    const uploadedDrawingId = await this.drawingUpload(estimate.id, drawingName, absolutePathToDrawing, 2);
    
    await this.uploadTakeoff(estimate.id, uploadedDrawingId, path.basename(drawingName), data);
  }
  async seedDataForEstimate(estimate: Estimate, drawingName: string, data: Takeoff[]) {
    if (!this.accessToken) { throw new Error('You must login first.'); }

    const absolutePathToDrawing = path.resolve(__dirname, this.pathToDrawings + this.ensureFileExtension(drawingName));
    const uploadedDrawingId = await this.drawingUpload(estimate.id, drawingName, absolutePathToDrawing, 1);

    console.log(uploadedDrawingId);
    
    await this.uploadTakeoff(estimate.estimateid, uploadedDrawingId, path.basename(drawingName), data);
  }

  async drawingUpload(estimateId, drawingName, absolutePathToDrawing, retryCount = 0) {
    try {
      const upload = await this.uploadDrawing(absolutePathToDrawing)
      await this.associateDrawingWithEstimate(upload.convertId, estimateId);
      await this.startConversion(upload.convertId, drawingName, this.uuid);
      await this.waitForConvert(upload.convertId);
      const drawings = await this.getDrawings(estimateId);

      const uploadedDrawing = <any>drawings.find((d) => d.originalFileName === drawingName);
      if(!uploadedDrawing && retryCount > 0)  {
        return await this.drawingUpload(estimateId, drawingName, absolutePathToDrawing, --retryCount);
      }
      return uploadedDrawing.id;
    }
    catch(err) {
      console.log(err);
    }
  }

  async deleteAllEstimates(): Promise<void> {
    const estimates = await this.get<{ id: string }[]>(`${this.estimatesUrl}/list`);

    console.log(`Deleting ${estimates.length} estimates...`);
    for (let i = 0; i < estimates.length; i++) {
      //await this.delete(`${this.estimatesUrl}/${estimates[i].id}`);
    }
  }

  createEstimate(name: string, estimateId: string): Promise<Estimate> {
    console.log(`Creating estimate ${name}/${estimateId}...`);
    return this.post(
      this.estimatesUrl,
      {
        dueDate: '2019-05-01T09:54:00.000Z',
        estimateid: estimateId,
        laborUnits: 'Trimble Labor',
        measurementSystem: 'US customary units (feet, inches)',
        priceUpdateAvailable: true,
        name
      });
  }

  async waitForConvert(convertId: string): Promise<void> {
    console.log(`Wait for conversion...`);
    let r;
    do {
      await new Promise(resolve => setTimeout(resolve, 1000));
      r = await this.get<{ completed: Date }>(`${this.queryConvertJobUrl}/${convertId}`);
    } while (!r.completed)
  }

  uploadDrawing(file: string): Promise<{ convertId: string }> {
    console.log(`Uploading drawing ${file}...`);
    return this.putFile(this.convertUrl, file);
  }

  startConversion(convertId: string, filename: string, userId: string): Promise<{ convertId: string }> {
    console.log(`Starting conversion...`);
    return this.post(this.convertUrl, { convertId, fileName: filename, userId });
  }

  associateDrawingWithEstimate(documentId: string, estimateId: string) {
    console.log(`Associating drawing(${documentId}) with estimate(${estimateId})...`);
    return this.put(this.documentUrl, { documentId, estimateId, scaleId: 'Not Set' });
  }

  getDrawings(estimateId: string) {
    console.log(`Getting drawings...`);
    return this.get<{ id: string, originalFileName: string }[]>(`${this.drawingsUrl}/${estimateId}`);
  }

  async uploadTakeoff(estimateId: string, drawingId: string, drawingName: string, takeoffItems: Takeoff[]) {
    for (let i = 0; i < takeoffItems.length; i++) {
      takeoffItems[i].estimateId = estimateId;
      takeoffItems[i].drawingId = drawingId;
      takeoffItems[i].drawingName = drawingName;
      
      const takeOffId = (await this.put<{ itemId: string }>(this.takeoffUrl, {
        auditType: 'composite',
        groupId: drawingId,
        primaryPayload: 'null',
        secondaryPayload: JSON.stringify(takeoffItems[i])
      })).itemId;
      takeoffItems[i].takeoffId = takeOffId;
    }
  }

  async deleteTakeoffItem(dataIndex: number, data: Takeoff[]) {
    console.log(`Deleteing the takeoff item...`);
    await this.delete(`${this.takeoffUrl}/${data[dataIndex].drawingId}/${data[dataIndex].takeoffId}`);
  }

  async uploadTakeoffForExistingEstimate(estimate: Estimate, drawingName: string, takeoffItems: Takeoff[]) {
    console.log(`Uploading ${takeoffItems.length} takeoff items...`);

    const drawings = await this.getDrawings(estimate.id);
    const drawingId = drawings[0].id;
    
    for (let i = 0; i < takeoffItems.length; i++) {
      takeoffItems[i].estimateId = estimate.estimateid;
      takeoffItems[i].drawingName = drawingName;
      await this.put(this.takeoffUrl, {
        auditType: 'composite',
        groupId: drawingId,
        primaryPayload: 'null',
        secondaryPayload: JSON.stringify(takeoffItems[i])
      });
    }
  }

  async uploadTakeoffForExistingEstimateWithoutDrawing(estimate: Estimate, takeoffItems: Takeoff[]) {
    console.log(`Uploading ${takeoffItems.length} takeoff items...`);
    
    for (let i = 0; i < takeoffItems.length; i++) {
      takeoffItems[i].estimateId = estimate.estimateid;
      await this.put(this.takeoffUrl, {
        auditType: 'composite',
        groupId: estimate.id,
        primaryPayload: 'null',
        secondaryPayload: JSON.stringify(takeoffItems[i])
      });
    }
  }

  post<T>(url: string, body: any = '', options: CoreOptions = {}): Promise<T> {
    if (body !== '') { options.body = body };
    return this.request('POST', url, true, options);
  }

  put<T>(url: string, body: any = '', options: CoreOptions = {}): Promise<T> {
    if (body !== '') { options.body = body };
    return this.request('PUT', url, true, options);
  }

  putFile<T>(url: string, file: string): Promise<T> {
    const options: CoreOptions = { formData: { my_file: fs.createReadStream(file) } };
    return this.request('PUT', url, true, options);
  }

  get<T>(url: string): Promise<T> {
    return this.request('GET', url, true);
  }

  delete<T>(url: string): Promise<T> {
    return this.request('DELETE', url, true);
  }

  request<T>(method: string, url: string, json: boolean, options: CoreOptions = {}): Promise<T> {
    if (!options.headers) { options.headers = {}; }
    Object.assign(options.headers, { Authorization: `Bearer ${this.accessToken}` });

    return <any>request(Object.assign({ url, method, json }, options));
  }

  private ensureFileExtension(filename: string) {
    return filename.indexOf('.pdf') > 0 ? filename : filename.concat('.pdf');
}
}

export class Estimate {
  id: string;
  name: string;
  createdDate: Date;
  modifiedDate: Date;
  isDeleted: boolean;
  projectId: string;
  estimateid: string;
  estimatorName: string;
  dueDate: Date;
  deletedDate: Date;
  measurementSystem: number;
  laborUnits: 'Trimble Labour' | 'PHCC Labor' | 'MCAA Labor';
}

export class Takeoff {
  
  changedLabor?: number;
  unit?: string;
  takeoffId?: string;
  id: string;
  drawingId?: string;
  quantity: number;
  isValid?: boolean;
  systemColor?: string;
  materialName?: string;
  materialIcon?: string;
  systemId?: string;
  systemName: string;
  itemId?: string;
  itemType: string;
  picklistId?: string;
  jobItem?: boolean;
  fittingEntryId?: string;
  type?: string;
  customItem?: boolean;
  sizeId?: string;
  unitPrice?: number;
  unitLabor?: number;
  priceTotal?: number;
  laborTotal?: number;
  isAddition?: boolean;
  itemName: string;
  estimateId?: string;
  manufacturerName?: string;
  discountMultiplier?: number;
  netPrice?: number;
  totalPrice?: number;
  totalLabor?: number;
  picklistName?: string;
  drawingName?: string;
  changedNetPrice?: number;
  changedDiscountMultiplier?: number
}