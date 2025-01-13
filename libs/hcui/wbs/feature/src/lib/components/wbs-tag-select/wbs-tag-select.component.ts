import { Component, Input } from '@angular/core';
import { NgSelectComponent } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';

@Component({
  selector: 'mep-wbs-tag-select',
  standalone: true,
  imports: [FormsModule, NgSelectComponent],
  templateUrl: './wbs-tag-select.component.html',
  styleUrl: './wbs-tag-select.component.scss',
})
export class WbsTagSelectComponent {
  @Input() wbsTags: WbsNode[];
  @Input() noWbsTagsFoundText: string;
  selectedWbsTag: WbsNode;

  onTagChange(event: WbsNode) {
    this.selectedWbsTag = event;
  }
}
