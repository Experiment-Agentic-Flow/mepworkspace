import { SystemMaterial } from './../../models/systemmaterial.model';
import { MaterialJoint } from './../../models/materialjoint.model';
import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { Router } from '@angular/router';
import { RestSystemService } from '../../services/rest-system.service';
 
// import { SystemhostlistComponent } from '../systemhostlist/systemhostlist.component';
@Component({
  selector: 'mep-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss'],
})
export class SystemComponent implements OnInit {

  @Input() systemsMaterials: SystemMaterial[];

  

  // @ViewChild(SystemhostlistComponent) hostList:SystemhostlistComponent;

  selectedEstimates$ = this.estimateFacade.selectedEstimates$

  newSystemAddVisible = false;

  constructor(private router: Router, private estimateFacade: EstimatesFacade) { 

   }

  ngOnInit() {
  }

 addSystem(){
  //  this.hostList.addSystem();
  this.newSystemAddVisible = true;
 }

 onCancelNewSystem() {
   this.newSystemAddVisible = false;
 }

 onSaveNewSystem(systemMaterial: SystemMaterial) {
   this.newSystemAddVisible = false;
   this.systemsMaterials.unshift(systemMaterial);
   //todo: call add to SystemMaterial list
   //dispatch action via SystemMaterial facade to saveSystemMaterial
 }

 naviagateTakeoff() {
  this.router.navigate(['takeoff']);
}

naviagateDrawing() {
  this.router.navigate(['drawings']);
}
}
