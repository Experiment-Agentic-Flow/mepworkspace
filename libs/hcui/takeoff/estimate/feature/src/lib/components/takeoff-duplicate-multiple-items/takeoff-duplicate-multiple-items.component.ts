import { ChangeDetectorRef, Component, DestroyRef, effect, EventEmitter, inject, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

@Component({
  selector: 'mep-takeoff-duplicate-multiple-items',
  standalone: true,
  imports: [
    WbsSelectComponent,
    DxPopupModule,
    TranslocoModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedDrawingsFeatureModule,
  ],
  templateUrl: './takeoff-duplicate-multiple-items.component.html',
  styleUrl: './takeoff-duplicate-multiple-items.component.scss',
})
export class TakeoffDuplicateMultipleItemsComponent implements OnChanges {


  @Input() visible: boolean;
  @Output() isPopUpOpen = new EventEmitter<boolean>();
  @Output() duplicationSuccess = new EventEmitter();

  private readonly estimateTakeoffFacade = inject(EstimateTakeoffFacade);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly selectedItemsSignalService = inject(SelectedItemsSignalService);
  private selectedEstimateLineItems: EstimateLineItem[] = [];

  isBusy = false;
  selectedDrawingId: string;

  constructor( private cd: ChangeDetectorRef ) {
    effect(() => {
      if (this.estimateTakeoffFacade.isDuplicatedSuccessfully()) {
        this.isBusy = false;
        this.closePopUp();
        this.duplicationSuccess.emit();
      }
      if(this.estimateTakeoffFacade.isDuplicatedFailure()){
        this.isBusy = false;
        this.cd.markForCheck();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.visible.currentValue) { // pop-up shows up
      this.selectedEstimateLineItems = this.selectedItemsSignalService.getSelectedItems();

      // needs a filter on how many drawing ids are and based on that this header should adjust
      this.selectedDrawingId = this.selectedEstimateLineItems[0]?.drawingId;
    }
  }

  closePopUp() {
    this.isPopUpOpen.emit(false);
  }

  onSubmit(): void {
    this.isBusy = true;

    this.estimateTakeoffFacade.duplicateEstimateLineItems(
      this.estimateApi.selectedEstimateId(),
      this.selectedEstimateLineItems
    );
  }
}
