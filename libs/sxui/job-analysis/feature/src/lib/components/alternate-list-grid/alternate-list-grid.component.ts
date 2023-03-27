import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import DataSource from 'devextreme/data/data_source'; 
import { TranslocoService } from '@ngneat/transloco';
import { PriceRequestDetails, AltItem } from '@hcworkspace/sxui/job-analysis/model';

@Component({
  selector: 'mep-alternate-list-grid',
  templateUrl: './alternate-list-grid.component.html',
  styleUrls: ['./alternate-list-grid.component.scss']
})
export class AlternateListGridComponent implements OnInit {
 
  @Input() crossReferencePopUpData:PriceRequestDetails;
  @Output() showAddItemView=new EventEmitter(); 

  constructor(private translocoService: TranslocoService) {};

  ngOnInit(): void {}

  onAddItemClick(): void {
    this.showAddItemView.emit(true)
  }

  getAlternateItemsCountText() {    
    let translateText:string;
    const altItemsLength:number = this.crossReferencePopUpData?.altItems.length;
    if(altItemsLength) {
      translateText =  this.translocoService.translate(
        `jobAnalysis.jobAnalysisListGrid.items`
      );
      return `${altItemsLength} ${translateText}`
    }else {
      translateText = this.translocoService.translate(
        `jobAnalysis.jobAnalysisListGrid.itemsFound`
      );
      return `${altItemsLength} ${translateText}`
    }
  }
}
