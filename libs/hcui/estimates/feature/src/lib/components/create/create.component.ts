import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { EstimateViewModel } from '@hcworkspace/hcui/estimates/data-access';

@Component({
  selector: 'mep-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  estimateViewModel: EstimateViewModel;
  user: string;
  isEstimatePopupVisible$: Observable<boolean>;
   
  constructor(private route: ActivatedRoute, private estimateFacade: EstimatesFacade) {}

  ngOnInit() {
    this.user  = this.route.snapshot.data['user'];
  }

  onEstimateCreated() {
    this.estimateFacade.setEstimateCreatePopupVisibleStatus(false);  
  }

  onEstimateSaveCanceled() {
    this.estimateFacade.setEstimateCreatePopupVisibleStatus(false);
  }

  createEstimate() {
    this.estimateViewModel = new EstimateViewModel(this.user);
    this.estimateFacade.setEstimateCreatePopupVisibleStatus(true);
    this.isEstimatePopupVisible$ = this.estimateFacade.estimateCreatePopupVisibleStatus$;
  }
}
