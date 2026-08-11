import { Component, ChangeDetectionStrategy } from '@angular/core';
import { BannerService } from './banner-service';

@Component({
  selector: 'twineworkspace-banner',
  templateUrl: './banner.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./banner.component.css'],
})
export class BannerComponent {
  constructor(readonly bannerService: BannerService) {}
}
