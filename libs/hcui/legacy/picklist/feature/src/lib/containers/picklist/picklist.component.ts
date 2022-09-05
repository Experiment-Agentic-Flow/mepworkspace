import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeWhile, map, distinctUntilChanged, mapTo, take } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';
import { Observable, merge } from 'rxjs';
import { Router } from '@angular/router';
import { EstimateViewModel } from '@hcworkspace/shared/estimating/estimates/model';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import {
  SystemSetupViewModel,
  PickListSetupViewModel,
  PicklistsFacade,
} from '@hcworkspace/hcui/legacy/picklist/data-access';
import { ColorSelectorComponent } from '@hcworkspace/hcui/shared/ui';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss'],
})
export class PicklistComponent implements OnInit, OnDestroy {
  newSystemAddVisible = false;
  systemSetupViewModels: SystemSetupViewModel[];
  systemSetupViewModelsForEstimateCopy: SystemSetupViewModel[];
  creating$ = this.picklistFacade.creating$;
  alive = true;
  tenantPicklistsForEstimateCopy: PickListSetupViewModel[];
  canAddNewSystem$: Observable<boolean>;
  isRegionUSCA: boolean;
  selectedEstimate: EstimateViewModel;

  constructor(
    private picklistFacade: PicklistsFacade,
    public router: Router,
    private estimateFacade: HcuiEstimatesFacade,
    private appSettingsFacade: ApplicationSettingsFacade
  ) {
    const hasFinishedDeleting$ = this.picklistFacade.allPicklists$.pipe(
      distinctUntilChanged((previous, latest) => latest.length === previous.length),
      mapTo(true)
    );

    const hasFinishedCreating$ = this.creating$.pipe(
      distinctUntilChanged(),
      map((creating) => !creating)
    );
    const hasUserCancelled$ = this.picklistFacade.isModifyingSystem$.pipe(map((modifying) => !modifying));

    this.canAddNewSystem$ = merge(hasFinishedDeleting$, hasFinishedCreating$, hasUserCancelled$);

    this.appSettingsFacade.applicationSettings$.pipe(take(1)).subscribe((companySettings) => {
      this.isRegionUSCA = companySettings.region === 'US' || companySettings.region === 'CA';
    });
  }

  ngOnInit() {
    //devnote: allPicklists$ are the picklists for the context = Estimate
    this.picklistFacade.allPicklists$.pipe(takeWhile(() => this.alive)).subscribe((data) => {
      if (data) {
        //devnote: need lodash clone deep because there is a collection w/in a collection
        this.systemSetupViewModelsForEstimateCopy = cloneDeep(data);
      }
    });

    //devnote: allPicklistsForTenant$ are all picklists from the NUD: context = Tenant_Publish
    this.picklistFacade.allPicklistsForTenant$.pipe(takeWhile(() => this.alive)).subscribe((y) => {
      this.tenantPicklistsForEstimateCopy = [...y];
    });

    this.estimateFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((estimate) => {
      this.selectedEstimate = estimate;
    });
  }

  addSystem() {
    this.newSystemAddVisible = true;
    this.picklistFacade.setIsModifyingSystem(true);
  }

  onCancelNewSystem() {
    this.newSystemAddVisible = false;
    this.picklistFacade.setIsModifyingSystem(false);
  }

  onDeleteNewSystemForEstimate(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.picklistFacade.setIsModifyingSystem(true);
    this.onSaveSystem(system);
  }

  onSaveNewSystem(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.onSaveSystem(system);
  }

  onRemoveSystemPicklist(system: SystemSetupViewModel) {
    this.newSystemAddVisible = false;
    this.onSaveSystem(system);
  }

  onSaveSystem(system: SystemSetupViewModel) {
    const systemFoundIndex = this.systemSetupViewModelsForEstimateCopy.findIndex((x) => x.id === system.id);
    if (systemFoundIndex === -1) {
      this.systemSetupViewModelsForEstimateCopy.push(system);
    }
    this.picklistFacade.createSystem(this.systemSetupViewModelsForEstimateCopy);
    this.newSystemAddVisible = false;
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  };

  nextAvailableColor = () => {
    return this.getNextAvailableColor();
  };

  getUsedColors() {
    const usedColors = new Array<string>();

    this.systemSetupViewModelsForEstimateCopy.forEach((system) => {
      usedColors.push(system.color);
    });
    return usedColors;
  }

  getNextAvailableColor() {
    return new ColorSelectorComponent().getNextAvailableColor(this.getUsedColors());
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.systemSetupViewModelsForEstimateCopy.find(
      (p) => p.name.toLowerCase().trim() === systemName.toLowerCase().trim() && p.id !== id
    );
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  onDeleteSystemForEstimate(id: string) {
    this.picklistFacade.setIsModifyingSystem(true);
    const deleteSystemIndex = this.systemSetupViewModelsForEstimateCopy.findIndex((x) => x.id === id);
    this.systemSetupViewModelsForEstimateCopy[deleteSystemIndex].delete = true;
    this.picklistFacade.deleteSystem(this.systemSetupViewModelsForEstimateCopy);
  }

  onUpdating(isUpdate: boolean) {
    // onUpdate is getting called with false when cancelled..
    if (this.newSystemAddVisible) {
      this.systemSetupViewModelsForEstimateCopy.forEach((x) => (x.update = false));
    }
    this.picklistFacade.setIsModifyingSystem(isUpdate);
  }

  ngOnDestroy() {
    this.picklistFacade.setIsModifyingSystem(false);
    this.alive = false;
  }
}
