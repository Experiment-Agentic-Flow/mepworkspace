import { Inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { View } from '@hcworkspace/shared/views/model';
import { ViewsConfig } from '../config/views.config';

@Injectable({
  providedIn: 'root'
})
export class ViewsService {

  constructor(@Inject(ViewsConfig) private env: ViewsConfig, private httpClient: HttpClient){
  }

  dummyDataViews: View[] = [];

  getViewsForEstimate(estimateId: string): Observable<any>{
   //return this.http.get(this.env.viewsURI);
   //return this.httpClient.get<View[]>(this.env.viewsURI + "/" + estimateId);
   return of(this.dummyDataViews);
  }

  createPinnedView(view): Observable<any>{
    //return this.http.post(this.env.viewsURI, view);
    return this.httpClient.post<View>(this.env.viewsURI + '/pinned', view);
    return of(view);
  }

}
