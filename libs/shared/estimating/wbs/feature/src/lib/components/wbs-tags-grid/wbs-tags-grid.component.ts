import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoService } from '@ngneat/transloco';
import {
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  MEPGridComponent,
  MEPToolbarOptions,
  createEditingOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem, defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
  selector: 'mep-wbs-tags-grid',
  templateUrl: './wbs-tags-grid.component.html',
  styleUrls: ['./wbs-tags-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
})
export class WbsTagsGridComponent implements OnInit {
  @Input() gridOptions: MEPGridOptions;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    this.gridOptions.toolbarOptions = this.getToolbarOptions();
  }

  private getToolbarOptions() {
    const toolBarOptions: MEPToolbarOptions = {
      visible: true,
      elementAttr: { id: 'wbsGridToolbar' },
      items: [
        {
          ...defaultCreateToolbarItem,
          id: 'createWbsCategory',
          text: this.translocoService.translate('workBreakdownStructure.toolbar.createTag'),
          itemClicked: (action: MEPToolbarItem) => {
            this.mepGrid?.dxGrid?.instance.addRow();
          },
        },
      ],
      showColumnPicker: false,
      showColumnGrouping: false,
    };
    return toolBarOptions;
  }
}
