import { Component, Input } from '@angular/core';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';

@Component({
  selector: 'mep-home-page-content',
  templateUrl: './home-page-content.component.html',
  styleUrl: './home-page-content.component.scss',
})
export class HomePageContentComponent {
  @Input() manufacturers: Manufacturer[];
  @Input() manufacturersRedirectLink: string;
}
