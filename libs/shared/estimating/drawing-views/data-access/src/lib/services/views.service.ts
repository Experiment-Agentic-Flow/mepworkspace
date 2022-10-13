import { Inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { ViewsConfig } from '../config/views.config';

@Injectable({
  providedIn: 'root',
})
export class ViewsService {
  constructor(@Inject(ViewsConfig) private env: ViewsConfig, private httpClient: HttpClient) {}

  dummyDataViews: View[] = [];

  getViewsForEstimate(estimateId: string): Observable<any> {
    return this.httpClient.get<View[]>(this.env.viewsURI + '/' + estimateId);
  }

  getViewNameExists(drawingId: string, viewName: string): Observable<boolean> {
    return this.httpClient.get<boolean>(this.env.viewsURI + `?drawingId=${drawingId}&name=${viewName}`);
  }

  createPinnedView(view): Observable<any> {
    return this.httpClient.post<View>(this.env.viewsURI + '/pinned', view);
  }

  createLinkedView(openingLinkView, closingLinkView): Observable<any> {
    return this.httpClient.post<View>(this.env.viewsURI + '/linked', {
      openingLink: openingLinkView,
      closingLink: closingLinkView,
    });
  }

  deletePinnedView(view): Observable<any> {
    return this.httpClient.delete<View[]>(this.env.viewsURI + `?drawingId=${view.drawingId}&viewId=${view.id}`);
  }
}
