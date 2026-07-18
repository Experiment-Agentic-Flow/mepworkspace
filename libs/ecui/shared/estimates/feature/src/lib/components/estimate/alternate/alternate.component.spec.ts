import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';

import { AlternateComponent } from './alternate.component';
import { ChangeTableComponent } from './change-table.component';
import { Estimate, EstimateInfo } from '@hcworkspace/ecui/shared/estimates/feature';
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsType } from '../../../data/WbsType';
import { WbsHierarchy } from '../../../data/WbsHierarchy';
import { WbsItem } from '../../../data/WbsItem';
import { WbsItemFlags } from '../../../data/WbsItemFlags';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { HttpClientModule } from '@angular/common/http';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

// Export the setup of async beforeEach for secondary spec files to use
export async function alterCompBeforeEachAsync() {
  await TestBed.configureTestingModule({
    imports: [
      FormsModule,
      RouterTestingModule,
      TranslocoTestingModule.forRoot({
        langs: { en: {} },
        translocoConfig: {
          availableLangs: ['en'],
          defaultLang: 'en',
        },
      }),
      UiCommonModule,
      StoreModule.forRoot({}),
      EffectsModule.forRoot([]),
      TwineSharedComponentsModule,
      HttpClientModule,
    ],
    declarations: [AlternateComponent, ChangeTableComponent],
    providers: [
      {
        provide: LaborEquipDatabasesConfig,
        useValue: { laborEquipDatabasesURI: 'http://localhost:49792/laborequipdatabases' },
      },
      WbsLoadSaveServiceStub.provide(),
      provideZoneChangeDetection(),
    ],
  }).compileComponents();
}

