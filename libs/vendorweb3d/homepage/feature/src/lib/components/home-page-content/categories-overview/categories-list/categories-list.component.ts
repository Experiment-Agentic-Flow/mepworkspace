import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import {
  Category,
  categoriesTitleText,
  categoriesTitleIcon,
  categoriesLinkText,
  categoriesLinkIcon,
} from '@hcworkspace/vendorweb3d/homepage/model';

@Component({
  selector: 'mep-categories-list',
  templateUrl: './categories-list.component.html',
  styleUrl: './categories-list.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CategoriesListComponent {
  @Input() categories: Category[];
  @Input() redirectLink: string;

  titleText = categoriesTitleText;
  titleIcon = categoriesTitleIcon;
  linkText = categoriesLinkText;
  linkIcon = categoriesLinkIcon;
  linkRoute = '/search';
}
