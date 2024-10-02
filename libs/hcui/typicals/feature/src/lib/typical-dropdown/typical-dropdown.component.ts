import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { DxDropDownButtonComponent, DxDropDownButtonModule, DxListModule, DxTooltipModule } from 'devextreme-angular';
import { featureScopeFactory } from '../transloco.scope';
import { Observable, take } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import { TypicalsFacade, TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-typical-dropdown',
  templateUrl: './typical-dropdown.component.html',
  styleUrl: './typical-dropdown.component.scss',
  standalone: true,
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
  ],
})
export class TypicalDropdownComponent {
  @ViewChild(DxDropDownButtonComponent, { static: false }) dropDownButton: DxDropDownButtonComponent;

  @Input() disableButton$: Observable<boolean>;
  @Input() selectedItemIds: string[];
  @Output() isCreateNewTypical = new EventEmitter<boolean>();
  @Output() addItemsToTypical = new EventEmitter<string>();

  existingTypicalItems: DataSource;
  estimateId: string;

  constructor(
    private typicalsService: TypicalsService,
    private typicalsFacade: TypicalsFacade,
    private estimatesApi: EstimatesApi,
  ) {

    this.estimatesApi.selectedEstimateId$.pipe(take(1)).subscribe((selectedEstimateId) => {
      this.estimateId = selectedEstimateId;
    });
  }
  
  openTypicalsMenu() {
    this.isCreateNewTypical.emit(true);
    this.dropDownButton.instance.close();
  }

  itemClick(e) {
    const typicalHeaderId = e.itemData.id.toString();
    this.typicalsFacade.addItemsToTypical(this.estimateId, typicalHeaderId, this.selectedItemIds);
    this.dropDownButton.instance.close();
  }

  dropdownButtonClick() {
    this.existingTypicalItems = this.typicalsService.getDataSourceConfiguration(this.existingTypicalItems);
  }
}
