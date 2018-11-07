import { ConfigureFacade } from '@hcworkspace/persist';
import { Configure } from '@hcworkspace/persist';
import { ToastService } from '@hcworkspace/toast';
import { Component, OnInit, Input, ViewChild, OnDestroy} from '@angular/core';
import { Router } from '@angular/router';
import { DxButtonComponent } from 'devextreme-angular';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { takeWhile } from 'rxjs/operators';

 
 
@Component({
  selector: 'mep-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss'],
})
export class SystemComponent implements OnInit, OnDestroy {
  @Input() configuredSystems: Configure[];
  @ViewChild("btnAddSystem") btnAddSystem: DxButtonComponent;
  @ViewChild("btnGoBack") btnGoBack: DxButtonComponent;
  @ViewChild("btnBeginTakeoff") btnBeginTakeoff: DxButtonComponent;


  nextTakeOffBtnDisabled = true;
  newSystemAddVisible = false;
  private alive = true;
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  selectedEstimateId: string;
  btnGoBackBtnDisabled: false;

  constructor(private router: Router, private toastService: ToastService,
              private estimateFacade: EstimatesFacade, private configureFacade: ConfigureFacade) {
  }

  ngOnInit() {
    this.decsionNextTakeoffBtn();
    this.selectedEstimates$.pipe(takeWhile(() => this.alive)).subscribe(estimate => {
      if (estimate) {
        this.selectedEstimateId = estimate.id;
      }
    });
  }

  private decsionNextTakeoffBtn() {
    this.btnBeginTakeoff.disabled =  (this.configuredSystems === undefined || this.configuredSystems.length === 0);
  }

  onSaveSystemMaterial(system: Configure) {
    const configure : Configure = {
      id: system.id,
      estimateid: this.selectedEstimateId,
      systemName: system.systemName,
      systemColor: system.systemColor,
      materialJointList: system.materialJointList,
      createdDate: null,
      modifiedDate: null,
      update: false
    }

    //dispatch action to add configure
    this.configureFacade.createConfigure(configure);
    this.decsionNextTakeoffBtn();
    // this.configureService.addConfigure(configure).subscribe( data => {
    //   if (data) {
    //     system.id = data.id;
    //     this.decsionNextTakeoffBtn();
    //     return this.toastService.success("System Configuration Saved");
    //   }
    //   return this.toastService.error("Error Saving System Configuration");
    // });
  }

  addSystem() {
    this.newSystemAddVisible = true;
    this.btnAddSystem.disabled = true;
    this.btnGoBack.disabled = true;
  }

  onCancelNewSystem() {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
  }

  onSaveNewSystem(configuredSystem: Configure) {
    this.newSystemAddVisible = false;
    this.configuredSystems.unshift(configuredSystem);
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
    this.nextTakeOffBtnDisabled = false;
    this.onSaveSystemMaterial(configuredSystem);
  }

  naviagateTakeoff() {
    this.router.navigate(['takeoff']);
  }

  naviagateDrawing() {
    this.router.navigate(['drawings']);
  }

  onDeleteSystemMaterial(idandIndex: any) {
    const systemToDelete = JSON.stringify(idandIndex);
    const jsonObj = JSON.parse(systemToDelete);
  
    this.btnGoBack.disabled = false;
    this.configureFacade.deleteConfigure(jsonObj.index , jsonObj.id);
    // this.configureService.deleteConfigure(id).subscribe( result => {
    //   if (result) {
    //     this.decsionNextTakeoffBtn();
    //     this.toastService.success("System Configuration Deleted");
    //   }
    //   else {
    //     this.toastService.error("Unable to delete System Configuration");
    //   }
    // });
  }

  onUpdating(e: boolean){
    this.btnGoBack.disabled = e;
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string) : boolean {
    const selectedSystem = this.configuredSystems.find(p => p.systemName === systemName && p.id !== id );
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
