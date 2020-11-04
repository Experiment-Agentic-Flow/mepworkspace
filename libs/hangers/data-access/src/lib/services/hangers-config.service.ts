import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class HangersConfigService {

  constructor(private http: HttpClient) { }
}
