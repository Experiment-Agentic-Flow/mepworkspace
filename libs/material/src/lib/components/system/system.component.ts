import { MaterialJoint } from './../../models/materialjoint.model';
import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { Router } from '@angular/router';
import { RestSystemService } from '../../services/rest-system.service';
import { SystemMaterial } from '../../models/systemmaterial.model';
@Component({
  selector: 'mep-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss']
})
export class SystemComponent implements OnInit {
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  newSystemAddVisible: boolean;
  constructor(private router: Router, private estimateFacade: EstimatesFacade,
   ) {
     
  }

  ngOnInit() {
  }

 addSystem(){
  this.newSystemAddVisible=true;
 }

 naviagateTakeoff() {
  this.router.navigate(['takeoff']);
}

naviagateDrawing() {
  this.router.navigate(['drawings']);
}
}
