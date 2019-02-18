import { EstimatesFacade, PicklistsFacade, SystemSetupPayload, EnvironmentEnum } from '@hcworkspace/persist';
import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { DxButtonComponent } from 'devextreme-angular';
import { Router } from '@angular/router';
import { SystemSetupViewModel } from '@hcworkspace/persist';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss']
})
export class PicklistComponent implements OnInit, OnDestroy {
  @ViewChild("btnAddSystem") btnAddSystem: DxButtonComponent;
  @ViewChild("btnGoBack") btnGoBack: DxButtonComponent;
  @ViewChild("btnBeginTakeoff") btnBeginTakeoff: DxButtonComponent;
  selectedEstimateId: string;
  newSystemAddVisible = false;
  systemSetupViewModels: SystemSetupViewModel[];
  systemSetupViewModelsForEstimate: SystemSetupViewModel[];
  alive = true;
  constructor(private route: ActivatedRoute, private router: Router, private estimateFacade: EstimatesFacade,
    private picklistFacade: PicklistsFacade) { }

  ngOnInit() {
    this.systemSetupViewModels = this.route.snapshot.data['systemsetuptenant'];
    this.picklistFacade.loadAll();
    //this.systemSetupViewModelsForEstimate = this.route.snapshot.data['systemsetupestimate']; 
    this.estimateFacade.selectedEstimates$.pipe(takeWhile(() => this.alive)).subscribe(estimate => {
      if (estimate) {
        this.selectedEstimateId = estimate.id;
      }
    });

    this.initSytsemsForEstimate();
  }

  initSytsemsForEstimate() {
    this.picklistFacade.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.picklistFacade.allPicklists$))
      .subscribe(([loaded, allSystemsForEstimate]) => {
        if (loaded) {
          //  return allSystemsForEstimate;
          this.systemSetupViewModelsForEstimate = allSystemsForEstimate;

          if (allSystemsForEstimate.length === 0) {
            this.btnBeginTakeoff.disabled = true;
          }
          else {
            this.btnBeginTakeoff.disabled = false;
          }
        }
      });
  }

  addSystem() {
    // this.configuredMaterialsForEstimate.forEach(x=>x.update = false);
    this.newSystemAddVisible = true;
    this.btnAddSystem.disabled = true;
    this.btnGoBack.disabled = true;
  }

  onCancelNewSystem() {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
  }

  onSaveNewSystem(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
    this.btnBeginTakeoff.disabled = false;
    this.onSaveSystem(system);
  }

  onSaveSystem(system: SystemSetupViewModel) {
    const systemRec: SystemSetupViewModel = {
      id: system.id,
      context: system.context,
      publish: system.publish, //false;
      estimateId: this.selectedEstimateId,
      name: system.name,
      color: system.color,
      uom: system.uom,
      createdDate: system.createdDate,
      modifiedDate: system.modifiedDate,
      delete: system.delete, //false;
      pickLists: system.pickLists,
      update: system.update //false;
    };
    let updateIndex = -1;
    if (systemRec.id) {
      updateIndex = this.systemSetupViewModelsForEstimate.findIndex(x => x.id === systemRec.id && x.context === EnvironmentEnum.estimate);
    }
    updateIndex === -1 ? this.systemSetupViewModelsForEstimate.push(systemRec) : this.systemSetupViewModelsForEstimate[updateIndex] = systemRec;
    this.picklistFacade.createSystem(this.systemSetupViewModelsForEstimate);
    this.decsionNextTakeoffBtn();
  }

  naviagateDrawing() {
    this.router.navigate(['drawings']);
  }

  naviagateTakeoff() {
    this.router.navigate(['takeoff']);
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.systemSetupViewModelsForEstimate.find(p => p.name === systemName && p.id !== id);
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  onDeleteSystemForEstimate(id: string) {
    this.btnGoBack.disabled = false;
    const deleteSystemIndex = this.systemSetupViewModelsForEstimate.findIndex(x => x.id === id);
    this.systemSetupViewModelsForEstimate[deleteSystemIndex].delete = true;
    this.picklistFacade.deleteSystem(this.systemSetupViewModelsForEstimate);
    //TODO: consider toast message for 
    //this.toastService.success("System Configuration Deleted");
    //this.toastService.error("Unable to delete System Configuration");
    this.decsionNextTakeoffBtn();
  }
  onUpdating(e: boolean) {
    if (this.newSystemAddVisible) {
      this.systemSetupViewModelsForEstimate.forEach(x => x.update = false);
    }
    this.btnGoBack.disabled = e;
    this.btnBeginTakeoff.disabled = e;
    this.btnAddSystem.disabled = e;
  }

  private decsionNextTakeoffBtn() {
    this.picklistFacade.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.picklistFacade.allPicklists$))
      .subscribe(([loaded, allSystemsForEstimate]) => {
        if (loaded) {
          //  return allSystemsForEstimate;
          this.systemSetupViewModelsForEstimate = allSystemsForEstimate;

          if (allSystemsForEstimate.length === 0) {
            this.btnBeginTakeoff.disabled = true;
          }
          else {
            this.btnBeginTakeoff.disabled = false;
          }
        }
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
