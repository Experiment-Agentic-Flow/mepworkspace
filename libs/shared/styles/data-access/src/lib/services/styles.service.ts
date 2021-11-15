import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { StylesConfig } from '../config/stylesConfig';
import { Style } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class StylesService {
  constructor(private http: HttpClient, @Inject(StylesConfig) private env: StylesConfig) {}

  getStyles(): Observable<any> {
    return this.http.get(`${this.env.annotationsStylesURI}/styles`);
  }

  createStyle(style): Observable<any> {
    return this.http.post(`${this.env.annotationsStylesURI}/styles`, style.style);
  }

  updateStyle(style: Style): Observable<boolean> {
    return this.http.put<boolean>(`${this.env.annotationsStylesURI}/styles`, style);
  }
  
  deleteStyle(styleId: string): Observable<boolean> {
    const url = `${this.env.annotationsStylesURI}/styles/${styleId}`;
    return this.http.delete<boolean>(url);
  }
}
