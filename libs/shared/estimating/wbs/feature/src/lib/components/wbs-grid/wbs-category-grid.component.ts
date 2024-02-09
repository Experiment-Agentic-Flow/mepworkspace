import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { WbsGridColumnDefinition } from './configuration/wbs-grid-column-definition';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';

@Component({
  selector: 'mep-wbs-category-grid',
  templateUrl: './wbs-category-grid.component.html',
  styleUrls: ['./wbs-category-grid.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    SharedUserInterfaceMepGridModule,
    SharedLegacyUiCommonModule,
    TranslocoModule,
    TranslocoDirective,
  ],
  providers: [WbsGridColumnDefinition],
})
export class WbsCategoryGridComponent implements OnInit {
  @Input() gridOptions: MEPGridOptions;

  constructor() {}

  ngOnInit() {}
}
