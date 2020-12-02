import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeWhile, map, distinctUntilChanged, mapTo, take } from 'rxjs/operators';
import * as _ from 'lodash';
import { Observable, merge } from 'rxjs';
import { PicklistNavigationService } from '../../services/picklist-navigation.service';
import { Router } from '@angular/router';
import { EstimateViewModel } from '@hcworkspace/hcui/estimates/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { SystemSetupViewModel, PickListSetupViewModel, PicklistsFacade } from '@hcworkspace/hcui/picklist/data-access';
import { ColorSelectorService } from '@hcworkspace/share';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss']
})
export class PicklistComponent implements OnInit, OnDestroy {
  newSystemAddVisible = false;
  systemSetupViewModels: SystemSetupViewModel[];
  systemSetupViewModelsForEstimateCopy: SystemSetupViewModel[];
  creating$ = this.picklistFacade.creating$;
  alive = true;
  tenantPicklistsForEstimateCopy: PickListSetupViewModel[];
  nextLocation$: Observable<string[]>;
  canAddNewSystem$: Observable<boolean>;
  hasUnassignedScheduleItems: boolean;
  isRegionUSCA: boolean;

  selectedScheduleItems: PickListSetupViewModel[];
  selectedEstimate: EstimateViewModel;

  constructor(
    private picklistFacade: PicklistsFacade,
    navService: PicklistNavigationService,
    public router: Router,
    private colorSelectorService: ColorSelectorService,
    private scheduleItemsFacade: ScheduleItemsFacade,
    private estimateFacade: EstimatesFacade,
    private appSettingsFacade: ApplicationSettingsFacade
  ) {
    this.nextLocation$ = navService.menuItems$.pipe(
      map(items => items.filter(i => i.link === '/takeoff' || i.link === '/ticksheet').map(i => i.link))
    );

    const hasFinishedDeleting$ = this.picklistFacade.allPicklists$.pipe(
      distinctUntilChanged((previous, latest) => latest.length === previous.length),
      mapTo(true)
    );

    const hasFinishedCreating$ = this.creating$.pipe(
      distinctUntilChanged(),
      map(creating => !creating)
    );
    const hasUserCancelled$ = this.picklistFacade.isModifyingSystem$.pipe(map(modifying => !modifying));

    scheduleItemsFacade.SelectedScheduleItems$.subscribe(x => (this.selectedScheduleItems = x));

    this.canAddNewSystem$ = merge(hasFinishedDeleting$, hasFinishedCreating$, hasUserCancelled$);

    this.appSettingsFacade.companySettings$.pipe(take(1)).subscribe(companySettings => {
      this.isRegionUSCA = companySettings.region === 'US' || companySettings.region === 'CA';
    });
  }

  ngOnInit() {
    //devnote: allPicklists$ are the picklists for the context = Estimate
    this.picklistFacade.allPicklists$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      if (data) {
        //devnote: need lodash clone deep because there is a collection w/in a collection
        this.systemSetupViewModelsForEstimateCopy = _.cloneDeep(data);
      }
    });

    //devnote: allPicklistsForTenant$ are all picklists from the NUD: context = Tenant_Publish
    this.picklistFacade.allPicklistsForTenant$.pipe(takeWhile(() => this.alive)).subscribe(y => {
      this.tenantPicklistsForEstimateCopy = [...y];
    });

    this.scheduleItemsFacade.unassignedScheduleItems$.pipe(takeWhile(() => this.alive)).subscribe(list => {
      this.hasUnassignedScheduleItems = list.length > 0 ? true : false;
    });

    this.estimateFacade.selectedEstimates$.pipe(takeWhile(() => this.alive)).subscribe(estimate => {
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
    const systemFoundIndex = this.systemSetupViewModelsForEstimateCopy.findIndex(x => x.id === system.id);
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

    this.systemSetupViewModelsForEstimateCopy.forEach(system => {
      usedColors.push(system.color);
    });
    return usedColors;
  }

  getNextAvailableColor() {
    return this.colorSelectorService.getNextAvailableColor(this.getUsedColors());
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.systemSetupViewModelsForEstimateCopy.find(
      p => p.name.toLowerCase().trim() === systemName.toLowerCase().trim() && p.id !== id
    );
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  onDeleteSystemForEstimate(id: string) {
    this.picklistFacade.setIsModifyingSystem(true);
    const deleteSystemIndex = this.systemSetupViewModelsForEstimateCopy.findIndex(x => x.id === id);
    this.systemSetupViewModelsForEstimateCopy[deleteSystemIndex].delete = true;
    this.picklistFacade.deleteSystem(this.systemSetupViewModelsForEstimateCopy);
  }

  onUpdating(isUpdate: boolean) {
    // onUpdate is getting called with false when cancelled..
    if (this.newSystemAddVisible) {
      this.systemSetupViewModelsForEstimateCopy.forEach(x => (x.update = false));
    }
    this.picklistFacade.setIsModifyingSystem(isUpdate);
  }

  onMoveScheduleItems(indexOfSystem: number) {
    this.systemSetupViewModelsForEstimateCopy[indexOfSystem].pickLists.push(...this.selectedScheduleItems);

    this.picklistFacade.createSystem(this.systemSetupViewModelsForEstimateCopy);
  }

  ngOnDestroy() {
    this.picklistFacade.setIsModifyingSystem(false);
    this.alive = false;
  }
}
export function clickButton(fixture: ComponentFixture<any>, selector: string) {
  const button: HTMLButtonElement = fixture.debugElement.query(By.css(selector)).nativeElement;
  button.click();
  fixture.detectChanges(); 
}
