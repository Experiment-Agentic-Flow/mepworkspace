import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class StylesService {
  constructor(
    private http: HttpClient,
    @Inject(ANNOTATIONS_BASE_URI) private annotationsBaseURI
  ) {}

  getJobStyles(jobId: string): Observable<Style[]> {
    return this.http.get<Style[]>(`${this.annotationsBaseURI}/styles/jobStyles?jobId=${jobId}`);
  }

  getCompanyStyles(): Observable<Style[]> {
    return this.http.get<Style[]>(`${this.annotationsBaseURI}/styles/companyStyles`);
  }

  copyCompanyStylesToJob(jobId: string, industry: string): Observable<any> {
    const body = {
      jobId: jobId,
      industry: industry,
    };

    return this.http.post(`${this.annotationsBaseURI}/styles/copyCompanyStylesToJob`, body);
  }

  createStyle(style: Style): Observable<Style> {
    return this.http.post<Style>(`${this.annotationsBaseURI}/styles`, style);
  }

  updateStyle(style: Style): Observable<boolean> {
    return this.http.put<boolean>(`${this.annotationsBaseURI}/styles`, style);
  }

  deleteStyle(styleId: string): Observable<boolean> {
    const url = `${this.annotationsBaseURI}/styles/${styleId}`;
    return this.http.delete<boolean>(url);
  }

  addCompanyStylesToJob(styleIds: string[], jobId: string): Observable<any> {
    const body = {
      companyStyleIds: styleIds,
      jobId: jobId,
    };

    return this.http.post(`${this.annotationsBaseURI}/styles/addCompanyStylesToJob`, body);
  }
}
