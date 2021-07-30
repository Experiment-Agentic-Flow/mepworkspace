import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class ProductSetupService {

  constructor(@Inject(DOCUMENT) private document: HTMLDocument) {}

  getHeaderIcon(isMenuHidden: boolean): string {
    const logo = isMenuHidden ? './assets/images/Estimation-MEP-logo.svg' : '../assets/images/blueMidBkg_logoOnly.svg';
    return logo;
  }
}
