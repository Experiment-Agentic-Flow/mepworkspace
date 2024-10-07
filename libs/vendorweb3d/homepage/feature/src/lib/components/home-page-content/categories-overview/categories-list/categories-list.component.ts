import { Component } from '@angular/core';
import {
  Category,
  categoriesData,
  categoriesTitleText,
  categoriesTitleIcon,
  categoriesLinkText,
  categoriesLinkIcon,
} from '@hcworkspace/vendorweb3d/homepage/model';

@Component({
  selector: 'mep-categories-list',
  templateUrl: './categories-list.component.html',
  styleUrl: './categories-list.component.scss',
})
export class CategoriesListComponent {
  titleText = categoriesTitleText;
  titleIcon = categoriesTitleIcon;
  linkText = categoriesLinkText;
  linkIcon = categoriesLinkIcon;
  linkRoute = '/search';
  categories: Category[] = categoriesData;
}
