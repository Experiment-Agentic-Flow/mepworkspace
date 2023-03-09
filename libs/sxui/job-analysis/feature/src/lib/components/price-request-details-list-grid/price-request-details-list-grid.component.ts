import { Component, OnInit, ChangeDetectorRef, AfterContentChecked } from '@angular/core';
import { PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import mockData from './../../assets/json/mockdata.json';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';

@Component({
  selector: 'mep-price-request-details-list-grid',
  templateUrl: './price-request-details-list-grid.component.html',
  styleUrls: ['./price-request-details-list-grid.component.scss']
})
export class PriceRequestDetailsListGridComponent implements OnInit, AfterContentChecked {

  priceRequestDetailsDataSource: DataSource;
  priceRequestDetails: PriceRequestDetails[]=mockData.priceRequestDetailMockData;
  breadcrumbList:Breadcrumb[] =  [];
  isCrossReferencePopupVisible$: Observable<boolean>;

  constructor(private router: Router, private jobAnalysisFacade: JobAnalysisFacade, private cdref: ChangeDetectorRef){
    this.priceRequestDetailsDataSource=new DataSource({
      store:new ArrayStore({
        key:'qty',
        data:this.priceRequestDetails,
      }),
      requireTotalCount: true,
    })
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if(!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
  }

  ngOnInit(): void {
    this.isCrossReferencePopupVisible$ = this.jobAnalysisFacade.isCrossReferencePopupVisible$;
  }

  ngAfterContentChecked() {
    this.cdref.detectChanges();
  }

  getTranslation(count:number){
    return count > 1 ? 'items' : 'item'
  }


}
