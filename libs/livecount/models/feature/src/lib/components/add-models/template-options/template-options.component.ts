import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TemplateOptions } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-add-model-template-options',
  templateUrl: './template-options.component.html',
  styleUrls: ['./template-options.component.scss'],
  standalone: false
})
export class TemplateOptionsComponent {
  @Input() public disableSaveAs = false;
  @Output() public itemClick: EventEmitter<TemplateOptions> = new EventEmitter()
  public options = TemplateOptions;

  public onItemClick(optionClicked: TemplateOptions): void {
    this.itemClick.emit(optionClicked);
  }
}
