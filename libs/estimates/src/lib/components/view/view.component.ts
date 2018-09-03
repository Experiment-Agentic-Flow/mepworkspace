 
import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '../../+state/estimates.facade';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit {
  estimates$ = this.estimateService.allEstimates$;
  constructor(private estimateService: EstimatesFacade) { 
    this.estimateService.loadAll();
  }
  
  ngOnInit() {
  }

}
