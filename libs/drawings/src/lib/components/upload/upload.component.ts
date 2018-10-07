import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/estimates';

@Component({
  selector: 'mep-upload',
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.scss']
})
export class UploadComponent implements OnInit {
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  constructor(private estimateFacade: EstimatesFacade) { 
    this.selectedEstimates$.subscribe(estimateSelected => {}); 
  }

  ngOnInit() {
  }

}
