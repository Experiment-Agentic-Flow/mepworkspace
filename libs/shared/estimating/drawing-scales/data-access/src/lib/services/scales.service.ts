import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ScalesConfig } from '../config/scalesConfig';

@Injectable({
  providedIn: 'root',
})
export class ScalesService {
  constructor(
    private http: HttpClient,
    @Inject(ScalesConfig) private env: ScalesConfig
  ) {}
  getScales(): Observable<any> {
    return this.http.get(this.env.scalesURI);
  }

  createScale(scale): Observable<any> {
    return this.http.post(this.env.scalesURI, scale.payload);
  }

  deleteScale(scaleId: string): Observable<any> {
    const url = `${this.env.scalesURI}/${scaleId}`;
    return this.http.delete(url);
  }
}
