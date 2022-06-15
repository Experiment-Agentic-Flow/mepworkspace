import { Component } from '@angular/core';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-jobs',
  templateUrl: './jobs.component.html',
  styleUrls: ['./jobs.component.scss'],
})
export class JobsComponent {

  selectedEstimate: HcuiEstimateViewModel;
  isCopyJobPopUpVisible = false;

  constructor(private stateService: StateService){}

  onCopyEstimate(estimate: HcuiEstimateViewModel) {
    this.selectedEstimate = estimate;
    this.isCopyJobPopUpVisible = true;
  }

  onCloseCopyJobPopup(e) {
    this.isCopyJobPopUpVisible = false;
    if (e){
      this.stateService.loadAllEstimates();
    }
  }
}
