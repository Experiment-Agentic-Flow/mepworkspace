import { PicklistsFacade, PickListSetupViewModel } from '@hcworkspace/persist';
import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { DxButtonComponent } from 'devextreme-angular';
import { SystemSetupViewModel } from '@hcworkspace/persist';
import { takeWhile, map } from 'rxjs/operators';
import * as _ from 'lodash';
import { Observable } from 'rxjs';
import { PicklistNavigationService } from '../../application-services/picklist-navigation.service';
import { Router } from '@angular/router';
import { ColorSelectorService } from 'libs/share/src/lib/services/colorselector.service';

@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss']
})
export class PicklistComponent implements OnInit, OnDestroy {
  @ViewChild("btnAddSystem", { static: true }) btnAddSystem: DxButtonComponent;
  newSystemAddVisible = false;
  systemSetupViewModels: SystemSetupViewModel[];
  systemSetupViewModelsForEstimateCopy: SystemSetupViewModel[];
  creating$ =  this.picklistFacade.creating$;
  alive = true;
  tenantPicklistsForEstimateCopy: PickListSetupViewModel[];
  nextLocation$: Observable<string[]>;

  constructor(private picklistFacade: PicklistsFacade, 
    navService: PicklistNavigationService, 
    public router: Router, 
    private colorSelectorService: ColorSelectorService) {
    this.nextLocation$ = navService.menuItems$.pipe(
      map(items => items.filter(i => i.text === 'Takeoff').map(i => i.link))
    );
  }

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
  }

  onCancelNewSystem() {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
  }

  onDeleteNewSystemForEstimate(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.onSaveSystem(system);
  }

  
  onSaveNewSystem(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.onSaveSystem(system);
  }

  onRemoveSystemPicklist(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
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
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  nextAvailableColor = () => {
    return this.getNextAvailableColor();
  }

  getUsedColors(){
    const usedColors = new Array<string>();

    this.systemSetupViewModelsForEstimateCopy.forEach(system => {
      usedColors.push(system.color);
    });
    return usedColors;
  }

  getNextAvailableColor(){
    return this.colorSelectorService.getNextAvailableColor(this.getUsedColors());
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.systemSetupViewModelsForEstimateCopy.find(p => p.name.toLowerCase().trim() === systemName.toLowerCase().trim() && p.id !== id);
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  onDeleteSystemForEstimate(id: string) {
    const deleteSystemIndex = this.systemSetupViewModelsForEstimateCopy.findIndex(x => x.id === id);
    this.systemSetupViewModelsForEstimateCopy[deleteSystemIndex].delete = true;
    this.picklistFacade.deleteSystem(this.systemSetupViewModelsForEstimateCopy);
    this.btnAddSystem.disabled = false;
  }
  onUpdating(e: boolean) {
    if (this.newSystemAddVisible) {
      this.systemSetupViewModelsForEstimateCopy.forEach(x => x.update = false);
    }
    this.btnAddSystem.disabled = e;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
