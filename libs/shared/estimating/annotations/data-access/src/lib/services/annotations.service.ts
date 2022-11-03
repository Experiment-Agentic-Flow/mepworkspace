import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { Observable } from 'rxjs';
import { AnnotationsConfig } from '../config/annotations.config';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  MultiPageRunProperties,
  TakeOffIdsByDrawingId,
  UnlinkTakeoffId,
  TakeOffIdsByDrawingIdAndMultiPageId,
  DescriptionByTakeoffIds,
} from '@hcworkspace/shared/estimating/annotations/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';

const { GROUP_TYPE } = AnnotationsConstants;
@Injectable({
  providedIn: 'root',
})
export class AnnotationsService {
  constructor(
    @Inject(AnnotationsConfig) private annotationsConfig: AnnotationsConfig,
    private logsFacade: LogsFacade,
    private httpClient: HttpClient
  ) {}

  saveAnnotationGroup(annotationGroup: AnnotationGroup) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(annotationGroup));
    return this.httpClient.post(this.annotationsConfig.annotationsURI + '/annotations', annotationGroup);
  }

  updateLinkedViewAnnotation(
    annotationGroup: AnnotationGroup,
    viewport: TransformMatrix
  ): Observable<AnnotationGroup[]> {
    const formData = new FormData();
    formData.append('values', JSON.stringify(annotationGroup));
    return this.httpClient.post<AnnotationGroup[]>(
      this.annotationsConfig.annotationsURI + '/annotations/linkedviews/update',
      { annotationGroup, viewport }
    );
  }

  saveNonTakeoffAnnotationGroup(annotationGroup: AnnotationGroup) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(annotationGroup));
    return this.httpClient.post(
      this.annotationsConfig.annotationsURI + '/annotations/nontakeoffannotations',
      annotationGroup
    );
  }

  saveAnnotationGroups(annotationGroupSaveObjects: AnnotationGroupSaveObject[]) {
    return this.httpClient.post(
      this.annotationsConfig.annotationsURI + '/annotations/annotationgroups',
      annotationGroupSaveObjects
    );
  }

  loadAnnotationsForDrawing(drawingId: string) {
    return this.httpClient.get(this.annotationsConfig.annotationsURI + '/annotations/drawing/' + drawingId);
  }

  deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId: string) {
    const formData = new FormData();
    const httpOptions = {
      body: formData,
    };
    return this.httpClient.delete(
      this.annotationsConfig.annotationsURI + '/annotations/line-item/' + estimateLineItemId,
      httpOptions
    );
  }

  deleteAnnotationGroupById(id: string) {
    return this.httpClient.delete(this.annotationsConfig.annotationsURI + '/annotations/' + id);
  }

  updateAnnotationsOnScaleChange(drawingId: string, scaleMultiplierRatio: number) {
    return this.httpClient.post(
      `${this.annotationsConfig.annotationsURI}/annotations/change-scale/${drawingId}`,
      scaleMultiplierRatio
    );
  }

  getMultiPageRunProperties(estimateId: string, multiPageId: string): Observable<MultiPageRunProperties> {
    return this.httpClient.get<MultiPageRunProperties>(
      `${this.annotationsConfig.annotationsURI}/annotations/multi-page-run-properties/${estimateId}/${multiPageId}`
    );
  }

  setAnnotationsVisibilityByTakeoffId(
    takeOffIdsByDrawingIds: TakeOffIdsByDrawingId[],
    isVisible: boolean
  ): Observable<TakeOffIdsByDrawingIdAndMultiPageId[]> {
    const dataModel = {
      takeOffIdsByDrawingIds: takeOffIdsByDrawingIds,
      isVisible: isVisible,
    };

    return this.httpClient.post<TakeOffIdsByDrawingId[]>(
      `${this.annotationsConfig.annotationsURI}/annotations/visibility-by-takeoffids`,
      dataModel
    );
  }

  setAnnotationsVisibilityByGroupIds(groupIds: string[], isVisible: boolean): Observable<string[]> {
    const dataModel = {
      groupIds,
      isVisible,
    };
    return this.httpClient.post<string[]>(
      `${this.annotationsConfig.annotationsURI}/annotations/visibility-by-groupids`,
      dataModel
    );
  }

  cloneAndUnlinkAnnotations(newDrawingId: string, oldDrawingId: string) {
    const body = { newDrawingId, oldDrawingId };
    return this.httpClient.post(
      `${this.annotationsConfig.annotationsURI}/annotations/cloned-unlinked-annotations`,
      body
    );
  }

  unlinkTakeoffs(unlinkTakeoffs: UnlinkTakeoffId[]) {
    const body = { unlinkTakeoffs };

    return this.httpClient.post(`${this.annotationsConfig.annotationsURI}/annotations/unlink-takeoffs`, body);
  }

  updateDescriptionByTakeoffIds(descriptionsByTakeoffIds: DescriptionByTakeoffIds[]) {
    const body = {
      descriptionByTakeoffIdsList: descriptionsByTakeoffIds,
    };

    return this.httpClient.post(
      `${this.annotationsConfig.annotationsURI}/annotations/updatedescriptionsbytakeoffids`,
      body
    );
  }

  getWorkspacesByEstimateId(estimateId: string) {
    const groupTypes = [GROUP_TYPE.polygonWorkspace, GROUP_TYPE.rectangleWorkspace];
    return this.getAnnotationsByEstimateIdAndGroupTypes(estimateId, groupTypes);
  }

  getAnnotationsByEstimateIdAndGroupTypes(estimateId: string, groupTypes: string[]): Observable<AnnotationGroup[]> {
    let params = new HttpParams();

    groupTypes.forEach((groupType: string) => {
      params = params.append('GroupTypes', groupType);
    });

    return this.httpClient.get<AnnotationGroup[]>(
      `${this.annotationsConfig.annotationsURI}/annotations/group-type/${estimateId}`,
      {
        params,
      }
    );
  }

  getData(drawingId: string) {
    const body = {
      drawingId: drawingId,
    };

    return this.httpClient.post(
      `${this.annotationsConfig.measurementReportURI}/xlsxexport`,
      body
    );
  }

