import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Category } from '@hcworkspace/vendorweb3d/homepage/model';
import { DEFAULT_IMAGE, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-categories-item',
  templateUrl: './categories-item.component.html',
  styleUrl: './categories-item.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CategoriesItemComponent {
  @Input() category: Category;
  @Input() redirectLink: string;

  isLogoLoaded = false;

  protected readonly SearchViewModes = SearchViewModes;
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;
}
