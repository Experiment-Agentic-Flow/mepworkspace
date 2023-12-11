import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SystemServiceService {

  constructor() { }
  setSystemChange(value: string) {
    localStorage.setItem('SelectedSystem', value);
  }

getSystemChange(): string {
    return localStorage.getItem('SelectedSystem') || '';
}
}