//   getData1(postData) {
//   return this.httpService.post('https://localhost:44305/MeasurementReport/xlsxexport', postData);
// }
// httpService.ts

// constructor(private http: HttpClient)
// post(apiEndpoint: string, request: any) :Observable<any> {
//  return this.http.post<any>(apiEndpoint,request);
// }

  // downloadExcel() {
  //   this.dataRepositoryService
  //     .downloadExcel()
  //     .then((response) => {
  //       let documentName: string = 'download-test.xlsx';
  //       saveAs(response, documentName);
  //     })
  //     .catch((error: any) => console.error(error));
  // }

  // DownloadData(model: requiredParams): Observable<any> {
  //   const url = window.URL.createObjectURL(new Blob([binaryData]));
  //   return new Observable((obs) => {
  //     var oReq = new XMLHttpRequest();
  //     oReq.open('POST', url, true);
  //     oReq.setRequestHeader('content-type', 'application/json');
  //     oReq.responseType = 'arraybuffer';

  //     oReq.onload = function (oEvent) {
  //       var arrayBuffer = oReq.response;
  //       var byteArray = new Uint8Array(arrayBuffer);
  //       obs.next(byteArray);
  //     };

  //     const body = JSON.stringify(model);
  //     oReq.send(body);
  //   });
  // }

  // createReportBackend() {
  //   const httpOption: Object = {
  //     observe: 'response',
  //     headers: new HttpHeaders({
  //       'Content-Type': 'application/json',
  //     }),
  //     responseType: 'arraybuffer',
  //   };

  //   this.httpClient
  //     .post('http://localhost:50291/wbsreferencedata/ReferenceData/xslsexport', this.data, httpOption)
  //     .pipe(
  //       map((res: HttpResponse) => {
  //         return {
  //           filename: 'Drinks.xlsx',
  //           data: new Blob([res['body']], {
  //             type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  //           }),
  //         };
  //       })
  //     )
  //     .subscribe(
  //       (res) => {
  //         if (window.navigator.msSaveOrOpenBlob) {
  //           window.navigator.msSaveBlob(res.data, res.filename);
  //         } else {
  //           const link = window.URL.createObjectURL(res.data);
  //           const a = document.createElement('a');
  //           document.body.appendChild(a);
  //           a.setAttribute('style', 'display: none');
  //           a.href = link;
  //           a.download = res.filename;
  //           a.click();
  //           window.URL.revokeObjectURL(link);
  //           a.remove();
  //         }
  //       },
  //       (error) => {
  //         throw error;
  //       },
  //       () => {
  //         console.log('Completed file download.');
  //       }
  //     );
  // }
}
