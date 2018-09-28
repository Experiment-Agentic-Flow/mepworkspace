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
  estimtateCreateFormValues: Estimate = {
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: null, createdDate: new Date(), modifiedDate: new Date(), deletedDate: new Date()
  };
  popupVisible: boolean;

  constructor(private router: Router,
  ) { }

  ngOnInit() {
  }

  viewEstimates() {
    this.router.navigate(['/estimates/view']);
  }

  onEstimateCreated(e) {
    this.popupVisible = false;
  }
}
