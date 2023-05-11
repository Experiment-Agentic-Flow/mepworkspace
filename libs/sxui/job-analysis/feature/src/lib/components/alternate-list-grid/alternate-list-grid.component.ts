import { Component, Input, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { PriceRequestDetails, AltItem } from '@hcworkspace/sxui/job-analysis/model';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-alternate-list-grid',
  templateUrl: './alternate-list-grid.component.html',
  styleUrls: ['./alternate-list-grid.component.scss']
})
export class AlternateListGridComponent implements OnInit {

  @Input() jobRequestDetailsData: PriceRequestDetails;
  disableDeleteIcon: boolean = true;
  selectedAlternateItems: AltItem[] = [];
  showConfirmationPopUp: boolean = false;

  constructor(private translocoService: TranslocoService, private router: Router) { };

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
    }
    else {
      this.disableDeleteIcon = true
    }
  }

  onDeleteIconClick() {
    this.showConfirmationPopUp = true;
  }

  onConfirmationPopUpClose() {
    this.showConfirmationPopUp = false;
  }

  onConfirmDelete() {
    this.showConfirmationPopUp = false;
    this.jobRequestDetailsData.altItems = this.jobRequestDetailsData?.altItems.filter((item) => !this.selectedAlternateItems.some((duplicateItem) => duplicateItem.id === item.id));
  }
}
