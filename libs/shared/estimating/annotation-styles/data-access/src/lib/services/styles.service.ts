import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { Observable } from 'rxjs';

interface CopyStylesResponse {
  stylesMap: Record<string, string>;
  styles: Style[];
}

@Injectable({
  providedIn: 'root',
})
export class StylesService {
  constructor(
    private http: HttpClient,
    @Inject(ANNOTATIONS_BASE_URI) private annotationsBaseURI
  ) {}

  getJobStyles(jobId: string): Observable<Style[]> {
    return this.http.get<Style[]>(`${this.annotationsBaseURI}/styles?jobId=${jobId}`);
  }

  getCompanyStyles(region: Region): Observable<Style[]> {
    return this.http.get<Style[]>(`${this.annotationsBaseURI}/styles?jobId=null&region=${region}`);
  }

  copyCompanyStylesToJob(jobId: string, industry: string) {
    return this.http.post<CopyStylesResponse>(`${this.annotationsBaseURI}/styles/copy`, {
      fromCompany: true,
      toJobId: jobId,
      industry,
    });
  }

  createOrReplaceStyle(style: Style) {
    return this.http.put<Style>(`${this.annotationsBaseURI}/styles`, style);
  }

  deleteStyle(styleId: string): Observable<boolean> {
    const url = `${this.annotationsBaseURI}/styles/${styleId}`;
    return this.http.delete<boolean>(url);
  }

  copyStylesToJob(styleIds: string[], jobId: string) {
    return this.http.post<CopyStylesResponse>(`${this.annotationsBaseURI}/styles/copy`, {
      fromStyleIds: styleIds,
      toJobId: jobId,
    });
  }
}
