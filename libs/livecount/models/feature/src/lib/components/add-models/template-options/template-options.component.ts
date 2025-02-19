import { Component, Input } from '@angular/core';
import { TemplateOptions } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-add-model-template-options',
  templateUrl: './template-options.component.html',
  styleUrls: ['./template-options.component.scss'],
})
export class TemplateOptionsComponent {
  @Input() public disableSaveAs = false;
  public options = TemplateOptions;
}
