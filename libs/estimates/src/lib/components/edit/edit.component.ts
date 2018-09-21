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
  constructor(private estimateService: EstimatesFacade) {

    this.estimates = new Array<Estimate>();
   }

  ngOnInit() {

    this.estimates$.subscribe(element => {
      if (element) {

          element.forEach(item => {
          this.estimates.push(item);
        });
         //this.estimates = element;  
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

onInitNewRow(e) {

}

onRowRemoving(e) {
  if (!this.updating) {
    this.updating = true;
  }
}

checkForBatchUpdate(e) {

   
     
}

}
