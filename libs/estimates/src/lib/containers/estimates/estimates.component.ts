 
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesFacade } from '../../+state/estimates.facade';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent implements OnInit {
 // estimates$ = this.estimateService.allEstimates$;
  constructor(private estimateService: EstimatesFacade) { 
    //this.estimateService.loadAll();
  }


  ngOnInit() {

  }
}
