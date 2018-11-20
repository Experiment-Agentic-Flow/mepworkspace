import { RestEstimateService, UOMLookups, Estimate, EstimatesFacade } from '@hcworkspace/persist';
import { ToastService } from '@hcworkspace/toast';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeWhile, withLatestFrom } from 'rxjs/operators';


@Component({
  selector: 'mep-edit',
  templateUrl: './edit.component.html',
  styleUrls: ['./edit.component.scss']
})
export class EditComponent implements OnInit, OnDestroy {
 
  selectedEstimates$ = this.estimateService.selectedEstimates$
  estimates: Array<Estimate>;
  updating = false;
  estimatesCount = 0;
  newEstimate: Estimate;
  uomLookupValues: UOMLookups[];
  alive = true;
  constructor(private estimateService: EstimatesFacade, private toastService: ToastService,
    private restEstimateService: RestEstimateService) {

    this.estimates = new Array<Estimate>();
    this.uomLookupValues = restEstimateService.getUOMList();
  }

  ngOnInit() {
     
    this.estimateService.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.estimateService.allEstimates$))
      .subscribe(([isLoaded, allEstimates]) => {
        if (isLoaded) {

          allEstimates.forEach(item => {
            this.estimates.push(item);
          });
          this.estimatesCount = this.estimates.length;
          this.toastService.success('Estimates Loaded');
        }
      });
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
  
  ngOnDestroy() {
    this.alive = false;
  }

}
