import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { SkeletonImageLoaderClassesEnum } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-skeleton-image-loader',
  templateUrl: './skeleton-image-loader.component.html',
  styleUrl: './skeleton-image-loader.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SkeletonImageLoaderComponent {
  @Input() width = '80px';
  @Input() height = '80px';
  @Input() loaderType = '';

  loaderClassesEnum = SkeletonImageLoaderClassesEnum;
  defaultLoaderClass = SkeletonImageLoaderClassesEnum.EmptyImage;
}
