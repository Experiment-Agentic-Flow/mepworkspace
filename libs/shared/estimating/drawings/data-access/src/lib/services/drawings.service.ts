import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingPatch,
  Legend,
  StatusType,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { DRAWINGS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DrawingsService {
  constructor(
    @Inject(ANNOTATIONS_BASE_URI) private annotationsBaseUri,
    @Inject(DRAWINGS_BASE_URI) private drawingsBaseUri,
    private httpClient: HttpClient
  ) {}

  getDrawingsForEstimate(estimateId: string, includePreviousVersions = true): Observable<Drawing[]> {
    return this.httpClient.get<Drawing[]>(
      `${this.drawingsBaseUri}/drawing/list/${estimateId}?includePreviousVersions=${includePreviousVersions}`
    );
  }

  saveDocumentToConvert(documentToConvert: DocumentToConvert) {
    return this.httpClient.put<DocumentToConvert>(`${this.drawingsBaseUri}/document`, documentToConvert);
  }

  deleteDrawing(drawingId: string) {
    return this.httpClient.delete(`${this.drawingsBaseUri}/drawing/${drawingId}`);
  }

  deleteDrawings(drawingIds: string[]) {
    const httpOptions = {
      headers: new HttpHeaders(),
      body: drawingIds,
    };
    return this.httpClient.delete(this.drawingsBaseUri + '/drawing', httpOptions);
  }

  /**
   * Updates the customer id for drawings of an estimate (by the given id) with the customer id from claims.
   */
  updateCustomerForDrawingsOfEstimate(estimateId: string) {
    return this.httpClient.post<{ drawingsUpdatedCount: number }>(
      `${this.drawingsBaseUri}/drawing/updateCustomer/${estimateId}`,
      {}
    );
  }

  patchDrawing(drawingId: string, patch: DrawingPatch) {
    const body: { op: 'replace'; path: string; value: any }[] = [];

    Object.entries(patch).forEach(([key, value]) => {
      body.push({ op: 'replace', path: `/${key}`, value });
    });

    return this.httpClient.patch(`${this.drawingsBaseUri}/drawing/${drawingId}`, body);
  }

  updateDrawingNameAndNumber(drawingId: string, name: string, numberText: string) {
    return this.patchDrawing(drawingId, { name, numberText: numberText || null });
  }

  updateDrawingMatrix(drawingId: string, transformMatrix: TransformMatrix) {
    return this.patchDrawing(drawingId, { transformMatrix });
  }

  updateDrawingVersionText(drawingId: string, versionText: string) {
    return this.patchDrawing(drawingId, { versionText });
  }

  updateDrawingAIScaleDetectionStatus(drawingId: string, isScaleDetectionVerified: boolean) {
    return this.patchDrawing(drawingId, { isScaleDetectionVerified });
  }

  getDrawingsWithAnnotations(estimateId: string) {
    return this.httpClient.get(this.annotationsBaseUri + '/annotations/drawinghasannotations/' + estimateId);
  }

  updateDrawingOrder(drawingId: string, order: number) {
    return this.patchDrawing(drawingId, { order });
  }

  updateDrawingStatus(drawingId: string, status: StatusType) {
    return this.patchDrawing(drawingId, { status });
  }

  updateDrawingFullScale(drawingId: string, newScale: Scale) {
    return this.httpClient.patch(`${this.drawingsBaseUri}/drawing/scale/${drawingId}`, [
      { op: 'replace', path: '/scale', value: newScale },
      { op: 'replace', path: '/scaleId', value: newScale.id },
    ]);
  }

  updateMultipleDrawingsFullScale(drawingIds: string[], scale: Scale) {
    return this.httpClient.post(`${this.drawingsBaseUri}/drawing/scale`, { scale, drawingIds });
  }

  updateDrawingRotation(drawingId: string, rotation: number) {
    return this.patchDrawing(drawingId, { rotation });
  }

  saveLegend(drawingId: string, legend: Legend) {
    return this.patchDrawing(drawingId, { legend });
  }

  drawingNameAndNumberExists(
    estimateId: string,
    excludeId: string,
    drawingName: string,
    numberText: string
  ): Observable<boolean> {
    const encodedDrawingName = encodeURIComponent(drawingName);
    const encodedNumberText = numberText ? encodeURIComponent(numberText) : '';
    const encodedExcludeId = excludeId ? encodeURIComponent(excludeId) : '';

    return this.httpClient.get<boolean>(
      `${this.drawingsBaseUri}/drawing/records/exists` +
        `?estimateId=${estimateId}` +
        `&name=${encodedDrawingName}` +
        `&numberText=${encodedNumberText}` +
        `&excludeId=${encodedExcludeId}`
    );
  }

  restoreDrawing(drawingId: string) {
    return this.httpClient.post<boolean>(`${this.drawingsBaseUri}/drawing/restore/${drawingId}`, {});
  }

  saveDrawingOverlay(overlay: DrawingOverlay) {
    return this.httpClient.post<DrawingOverlay>(`${this.drawingsBaseUri}/overlay`, overlay);
  }

  replaceDrawingOverlay(overlay: DrawingOverlay) {
    return this.httpClient.post<DrawingOverlay>(`${this.drawingsBaseUri}/overlay/replace`, overlay);
  }

  updateDrawingOverlay(overlay: DrawingOverlay) {
    return this.httpClient.post<DrawingOverlay>(`${this.drawingsBaseUri}/overlay/update`, overlay);
  }

  swapDrawingOverlay(overlay: DrawingOverlay) {
    return this.httpClient.patch<DrawingOverlay[]>(`${this.drawingsBaseUri}/overlay/swap`, {
      initialDrawingId: overlay.initialDrawingId,
      revisedDrawingId: overlay.revisedDrawingId,
      estimateId: overlay.estimateId,
    });
  }

  getDrawingOverlays(estimateId: string) {
    return this.httpClient.get<DrawingOverlay[]>(`${this.drawingsBaseUri}/overlay/${estimateId}`);
  }

  deleteDrawingOverlay(drawingOverlayId: string) {
    return this.httpClient.delete(`${this.drawingsBaseUri}/overlay/${drawingOverlayId}`);
  }

  deleteAllAssociatedOverlaysForDrawing(drawingId: string) {
    return this.httpClient.delete(`${this.drawingsBaseUri}/overlay/drawing/${drawingId}`);
  }

  patchDrawingOverlay(patchOverlay: Partial<DrawingOverlay>, overlayId: string) {
    const operations = Object.entries(patchOverlay).reduce(
      (accumulator, [key, value]) => {
        if (key === 'id') {
          return accumulator;
        }
        accumulator.push({ op: 'replace', path: `/${key}`, value: patchOverlay[key] });
        return accumulator;
      },
      [] as Array<{ op: string; path: string; value: any }>
    );
    return this.httpClient.patch<DrawingOverlay>(`${this.drawingsBaseUri}/overlay/${overlayId}`, operations);
  }
}
