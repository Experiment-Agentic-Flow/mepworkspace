import { RestEstimateService, UOMLookups } from './../../services/rest-estimate.service';
import { ToastService } from '@hcworkspace/toast';
import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromStoreReducer from '../../+state/estimates.reducer';
import { Estimate } from '../../+state/estimates.reducer';
import { EstimatesFacade } from '../../+state/estimates.facade';
 
@Component({
  selector: 'mep-edit',
  templateUrl: './edit.component.html',
  styleUrls: ['./edit.component.scss']
})
export class EditComponent implements OnInit {
  estimates$ = this.estimateService.allEstimates$;
  estimatesLoaded$ = this.estimateService.loaded$;
  selectedEstimates$ = this.estimateService.selectedEstimates$
  estimates: Array<Estimate>;
  updating = false;
  estimatesCount = 0;
  newEstimate: Estimate;
  uomLookupValues: UOMLookups[];
  //uoms: string[] = ['Imperial (feet, inches)', 'Metric (centimeters, meters)'];
  constructor(private estimateService: EstimatesFacade, private toastService: ToastService,
  private restEstimateService: RestEstimateService) {

    this.estimates = new Array<Estimate>();
    this.uomLookupValues = restEstimateService.getUOMList();
    // const u: Estimate = { id: '',  name: '', estimateid: '', estimatorName: '', 
    // dueDate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false };
    // this.newEstimate = u;
  }

  ngOnInit() {
    this.estimatesLoaded$.subscribe(isLoaded => {
      if (isLoaded) {
        this.estimates$.subscribe(element => {
          if (element) {

            element.forEach(item => {
              this.estimates.push(item);
            });
          }
        });

        this.estimatesCount = this.estimates.length;
      }
    });
  }

  onEditorPreparing(e) {
    // if (e.parentType === "dataRow" && (e.dataField === "email"
    //   || e.dataField === "firstName" || e.dataField === "lastName" ||
    //   e.dataField === "isAdmin")) {
    //   e.editorOptions.disabled = e.row.data.email === this.isAdminEndUser;
    // }
  }
  onRowUpdating(e) {
    if (!this.updating) {
      this.updating = true;
    }
  }

  onRowInserting(e) {
    if (!this.updating) {
      this.updating = true;
    }
  }

  onInitNewRow(e) {

  }

  onRowRemoving(e) {
    if (!this.updating) {
      this.updating = true;
    }
  }

  checkForBatchUpdate(e) {


    if (this.updating && !e.component.hasEditData()) {  // updates finished successfully
      this.updating = false;

      let i = 0;

      // new records
      for (i = this.estimatesCount; i < this.estimates.length; i++) {

        this.newEstimate.id = this.estimates[i].id;
        this.newEstimate.estimateid = this.newEstimate[i].estimateid;
        this.newEstimate.dueDate = this.newEstimate[i].dueDate;
        this.newEstimate.isDeleted = this.newEstimate[i].isDeleted;

        this.estimates.push(this.newEstimate);
      }

      // edited records / clean slate so we take care of deleted as well

      this.estimateService.saveEstimates(this.estimates);
      this.toastService.success('Estimates Saved');
    }
  }

}
