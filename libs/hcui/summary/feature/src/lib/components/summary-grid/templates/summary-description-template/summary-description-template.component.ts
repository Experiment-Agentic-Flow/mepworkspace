import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import {
  EstimateLineItemSummaryService,
  OriginalItemDetails,
  StateService,
} from '@hcworkspace/hcui/summary/data-access';
import { take } from 'rxjs/operators';
import { ItemInfo } from '@hcworkspace/shared/user-interface/mep-item-info';

@Component({
  selector: 'mep-summary-description-template',
  templateUrl: './summary-description-template.component.html',
  styleUrls: ['./summary-description-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryDescriptionCellTemplateComponent {
  activeReplacedId;
  summaryOriginalItemDetails: ItemInfo[] = [];
  ORIGINAL_ITEM_DETAILS_POPUP_WIDTH = 450;

  private currencySymbol: string;

  constructor(
    private estimateLineItemSummaryService: EstimateLineItemSummaryService,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private cd: ChangeDetectorRef
  ) {
    this.stateService.currencySymbol$.pipe(take(1)).subscribe((currencySymbol) => {
      this.currencySymbol = currencySymbol;
    });
  }

  onDescriptionClick(event, replaceId: string) {
    event.preventDefault();
    event.stopPropagation();
    this.activeReplacedId = replaceId;
    this.summaryOriginalItemDetails = [];

    if (!!this.activeReplacedId) {
      this.estimateLineItemSummaryService.getOriginalItemDetails(replaceId).subscribe((originalItemDetails) => {
        this.setSummaryOriginalItemDetails(originalItemDetails);
        this.cd.markForCheck();
      });
    }
  }

  onSummaryOriginalItemDetailsPopupHidden() {
    this.activeReplacedId = undefined;
  }

  onSummaryOriginalItemDetailsClose() {
    this.activeReplacedId = undefined;
  }

  private setSummaryOriginalItemDetails(originalItemDetails: OriginalItemDetails) {
    this.summaryOriginalItemDetails = [
      {
        fieldName: this.translocoService.translateObject('newSummary.grid.originalItem.catalogNumber'),
        fieldValue: originalItemDetails.catalogNumber,
      },
      {
        fieldName: this.translocoService.translateObject('newSummary.grid.originalItem.itemDescription'),
        fieldValue: originalItemDetails.itemDescription,
      },
      {
        fieldName: this.translocoService.translateObject('newSummary.grid.originalItem.size'),
        fieldValue: originalItemDetails.sizeString,
      },
      {
        fieldName: this.translocoService.translateObject('newSummary.grid.originalItem.manufacturer'),
        fieldValue: originalItemDetails.manufacturer,
      },
    ];
  }
}