describe('AlternateComponent', () => {
  let component: AlternateComponent;
  let fixture: ComponentFixture<AlternateComponent>;
  let estimate: Estimate;

  beforeEach(async () => {
    await alterCompBeforeEachAsync();
  });

  // May export this if secondaries need its logic
  beforeEach(() => {
    fixture = TestBed.createComponent(AlternateComponent);
    component = fixture.componentInstance;
    estimate = setupEstimate();
    fixture.detectChanges();
  });

  describe('selectedWbsHierarchyIdChanged', () => {
    it('should update selectedWbsHierarchyId and emit alternateTypeIdsChanged when called with a new id', () => {
      const wbsHierarchy = estimate.wbsHierarchies.getById('hierId1');
      component.wbsHierarchies = estimate.wbsHierarchies.getAll();
      component.alternateWbsTypeIds = [wbsHierarchy.id];
      fixture.detectChanges();

      const spy = jest.spyOn(component.alternateTypeIdsChanged, 'emit');

      component.selectedWbsHierarchyIdChanged('hierId2');

      expect(component.selectedWbsHierarchyId).toBe('hierId2');
      expect(spy).toHaveBeenCalledWith(['hierId2']);
    });

    it('should not emit alternateTypeIdsChanged when called with the same id as the current selection', () => {
      const wbsHierarchy = estimate.wbsHierarchies.getById('hierId1');
      component.wbsHierarchies = estimate.wbsHierarchies.getAll();
      component.alternateWbsTypeIds = [wbsHierarchy.id];
      fixture.detectChanges();

      const spy = jest.spyOn(component.alternateTypeIdsChanged, 'emit');

      component.selectedWbsHierarchyIdChanged('hierId1');

      expect(component.selectedWbsHierarchyId).toBe('hierId1');
      expect(spy).not.toHaveBeenCalled();
    });

    it('should clear selectedWbsHierarchyId and emit empty array when called with empty string', () => {
      const wbsHierarchy = estimate.wbsHierarchies.getById('hierId1');
      component.wbsHierarchies = estimate.wbsHierarchies.getAll();
      component.alternateWbsTypeIds = [wbsHierarchy.id];
      fixture.detectChanges();

      const spy = jest.spyOn(component.alternateTypeIdsChanged, 'emit');

      component.selectedWbsHierarchyIdChanged('');

      expect(component.selectedWbsHierarchyId).toBe('');
      expect(spy).toHaveBeenCalledWith([]);
    });
  });

  describe('wbsHierarchies input', () => {
    it('should start with no selected hierarchy when component is initialized', () => {
      expect(component.selectedWbsHierarchyId).toBeFalsy();
    });

    it('should populate wbsHierarchiesPlusEmpty with a blank entry plus the given hierarchies when wbsHierarchies is set', () => {
      const wbsHierarchy = estimate.wbsHierarchies.getById('hierId1');
      wbsHierarchy.wbsTypes[0].wbsItems.getById('wbsItemId1').wbsItemFlags = WbsItemFlags.IsUnassignedWbs;

      component.wbsHierarchies = [wbsHierarchy];

      expect(component.wbsHierarchiesPlusEmpty.length).toBe(2);
    });

    it('should set selectedWbsHierarchyId to the first alternateWbsTypeId when alternateWbsTypeIds is set', () => {
      const wbsHierarchy = estimate.wbsHierarchies.getById('hierId1');

      component.wbsHierarchies = [wbsHierarchy];
      component.alternateWbsTypeIds = [wbsHierarchy.id];

      expect(component.selectedWbsHierarchyId).toBe(wbsHierarchy.id);
    });

    it('should rebuild the tree with system wbs hierarchy when a second hierarchy is loaded', () => {
      const wbsHierarchy = estimate.wbsHierarchies.getById('hierId2');

      component.wbsHierarchies = [wbsHierarchy];
      component.alternateWbsTypeIds = [wbsHierarchy.id];

      expect(component.selectedWbsHierarchyId).toBe(wbsHierarchy.id);
      expect(component.wbsHierarchiesPlusEmpty.length).toBe(2);
    });
  });

  describe('anAlternateIsSelected', () => {
    it('should return false when no hierarchy is selected', () => {
      expect(component.anAlternateIsSelected).toBe(false);
    });

    it('should return true when a hierarchy is selected', () => {
      const wbsHierarchy = estimate.wbsHierarchies.getById('hierId1');
      component.wbsHierarchies = [wbsHierarchy];
      component.alternateWbsTypeIds = [wbsHierarchy.id];

      expect(component.anAlternateIsSelected).toBe(true);
    });
  });

  describe('onItemsChecked', () => {
    it('should emit activationChanged with the checked items when onItemsChecked is called', () => {
      const spy = jest.spyOn(component.activationChanged, 'emit');
      const checkedItems = [{ id: 'hierId1', checked: true }];

      component.onItemsChecked(checkedItems);

      expect(spy).toHaveBeenCalledWith(checkedItems);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editTable', () => {
    it("should emit openWbsItems with selectedWbsHierarchyId and caller 'alternate' when editTable is called", () => {
      const wbsHierarchy = estimate.wbsHierarchies.getById('hierId1');
      component.wbsHierarchies = [wbsHierarchy];
      component.alternateWbsTypeIds = [wbsHierarchy.id];
      fixture.detectChanges();

      const spy = jest.spyOn(component.openWbsItems, 'emit');
      component.editTable();

      expect(spy).toHaveBeenCalledWith({ wbsTypeId: wbsHierarchy.id, caller: 'alternate' });
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('closeChangeTableModal', () => {
    it('should update selectedWbsHierarchyId and emit alternateTypeIdsChanged when closeChangeTableModal is called with a valid id', () => {
      const wbsHierarchy = estimate.wbsHierarchies.getById('hierId1');
      component.wbsHierarchies = estimate.wbsHierarchies.getAll();
      fixture.detectChanges();

      const spy = jest.spyOn(component.alternateTypeIdsChanged, 'emit');
      component.changeTable();

      component.closeChangeTableModal(wbsHierarchy.id);

      expect(component.selectedWbsHierarchyId).toBe(wbsHierarchy.id);
      expect(spy).toHaveBeenCalledWith([wbsHierarchy.id]);
    });
  });
});

export function setupEstimate(): Estimate {
  const estimate = new Estimate('1', 'test');
  estimate.estimateInfo = new EstimateInfo(estimate);

  let wbsHierarchy = new WbsHierarchy(estimate, 'hierId1', 'EstWbsHier');
  estimate.wbsHierarchies.add(wbsHierarchy);
  let wbsType = new WbsType(estimate, 'wbsTypeId1', 'EstWbs', 'EstWbs');
  let wbsItem = new WbsItem(estimate, 'wbsItemId1', '3000', 'Concrete', wbsType);
  wbsHierarchy.wbsTypeClient = wbsType.wbsTypeClient = WbsTypeClients.estimate;
  wbsType.clientId = estimate.id;
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);

  wbsHierarchy = new WbsHierarchy(estimate, 'hierId2', 'UniFormatHier');
  estimate.wbsHierarchies.add(wbsHierarchy);
  wbsType = new WbsType(estimate, 'wbsTypeId2', 'SystemUniFormat1', 'SystemUniFormat1');
  wbsItem = new WbsItem(estimate, 'wbsItemId2', '1000', 'General Conditions', wbsType);
  wbsHierarchy.wbsTypeClient = wbsType.wbsTypeClient = WbsTypeClients.system;
  wbsHierarchy.isOnline = wbsType.isOnline = true;
  wbsType.clientId = '';
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);

  wbsType = new WbsType(estimate, 'wbsTypeId3', 'SystemUniFormat2', 'SystemUniFormat2');
  wbsItem = new WbsItem(estimate, 'wbsItemId3', '1000', 'Administration', wbsType, 'wbsItemId2');
  wbsType.parentWbsType = estimate.wbsTypes.getById('wbsTypeId2');
  wbsItem.parentWbsItem = estimate.wbsItems.getById('wbsItemId2');
  wbsType.wbsTypeClient = WbsTypeClients.system;
  wbsType.isOnline = true;
  wbsType.clientId = '';
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);

  // Incomplete one
  wbsType = new WbsType(estimate, 'wbsTypeId4', 'SystemUniFormat3', 'SystemUniFormat3');
  wbsItem = new WbsItem(estimate, 'wbsItemId4', '2000', 'General Requirements', wbsType);
  wbsType.wbsTypeClient = WbsTypeClients.system;
  wbsType.isOnline = true;
  wbsType.clientId = '';
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);

  wbsHierarchy = new WbsHierarchy(estimate, 'hierId3', 'MasterFormatHier');
  estimate.wbsHierarchies.add(wbsHierarchy);
  wbsType = new WbsType(estimate, 'wbsTypeId3', 'SystemMasterFormat1', 'SystemMasterFormat1');
  wbsItem = new WbsItem(estimate, 'wbsItemId3', '010000', 'General Requirements', wbsType);
  wbsHierarchy.wbsTypeClient = wbsType.wbsTypeClient = WbsTypeClients.system;
  wbsHierarchy.isOnline = wbsType.isOnline = false;
  wbsType.clientId = '';
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);

  return estimate;
}
