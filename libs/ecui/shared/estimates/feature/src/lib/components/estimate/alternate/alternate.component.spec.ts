// This is the primary spec file for alternate.component. to demonstrate breaking apart long spec files (like estimate.component's).
// It doesn't mean this component is long.
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';

import { AlternateComponent } from './alternate.component';
import { ChangeTableComponent } from './change-table.component';
import { Estimate, EstInfo } from '@hcworkspace/ecui/shared/estimates/feature';
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsType } from "../../../data/WbsType";
import { WbsHierarchy } from "../../../data/WbsHierarchy";
import { WbsItem } from "../../../data/WbsItem";
import { WbsItemFlags } from "../../../data/WbsItemFlags"
import { ChangeType } from '@hcworkspace/ecui/utils-common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { HttpClientModule } from '@angular/common/http';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { WbsItemNotifier } from "@hcworkspace/ecui/shared/work-breakdown-structures/feature";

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
        }
      }),
      UiCommonModule,
      StoreModule.forRoot({}),
      EffectsModule.forRoot([]),
      TwineSharedComponentsModule,
      HttpClientModule
    ],
    declarations: [AlternateComponent, ChangeTableComponent],
    providers: [
      { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      { provide: LaborEquipDatabasesConfig, useValue: { laborEquipDatabasesURI: "http://localhost:49792/laborequipdatabases" } },
    ]
  }).compileComponents();
}

describe(AlternateComponent.name + ' part 1', () => {
  let component: AlternateComponent;
  let fixture: ComponentFixture<AlternateComponent>;
  let estimate: Estimate;

  beforeEach(async() => {
    await alterCompBeforeEachAsync();
  });

  // May export this if secondaries need its logic
  beforeEach(() => {
    fixture = TestBed.createComponent(AlternateComponent);
    component = fixture.componentInstance;
    estimate = setupEstimate();
    fixture.detectChanges();
  });

  it("should load WBSes and alternate", () => {
    expect(component.selectedWbsHierarchyId).toBeFalsy();

    let wbsHierarchy = estimate.wbsHierarchies.getById("hierId1");
    wbsHierarchy.wbsTypes[0].wbsItems.getById('wbsItemId1').wbsItemFlags = WbsItemFlags.IsUnassignedWbs;

    component.wbsHierarchies = [wbsHierarchy];
    component.alternateWbsTypeIds = [wbsHierarchy.id];
    expect(component.wbsHierarchiesPlusEmpty.length).toBe(2);
    expect(component.selectedWbsHierarchyId).toBe(wbsHierarchy.id);

    component.onItemsChecked([{id: 'hierId1', checked: true}]);

    const spy = spyOn(component.openWbsItems, 'emit');
    component.editTable();
    expect(spy).toHaveBeenCalled();

    component.changeTable();
    component.closeChangeTableModal('hierId1');

    wbsHierarchy = estimate.wbsHierarchies.getById("hierId2");
    component.wbsHierarchies = [wbsHierarchy];
    component.alternateWbsTypeIds = [wbsHierarchy.id];
  });

  it("should select alternate", () => {
    const wbsHierarchy = estimate.wbsHierarchies.getById("hierId1");

    component.wbsHierarchies = estimate.wbsHierarchies.getAll();
    component.alternateWbsTypeIds = [wbsHierarchy.id];
    fixture.detectChanges();

    component.selectedWbsHierarchyIdChanged("hierId2");
    expect(component.selectedWbsHierarchyId).toBe("hierId2");
    component.selectedWbsHierarchyIdChanged("hierId2");  // Coverage

    const stub = TestBed.inject(WbsItemNotifier);
    stub.itemsUpdated.emit({wbsTypeId: 'hierId2', wbsItemId: "", changeType: ChangeType.Update});

    component.selectedWbsHierarchyIdChanged("");
    expect(component.selectedWbsHierarchyId).toBe("");
  });
});

export function setupEstimate(): Estimate {
  const estimate = new Estimate("1", "test");
  estimate.info = new EstInfo();

  let wbsHierarchy = new WbsHierarchy(estimate, "hierId1", "EstWbsHier");
  estimate.wbsHierarchies.add(wbsHierarchy);
  let wbsType = new WbsType(estimate, "wbsTypeId1", "EstWbs", "EstWbs");
  let wbsItem = new WbsItem(estimate, "wbsItemId1", "3000", "Concrete", wbsType);
  wbsHierarchy.wbsTypeClient = wbsType.wbsTypeClient = WbsTypeClients.estimate;
  wbsType.clientId = estimate.id;
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);

  wbsHierarchy = new WbsHierarchy(estimate, "hierId2", "UniFormatHier");
  estimate.wbsHierarchies.add(wbsHierarchy);
  wbsType = new WbsType(estimate, "wbsTypeId2", "SystemUniFormat1", "SystemUniFormat1");
  wbsItem = new WbsItem(estimate, "wbsItemId2", "1000", "General Conditions", wbsType);
  wbsHierarchy.wbsTypeClient = wbsType.wbsTypeClient = WbsTypeClients.system;
  wbsHierarchy.isOnline = wbsType.isOnline = true;
  wbsType.clientId = "";
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);

  wbsType = new WbsType(estimate, "wbsTypeId3", "SystemUniFormat2", "SystemUniFormat2");
  wbsItem = new WbsItem(estimate, "wbsItemId3", "1000", "Administration", wbsType, "wbsItemId2");
  wbsType.parentWbsType = estimate.wbsTypes.getById("wbsTypeId2");
  wbsItem.parentWbsItem = estimate.wbsItems.getById("wbsItemId2");
  wbsType.wbsTypeClient = WbsTypeClients.system;
  wbsType.isOnline = true;
  wbsType.clientId = "";
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);

  // Incomplete one
  wbsType = new WbsType(estimate, "wbsTypeId4", "SystemUniFormat3", "SystemUniFormat3");
  wbsItem = new WbsItem(estimate, "wbsItemId4", "2000", "General Requirements", wbsType);
  wbsType.wbsTypeClient = WbsTypeClients.system;
  wbsType.isOnline = true;
  wbsType.clientId = "";
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);

  wbsHierarchy = new WbsHierarchy(estimate, "hierId3", "MasterFormatHier");
  estimate.wbsHierarchies.add(wbsHierarchy);
  wbsType = new WbsType(estimate, "wbsTypeId3", "SystemMasterFormat1", "SystemMasterFormat1");
  wbsItem = new WbsItem(estimate, "wbsItemId3", "010000", "General Requirements", wbsType);
  wbsHierarchy.wbsTypeClient = wbsType.wbsTypeClient = WbsTypeClients.system;
  wbsHierarchy.isOnline = wbsType.isOnline = false;
  wbsType.clientId = "";
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);

  return estimate;
}