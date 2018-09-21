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
  estimtateCreateFormValues: Estimate = {id: '', name: '',  estimateid: '', estimatorname: '', 
  estimateduedate: new Date(), systemofmeasurement: 'Imperial (feet, inches)', isdeleted: false, projectid: '', createddate:new Date(), modifieddate: new Date(),estimatesoftdeletedate: new Date() };
  popupVisible: boolean;
  
  constructor(private estimateService: EstimatesFacade, private router: Router, 
  private toastService: ToastService) { }

  ngOnInit() {
  }
 
  viewEstimates(){
    this.router.navigate(['/estimates/view']);
  }
}
