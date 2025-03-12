import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TemplateOptions } from '@hcworkspace/livecount/models/model';
import { ItemClickEvent } from 'devextreme/ui/list';

@Component({
  selector: 'mep-add-model-template-options',
  templateUrl: './template-options.component.html',
  styleUrls: ['./template-options.component.scss'],
  standalone: false
})
export class TemplateOptionsComponent {
  @Input() public disableSaveAs = false;
  @Input() public disableSaveChanges = false;
  @Output() public itemClick: EventEmitter<TemplateOptions> = new EventEmitter()
  public options = TemplateOptions;

  public onItemClick(event: ItemClickEvent): void {
    this.itemClick.emit(event.itemData?.id);
  }
}
