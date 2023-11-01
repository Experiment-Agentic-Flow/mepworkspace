import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { StylesConfig } from '../config/stylesConfig';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';

@Injectable({
  providedIn: 'root',
})
export class StylesService {
  constructor(private http: HttpClient, @Inject(StylesConfig) private env: StylesConfig) {}

  getJobStyles(jobId: string): Observable<Style[]> {
    return this.http.get<Style[]>(`${this.env.annotationsStylesURI}/styles/jobStyles?jobId=${jobId}`);
  }

  getCompanyStyles(): Observable<Style[]> {
    return this.http.get<Style[]>(`${this.env.annotationsStylesURI}/styles/companyStyles`);
  }

  copyCompanyStylesToJob(jobId: string, industry: string): Observable<any> {
    const body = {
      jobId: jobId,
      industry: industry,
    };

    return this.http.post(`${this.env.annotationsStylesURI}/styles/copyCompanyStylesToJob`, body);
  }

  createStyle(style: Style): Observable<Style> {
    return this.http.post<Style>(`${this.env.annotationsStylesURI}/styles`, style);
  }

  updateStyle(style: Style): Observable<boolean> {
    return this.http.put<boolean>(`${this.env.annotationsStylesURI}/styles`, style);
  }

  deleteStyle(styleId: string): Observable<boolean> {
    const url = `${this.env.annotationsStylesURI}/styles/${styleId}`;
    return this.http.delete<boolean>(url);
  }

  addCompanyStylesToJob(styleIds: string[], jobId: string): Observable<any> {
    const body = {
      companyStyleIds: styleIds,
      jobId: jobId,
    };

    return this.http.post(`${this.env.annotationsStylesURI}/styles/addCompanyStylesToJob`, body);
  }
}
