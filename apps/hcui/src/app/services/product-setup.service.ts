import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ProductSetupService {
  constructor() {}

  getHeaderIcon(isMenuHidden: boolean): string {
    const logo = isMenuHidden ? './assets/images/Estimation-MEP-logo.svg' : '../assets/images/blueMidBkg_logoOnly.svg';
    return logo;
  }
}
