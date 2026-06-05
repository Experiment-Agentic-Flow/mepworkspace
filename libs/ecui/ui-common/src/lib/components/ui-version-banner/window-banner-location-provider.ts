import { Injectable } from '@angular/core';
import { BannerLocationProvider } from './banner-location-provider';

@Injectable()
export class WindowBannerLocationProvider extends BannerLocationProvider {
  getLocation(): Location {
    return window.location;
  }
}
