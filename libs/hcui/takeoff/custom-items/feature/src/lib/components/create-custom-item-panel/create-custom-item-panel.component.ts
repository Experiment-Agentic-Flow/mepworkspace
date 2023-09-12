import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CreateCustomItemPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { MepGridItemsUpdateMonitor, UPDATE_STATUS } from 'libs/shared/user-interface/mep-grid/src/lib/services/mep-grid-items-update-monitor';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

@Component({
  selector: 'mep-create-custom-item-panel',
  templateUrl: './create-custom-item-panel.component.html',
  styleUrls: ['./create-custom-item-panel.component.scss'],
  providers: [CreateCustomItemPanelFacade],
})
export class CreateCustomItemPanelComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject();
  @Input() isAutoFittingsEnabled = false;

  currency$: Observable<string>;

  constructor(
    private takeoffStateService: StateService,
    private customItemsPanelFacade: CreateCustomItemPanelFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private gridItemsUpdateMonitor: MepGridItemsUpdateMonitor,
    private coreTakeoffFacade: CoreTakeoffFacade
  ) {}

  ngOnInit() {
    this.currency$ = this.takeoffStateService.currencySymbol$;

    this.gridItemsUpdateMonitor.updateStatusItemsGrid$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((updateStatusItemsGrid) => {
        //show toaster if failure
        if (updateStatusItemsGrid === UPDATE_STATUS.updateFailure) {
          this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.insertItem.failedInsert'));
          this.coreTakeoffFacade.commitTakeoffFailure();
        }
        //save item when the update is completed
        if (updateStatusItemsGrid === UPDATE_STATUS.updateCompleted) {
          this.customItemsPanelFacade.takeoffCommitted();
          this.gridItemsUpdateMonitor.setUpdateStatusItemsGrid(UPDATE_STATUS.none);
        }
      });
  }

  onTakeoffCommitted() {
    this.gridItemsUpdateMonitor.setUpdateStatusItemsGrid(UPDATE_STATUS.updateNeeded);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
