import { Injectable, Inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ProductSetupService {
  constructor() {}

  getHeaderIcon(): string {
    return '../assets/images/blueMidBkg_logoOnly.svg';
  }
}
