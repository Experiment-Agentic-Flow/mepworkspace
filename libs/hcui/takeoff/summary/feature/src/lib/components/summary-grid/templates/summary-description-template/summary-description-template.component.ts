import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { AlternateItemsFacade, ReplacedItemDetail } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { ItemDetails } from '@hcworkspace/shared/user-interface/mep-alternate-dialog';
import { ItemInfo } from '@hcworkspace/shared/user-interface/mep-item-info';
import { featureScopeName } from '../../../../transloco.scope';
import { filter, map, takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'mep-summary-description-template',
  templateUrl: './summary-description-template.component.html',
  styleUrls: ['./summary-description-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class SummaryDescriptionCellTemplateComponent implements OnDestroy {
  activeReplacedId;
  summaryOriginalItemDetails$: Observable<ItemInfo[]>;
  alternateItemDetailsForTooltip: ItemDetails = new ItemDetails();
  ORIGINAL_ITEM_DETAILS_POPUP_WIDTH = 450;

  private unsubscribe$ = new Subject<void>();

  constructor(
    private alternateItemsFacade: AlternateItemsFacade,
    private translocoService: TranslocoService,
    private cdr: ChangeDetectorRef
  ) {
    this.summaryOriginalItemDetails$ = this.alternateItemsFacade.selectedReplacedItemDetail$.pipe(
      filter((selectedReplacedItemDetail) => !!selectedReplacedItemDetail),
      map((selectedReplacedItemDetail) => this.setSummaryOriginalItemDetails(selectedReplacedItemDetail))
    );

    this.alternateItemsFacade.selectedReplacedItemDetail$
      .pipe(
        filter((detail) => !!detail),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((detail) => {
        this.alternateItemDetailsForTooltip = {
          catalogNumber: detail.catalogNumber,
          itemDescription: detail.itemDescription,
          size: detail.sizeString,
          manufacturer: detail.manufacturer,
        };
        this.cdr.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  onAlternateIconHover(replacedId: string) {
    this.alternateItemsFacade.alternateItemSelected(replacedId);
  }

  onDescriptionClick(replaceId: string) {
    this.activeReplacedId = replaceId;

    if (!!this.activeReplacedId) {
      this.alternateItemsFacade.alternateItemSelected(replaceId);
    }
  }

  onSummaryOriginalItemDetailsPopupClose() {
    this.activeReplacedId = undefined;
  }

  private setSummaryOriginalItemDetails(replacedItemDetail: ReplacedItemDetail) {
    return [
      {
        fieldName: this.translocoService.translateObject(`${featureScopeName}.grid.originalItem.catalogNumber`),
        fieldValue: replacedItemDetail.catalogNumber,
      },
      {
        fieldName: this.translocoService.translateObject(`${featureScopeName}.grid.originalItem.itemDescription`),
        fieldValue: replacedItemDetail.itemDescription,
      },
      {
        fieldName: this.translocoService.translateObject(`${featureScopeName}.grid.originalItem.size`),
        fieldValue: replacedItemDetail.sizeString,
      },
      {
        fieldName: this.translocoService.translateObject(`${featureScopeName}.grid.originalItem.manufacturer`),
        fieldValue: replacedItemDetail.manufacturer,
      },
    ];
  }
}
