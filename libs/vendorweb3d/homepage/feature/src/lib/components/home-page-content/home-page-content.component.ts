import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { Category } from '@hcworkspace/vendorweb3d/homepage/model';

@Component({
  selector: 'mep-home-page-content',
  templateUrl: './home-page-content.component.html',
  styleUrl: './home-page-content.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HomePageContentComponent {
  @Input() manufacturers: Manufacturer[];
  @Input() manufacturersRedirectLink: string;
  @Input() categories: Category[];
  @Input() categoriesRedirectLink: string;
}
