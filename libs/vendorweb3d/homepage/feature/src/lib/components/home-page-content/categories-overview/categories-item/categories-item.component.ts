import { Component, Input } from '@angular/core';
import { Category } from '@hcworkspace/vendorweb3d/homepage/model';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-categories-item',
  templateUrl: './categories-item.component.html',
  styleUrl: './categories-item.component.scss',
})
export class CategoriesItemComponent {
  @Input() category: Category;
  @Input() redirectLink: string;
  protected readonly SearchViewModes = SearchViewModes;
}
