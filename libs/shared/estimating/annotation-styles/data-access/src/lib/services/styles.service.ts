import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { ANNOTATION_STYLES_BASE_URI } from '@hcworkspace/shared/estimating/annotation-styles/tokens';

@Injectable({
  providedIn: 'root',
})
export class StylesService {
  constructor(private http: HttpClient, @Inject(ANNOTATION_STYLES_BASE_URI) private annotationStylesBaseURI) {}

  getJobStyles(jobId: string): Observable<Style[]> {
    return this.http.get<Style[]>(`${this.annotationStylesBaseURI}/styles/jobStyles?jobId=${jobId}`);
  }

  getCompanyStyles(): Observable<Style[]> {
    return this.http.get<Style[]>(`${this.annotationStylesBaseURI}/styles/companyStyles`);
  }

  copyCompanyStylesToJob(jobId: string, industry: string): Observable<any> {
    const body = {
      jobId: jobId,
      industry: industry,
    };

    return this.http.post(`${this.annotationStylesBaseURI}/styles/copyCompanyStylesToJob`, body);
  }

  createStyle(style: Style): Observable<Style> {
    return this.http.post<Style>(`${this.annotationStylesBaseURI}/styles`, style);
  }

  updateStyle(style: Style): Observable<boolean> {
    return this.http.put<boolean>(`${this.annotationStylesBaseURI}/styles`, style);
  }

  deleteStyle(styleId: string): Observable<boolean> {
    const url = `${this.annotationStylesBaseURI}/styles/${styleId}`;
    return this.http.delete<boolean>(url);
  }

  addCompanyStylesToJob(styleIds: string[], jobId: string): Observable<any> {
    const body = {
      companyStyleIds: styleIds,
      jobId: jobId,
    };

    return this.http.post(`${this.annotationStylesBaseURI}/styles/addCompanyStylesToJob`, body);
  }
}
