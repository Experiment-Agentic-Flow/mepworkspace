import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { DxDropDownButtonComponent, DxDropDownButtonModule, DxListModule, DxTooltipModule } from 'devextreme-angular';
import { featureScopeFactory } from '../transloco.scope';
import { Observable } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import { TypicalsFacade, TypicalsService } from '@hcworkspace/hcui/typicals/data-access';

@Component({
    selector: 'mep-typical-dropdown',
    templateUrl: './typical-dropdown.component.html',
    styleUrl: './typical-dropdown.component.scss',
    imports: [
        CommonModule,
        DxDropDownButtonModule,
        DxListModule,
        DxTooltipModule,
        TranslocoDirective,
        TranslocoModule
    ],
    providers: [
        {
            provide: TRANSLOCO_SCOPE,
            useFactory: featureScopeFactory,
            multi: true,
        },
    ]
})
export class TypicalDropdownComponent {
  @ViewChild(DxDropDownButtonComponent, { static: false }) dropDownButton: DxDropDownButtonComponent;

  @Input() disableButton$: Observable<boolean>;
  @Input() itemIdsToAdd: string[];
  @Output() isCreateNewTypical = new EventEmitter<boolean>();
  existingTypicalItems: DataSource;

  constructor(
    private typicalsService: TypicalsService,
    private typicalsFacade: TypicalsFacade,
  ) {}
  
  openTypicalsMenu() {
    this.isCreateNewTypical.emit(true);
    this.dropDownButton.instance.close();
  }

  itemClick(e) {
    const typicalHeaderId = e.itemData.id.toString();
    const estimateId = this.typicalsService.selectedEstimateId;
    this.typicalsFacade.addItemsToTypical(typicalHeaderId, this.itemIdsToAdd, estimateId);
    this.dropDownButton.instance.close();
  }

  dropdownButtonClick() {
    this.existingTypicalItems = this.typicalsService.getDataSourceConfiguration(this.existingTypicalItems);
  }
}
