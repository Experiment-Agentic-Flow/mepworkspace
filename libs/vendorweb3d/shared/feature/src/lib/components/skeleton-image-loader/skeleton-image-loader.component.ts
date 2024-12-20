import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-skeleton-image-loader',
  templateUrl: './skeleton-image-loader.component.html',
  styleUrl: './skeleton-image-loader.component.scss',
})
export class SkeletonImageLoaderComponent {
  @Input() width = '80px';
  @Input() height = '80px';
}
