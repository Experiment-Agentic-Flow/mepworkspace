import { Component } from '@angular/core';
import { BannerService } from './banner-service';

@Component({
  selector: 'twineworkspace-banner',
    templateUrl: './banner.component.html',
    styleUrls: ['./banner.component.css'],
  standalone: false
})
  export class BannerComponent {
      constructor(readonly bannerService: BannerService) {}
  }