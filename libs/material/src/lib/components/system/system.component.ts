import { Configure } from './../../models/configure.model';
import { ToastService } from '@hcworkspace/toast';
import { SystemMaterial } from './../../models/systemmaterial.model';
import { MaterialJoint } from './../../models/materialjoint.model';
import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { Router } from '@angular/router';
import { RestSystemService } from '../../services/rest-system.service';
import { RestConfigureService } from '../../services/rest-configure.service';
import { DxButtonComponent } from 'devextreme-angular';

// import { SystemhostlistComponent } from '../systemhostlist/systemhostlist.component';
@Component({
  selector: 'mep-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss'],
})
export class SystemComponent implements OnInit {
  nextTakeOffBtnDisabled = true;
  @Input() systemsMaterials: SystemMaterial[];

  booya: string;
  configureForSave: Array<Configure>;
  newConfigure: Configure = {
    id: null,
    systemId: -1,
    systemName: '',
    systemColor: '',
    sort: -1,
    materialJointView: null,
    createdDate: null,
    modifiedDate: null,
    estimateId: ''
  }; //todo: this will come from reducer definition
   @ViewChild("btnAddSystem") btnAddSystem: DxButtonComponent;
   @ViewChild("btnGoBack") btnGoBack: DxButtonComponent;
   @ViewChild("btnBeginTakeoff") btnBeginTakeoff: DxButtonComponent;
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  newSystemAddVisible = false;
  selectedEstimateId: string;
  btnGoBackBtnDisabled: boolean;
  constructor(private router: Router, private estimateFacade: EstimatesFacade,
    private configureService: RestConfigureService, private toastService: ToastService) {
    this.configureForSave = new Array<Configure>();
    this.btnGoBackBtnDisabled = false;
  }


  ngOnInit() {
    this.decsionNextTakeoffBtn();
    this.selectedEstimates$.subscribe(estimate => {
      if (estimate) {
        this.selectedEstimateId = estimate.id;
      }
    });
  }

  private decsionNextTakeoffBtn() {
    if (this.configureService.GetConfigure !== undefined) {
      this.btnBeginTakeoff.disabled = this.configureService.GetConfigure.length > 0 ? false : true;
    }
    else {
      this.btnBeginTakeoff.disabled  = true;
    }
  }

  onSaveSystemMaterial(system: SystemMaterial) {
    const configure: Configure = new Configure();
    configure.id = system.id;
    configure.estimateId = "123";
    configure.systemId = system.systemId;
    configure.systemName = system.systemName;
    configure.systemColor = system.systemColor;
    configure.materialJointView = system.materialJointView;

    this.configureService.addConfigure(configure).subscribe( data => {
      if (data) {
        return this.toastService.success("System Configuration Saved");
      }
      return this.toastService.error("Error Saving System Configuration");
    })
  }

  addSystem() {
    //  this.hostList.addSystem();
    this.newSystemAddVisible = true;
    this.btnAddSystem.disabled = true;
    this.btnGoBack.disabled = true;
  }

  onCancelNewSystem() {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
  }

  onSaveNewSystem(systemMaterial: SystemMaterial) {
    this.newSystemAddVisible = false;
    this.systemsMaterials.unshift(systemMaterial);
    this.onSaveSystemMaterial(systemMaterial);
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;

    //this.newConfigure.Id = systemMaterial.Id;
    // this.newConfigure.estimateId = "123"; //this.selectedEstimateId; TODO: remove hard code in favor of this.selectedEstimateId..leaving hardcoded for development at moment not to be forced to estimate selection
    // this.newConfigure.systemId = systemMaterial.systemId;
    // this.newConfigure.systemName = systemMaterial.systemName;
    // this.newConfigure.systemColor = systemMaterial.systemColor;
    // this.newConfigure.materialJointView = systemMaterial.materialJointView;
    this.nextTakeOffBtnDisabled = false;
    // this.addConfigure(systemMaterial, this.newConfigure);

    //todo: call add to SystemMaterial list
    //dispatch action via SystemMaterial facade to saveSystemMaterial
  }

  // addConfigure(systemMaterial: SystemMaterial, configure: Configure) {
  //   this.configureService.addConfigure(configure).subscribe(data => {
  //     if (data) {
  //       systemMaterial.id = data.id;
  //       //present the saved configure record to top of list vs push appends to bottom
  //       this.systemsMaterials.unshift(systemMaterial);
  //       this.configureService.initSaveConfigure(data);
  //       this.btnAddSystem.disabled = false;
  //       return this.toastService.success("System Configuration Saved");
  //     }
  //     return this.toastService.error("Error Saving System Configuration");
  //   });
  // }

  naviagateTakeoff() {
    this.router.navigate(['takeoff']);
  }

  naviagateDrawing() {
    this.router.navigate(['drawings']);
  }

  onDeleteSystemMaterial(id: string) {
    this.configureService.deleteConfigure(id).subscribe( result => {
      if (result) {
        this.toastService.success("System Configuration Deleted");
      }
      else {
        this.toastService.error("Unable to delete System Configuration");
      }
    })
  }

  onUpdating(e: boolean){
    this.btnGoBack.disabled = e;
  }
}
