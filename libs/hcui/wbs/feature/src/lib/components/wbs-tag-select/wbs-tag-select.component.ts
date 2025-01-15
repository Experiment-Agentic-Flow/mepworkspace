import { Component, Input, OnInit } from '@angular/core';
import { NgSelectComponent } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { DxTooltipModule } from 'devextreme-angular';
@Component({
  selector: 'mep-wbs-tag-select',
  standalone: true,
  imports: [FormsModule, NgSelectComponent, NgSelectModule, DxTooltipModule],
  templateUrl: './wbs-tag-select.component.html',
  styleUrl: './wbs-tag-select.component.scss',
})
export class WbsTagSelectComponent implements OnInit {
  @Input() wbsTags: WbsNode[];
  @Input() noWbsTagsFoundText: string;
  selectedWbsTag: WbsNode;

  ngOnInit() {
    this.wbsTags = this.wbsTags.map((tag) => ({
      ...tag,
      nodeName: tag.nodeName.trim(),
    }));

  }

  onTagChange(event: WbsNode) {
    this.selectedWbsTag = event;
  }
}
