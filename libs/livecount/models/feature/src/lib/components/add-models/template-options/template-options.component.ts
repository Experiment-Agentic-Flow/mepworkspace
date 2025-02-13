import { Component, Input } from '@angular/core';
import { TemplateOptions } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-model-template-options',
  templateUrl: './template-options.component.html',
  styleUrls: ['./template-options.component.scss'],
})
export class TemplateOptionsComponent {
  @Input() public disabled = false;
  public menuItemsShown = false;
  public options = TemplateOptions;
}
