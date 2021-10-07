import { Inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { StylesConfig } from '../config/stylesConfig';
import { Style } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class StylesService {

  constructor(private http: HttpClient, @Inject(StylesConfig) private env: StylesConfig) {

  }

  getStyles(): Observable<any> {
    const url = `${this.env.annotationsStylesURI}/styles`;
    return this.http.get(url);
  }

  createStyle(style): Observable<any>{
    const url = `${this.env.annotationsStylesURI}/styles`;
    return this.http.post(url, style.payload);
  }
}
