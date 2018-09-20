import { ToastService } from '@hcworkspace/toast';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Estimate } from '../../+state/estimates.reducer';
import { Observable } from 'rxjs';

 
  @Component({
  selector: 'mep-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  estimtateCreateFormValues: Estimate = {id: '', name: '',  estimateid: '', estimatatorname: '', 
  estimatatebegindate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: '', createdDate:new Date(), modifiedDate: new Date() };
  popupVisible: boolean;
  
  constructor(private estimateService: EstimatesFacade, private router: Router, 
  private toastService: ToastService) { }

  ngOnInit() {
  }
  valueChanged(event) {
    console.log('Radio Box Changed', event);
    }

  // onFormSubmit($event) {
  //   this.popupVisible = false;
  //   this.estimateService.createEstimate(this.estimtateCreateFormValues);
  //   this.toastService.success('Estimate created');
  //   this.router.navigate(['estimates/view']);
     
  //   return false;
  // }

  viewEstimates(){
    this.router.navigate(['/estimates/view']);
  }
}
