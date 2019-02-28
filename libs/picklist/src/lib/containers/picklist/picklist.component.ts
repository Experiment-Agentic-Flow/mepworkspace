import { EstimatesFacade, PicklistsFacade, SystemSetupPayload, EnvironmentEnum, PickListSetupViewModel } from '@hcworkspace/persist';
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
  newSystemAddVisible = false;
  systemSetupViewModels: SystemSetupViewModel[];
  systemSetupViewModelsForEstimate: SystemSetupViewModel[];

  alive = true;
  systemSetupViewModelsForEstimate$ = this.picklistFacade.allPicklists$;
  tenantPicklistsForEstimate = this.picklistFacade.allPicklistsForTenant$;
  constructor(private route: ActivatedRoute, private router: Router, private estimateFacade: EstimatesFacade,
    private picklistFacade: PicklistsFacade) { }

  ngOnInit() {
    this.systemSetupViewModels = this.route.snapshot.data['systemsetuptenant'];//systems provided by our NUD tenant systems for our ngselect ddl
    this.picklistFacade.allPicklists$.subscribe(x => {
      if (x) {
        this.systemSetupViewModelsForEstimate = x;
      }
    });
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

  onSaveNewSystem(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
    this.btnBeginTakeoff.disabled = false;
    this.onSaveSystem(system);
  }

  onSaveSystem(system: SystemSetupViewModel) {
    const systemFound = this.systemSetupViewModelsForEstimate.findIndex(x => x.id === system.id);
    if (systemFound === -1) {
      this.systemSetupViewModelsForEstimate.push(system);
    }
    this.picklistFacade.createSystem(this.systemSetupViewModelsForEstimate);
    this.decsionNextTakeoffBtn();
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.systemSetupViewModelsForEstimate.find(p => p.name.toLowerCase() === systemName.toLowerCase() && p.id !== id);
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
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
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
