import { PicklistsFacade, PickListSetupViewModel } from '@hcworkspace/persist';
import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { DxButtonComponent } from 'devextreme-angular';
import { SystemSetupViewModel } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';
import * as _ from 'lodash';

@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss']
})
export class PicklistComponent implements OnInit, OnDestroy {
  @ViewChild("btnAddSystem") btnAddSystem: DxButtonComponent;
  // @ViewChild("btnGoBack") btnGoBack: DxButtonComponent;
  // @ViewChild("btnBeginTakeoff") btnBeginTakeoff: DxButtonComponent;
  newSystemAddVisible = false;
  systemSetupViewModels: SystemSetupViewModel[];
  systemSetupViewModelsForEstimateCopy: SystemSetupViewModel[];
  busy: boolean;
  creating$ =  this.picklistFacade.creating$;
  alive = true;
  tenantPicklistsForEstimateCopy: PickListSetupViewModel[];
  constructor(private picklistFacade: PicklistsFacade) { }

  ngOnInit() {
    //devnote: allPicklists$ are the picklists for the context = Estimate
    //datatype is SystemSetupViewModel[]
    this.picklistFacade.allPicklists$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      if (data) {
        //devnote: need lodash clone deep because there is a collection w/in a collection
        this.systemSetupViewModelsForEstimateCopy = _.cloneDeep(data);
      }
    });

    //devnote: allPicklistsForTenant$ are all picklists from the NUD: context = Tenant_Publish
    //datatype is PickListSetupViewModel[]
    this.picklistFacade.allPicklistsForTenant$.pipe(takeWhile(() => this.alive)).subscribe(y => {
      this.tenantPicklistsForEstimateCopy = [...y];
    });


  }

  addSystem() {
    this.newSystemAddVisible = true;
    this.btnAddSystem.disabled = true;
    // this.btnGoBack.disabled = true;
  }

  onCancelNewSystem() {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    // this.btnGoBack.disabled = false;
  }

  onDeleteNewSystemForEstimate(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    // this.btnGoBack.disabled = false;
    // this.btnBeginTakeoff.disabled = false;
    this.onSaveSystem(system);
  }

  onSaveNewSystem(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    // this.btnGoBack.disabled = false;
    // this.btnBeginTakeoff.disabled = false;
    this.onSaveSystem(system);
  }

  onRemoveSystemPicklist(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    // this.btnGoBack.disabled = false;
    // this.btnBeginTakeoff.disabled = false;
    this.onSaveSystem(system);
  }

  onSaveSystem(system: SystemSetupViewModel) {
    const systemFoundIndex = this.systemSetupViewModelsForEstimateCopy.findIndex(x => x.id === system.id);
    if (systemFoundIndex === -1) {
      this.systemSetupViewModelsForEstimateCopy.push(system);
    }
    this.picklistFacade.createSystem(this.systemSetupViewModelsForEstimateCopy);
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    // this.btnGoBack.disabled = false;
    // this.btnBeginTakeoff.disabled = false;
    // this.decsionNextTakeoffBtn();
    // }
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.systemSetupViewModelsForEstimateCopy.find(p => p.name.toLowerCase().trim() === systemName.toLowerCase().trim() && p.id !== id);
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  onDeleteSystemForEstimate(id: string) {
    // this.btnGoBack.disabled = false;
    const deleteSystemIndex = this.systemSetupViewModelsForEstimateCopy.findIndex(x => x.id === id);
    this.systemSetupViewModelsForEstimateCopy[deleteSystemIndex].delete = true;
    this.picklistFacade.deleteSystem(this.systemSetupViewModelsForEstimateCopy);
    this.btnAddSystem.disabled = false;
    // this.btnGoBack.disabled = false;
    // this.decsionNextTakeoffBtn();
  }
  onUpdating(e: boolean) {
    if (this.newSystemAddVisible) {
      this.systemSetupViewModelsForEstimateCopy.forEach(x => x.update = false);
    }
    // this.btnGoBack.disabled = e;
    // this.btnBeginTakeoff.disabled = e;
    this.btnAddSystem.disabled = e;
  }

  // private decsionNextTakeoffBtn() {
  //   if (this.systemSetupViewModelsForEstimateCopy) {
  //     if (this.systemSetupViewModelsForEstimateCopy.length === 0) {
  //       this.btnBeginTakeoff.disabled = true;
  //     }
  //     else {
  //       this.btnBeginTakeoff.disabled = false;
  //     }
  //   } else {
  //     this.btnBeginTakeoff.disabled = true;
  //   }
  // }

  ngOnDestroy() {
    this.alive = false;
  }
}
