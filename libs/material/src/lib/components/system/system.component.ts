import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { Router } from '@angular/router';
import { RestSystemService } from '../../services/rest-system.service';
@Component({
  selector: 'mep-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss']
})
export class SystemComponent implements OnInit {
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  constructor(private router: Router, private estimateFacade: EstimatesFacade,
    private restSystemService: RestSystemService) { }

  ngOnInit() {
  }

}
