import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import {
  AlternateItemsFacade,
  EstimateLineItemSummaryService,
  ReplacedItemDetail,
} from '@hcworkspace/hcui/summary/data-access';
import { ItemInfo } from '@hcworkspace/shared/user-interface/mep-item-info';
import { scopeName } from '../../../../transloco.scope';
import { take, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-summary-description-template',
  templateUrl: './summary-description-template.component.html',
  styleUrls: ['./summary-description-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryDescriptionCellTemplateComponent implements OnDestroy {
  activeReplacedId;
  summaryOriginalItemDetails: ItemInfo[] = [];
  ORIGINAL_ITEM_DETAILS_POPUP_WIDTH = 450;

  private unsubscribe$ = new Subject<void>();

  constructor(
    private alternateItemsFacade: AlternateItemsFacade,
    private translocoService: TranslocoService,
    private cd: ChangeDetectorRef
  ) {}

  onDescriptionClick(replaceId: string) {
    this.activeReplacedId = replaceId;
    this.summaryOriginalItemDetails = [];

    if (!!this.activeReplacedId) {
      this.alternateItemsFacade.alternateItemSelected(replaceId);

      this.alternateItemsFacade.getReplacedItemDetailSuccess$
        .pipe(take(1), takeUntil(this.unsubscribe$))
        .subscribe(({ replacedItemDetail }: { replacedItemDetail: ReplacedItemDetail }) => {
          this.setSummaryOriginalItemDetails(replacedItemDetail);
          this.cd.markForCheck();
        });
    }
  }

  onSummaryOriginalItemDetailsPopupClose() {
    this.activeReplacedId = undefined;
  }

  private setSummaryOriginalItemDetails(replacedItemDetail: ReplacedItemDetail) {
    this.summaryOriginalItemDetails = [
      {
        fieldName: this.translocoService.translateObject(`${scopeName}.grid.originalItem.catalogNumber`),
        fieldValue: replacedItemDetail.catalogNumber,
      },
      {
        fieldName: this.translocoService.translateObject(`${scopeName}.grid.originalItem.itemDescription`),
        fieldValue: replacedItemDetail.itemDescription,
      },
      {
        fieldName: this.translocoService.translateObject(`${scopeName}.grid.originalItem.size`),
        fieldValue: replacedItemDetail.sizeString,
      },
      {
        fieldName: this.translocoService.translateObject(`${scopeName}.grid.originalItem.manufacturer`),
        fieldValue: replacedItemDetail.manufacturer,
      },
    ];
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
