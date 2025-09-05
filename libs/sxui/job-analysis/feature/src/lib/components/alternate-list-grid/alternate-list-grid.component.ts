import { Component, Input, OnInit } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { PriceRequestDetails, AltItem } from '@hcworkspace/sxui/job-analysis/model';
import { Router } from '@angular/router';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-alternate-list-grid',
  templateUrl: './alternate-list-grid.component.html',
  styleUrls: ['./alternate-list-grid.component.scss'],
  standalone: false
})
export class AlternateListGridComponent implements OnInit {
  readonly translationBaseSelector = 'jobAnalysis.jobAnalysisListGrid';
  @Input() jobRequestDetailsData: PriceRequestDetails;
  disableDeleteIcon: boolean = true;
  selectedAlternateItems: AltItem[] = [];

  constructor(
    private translocoService: TranslocoService,
    private router: Router,
    private dialogService: MepDialogService
  ) {}

  ngOnInit(): void { }

  onAddItemClick() {
    localStorage.setItem('jobRequestDetails', JSON.stringify(this.jobRequestDetailsData))
    this.router.navigate(['/jobAnalysis/priceRequestDetails/addAlternateItem'], {
      state: {
        data: this.jobRequestDetailsData
      },
    });
  }

  getAlternateItemsCountText() {
    let translateText: string;
    const altItemsLength: number = this.jobRequestDetailsData?.altItems.length;
    if (altItemsLength) {
      translateText = this.translocoService.translate(
        `jobAnalysis.jobAnalysisListGrid.items`
        );
      return `${altItemsLength} ${translateText}`
    } else {
      translateText = this.translocoService.translate(
        `jobAnalysis.jobAnalysisListGrid.itemsFound`
      );
      return `${altItemsLength} ${translateText}`
    }
  }

  onSelectionChanged(event: any) {
    if (event.selectedRowsData.length) {
      this.disableDeleteIcon = false;
      this.selectedAlternateItems = event.selectedRowsData;
    } else {
      this.disableDeleteIcon = true;
    }
  }

  onDeleteIconClick() {
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`jobAnalysis.jobAnalysisListGrid.deleteAlternatesTitle`),
      message: this.translocoService.translate(`jobAnalysis.jobAnalysisListGrid.deleteAlternateConfirmationText`),
      primaryButtonText: this.translocoService.translate(`jobAnalysis.jobAnalysisListGrid.yesDelete`),
      secondaryButtonText: this.translocoService.translate(`jobAnalysis.jobAnalysisListGrid.cancel`),
    });

    const result = this.dialogService.customDialog(dialogOptions);
    result.afterClosed$.pipe(take(1)).subscribe((dialogResult) => {
      if (dialogResult) {
        this.onConfirmDelete();
      }
    });
  }

  onConfirmDelete() {
    this.jobRequestDetailsData.altItems = this.jobRequestDetailsData?.altItems.filter(
      (item) => !this.selectedAlternateItems.some((duplicateItem) => duplicateItem.id === item.id)
    );
  }
}
