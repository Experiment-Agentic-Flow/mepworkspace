import { Component, Input } from '@angular/core';
import { HelpResource, ResourceType } from '@hcworkspace/vendorweb3d/support/model';

@Component({
  selector: 'mep-help-resource',
  templateUrl: './help-resource.component.html',
  styleUrl: './help-resource.component.scss',
})
export class HelpResourceComponent {
  @Input() resource: HelpResource;

  handleResourceClick(type: ResourceType) {
    console.log(type, 'type');
  }
}
