import { ScrollDispatchModule } from '@angular/cdk/scrolling';
// Use this instead of HttpClientModule, or you may get Uncaught [object Object]
// See https://stackoverflow.com/questions/48101519/karma-start-fails-headlesschrome-error-uncaught-object-object
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
// ActivatedRoute needs it
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from '@angular/material';
import { TwineCommonModule } from "../../common/twine-common.module";
import { TestHelper } from "../../../test/TestHelper"
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

import { CostLibraryComponent } from './cost-library.component';
import { ChipPanelComponent } from '../../components/costlibraries/chip-panel/chip-panel.component';
import { ChipComponent } from '../../components/costlibraries/chip/ChipComponent';
import { ItemsContainerComponent } from '../../components/costlibraries/ItemsContainer/ItemsContainerComponent';
import { ItemRowContainerComponent } from '../../components/costlibraries/ItemRowContainer/ItemRowContainerComponent';
import { ItemFormItemRowComponent } from '../../components/costlibraries/item-form-item-row/item-form-item-row.component';
import { ItemFormCostRowComponent } from '../../components/costlibraries/item-form-cost-row/item-form-cost-row.component';
import { ItemFormGrandRowComponent } from '../../components/costlibraries/item-form-grand-row/item-form-grand-row.component';
import { WbsRowComponent } from '../../components/costlibraries/wbs-row/wbs-row';

import { CostCenterVM } from 'apps/twineui/src/app/viewModel/costcenter';
import { CostLibrarySettingsComponent } from '../../components/costlibraries/cost-library-settings/cost-library-settings.component';
import { CostCenterDto } from 'apps/twineui/src/app/dto/costcenter';

describe(CostLibraryComponent.name, () => {
  let component: CostLibraryComponent;
  let fixture: ComponentFixture<CostLibraryComponent>;
  // Cost center panel id
  const ccpId = "panel2";

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule, ScrollDispatchModule, HttpClientTestingModule],
      // Don't declare TwineCommonModule's components here
      declarations: [
        CostLibraryComponent, ChipPanelComponent, ChipComponent, WbsRowComponent,
        ItemsContainerComponent, ItemRowContainerComponent, ItemFormItemRowComponent, ItemFormCostRowComponent, ItemFormGrandRowComponent,
        CostLibrarySettingsComponent
      ],
      providers: [
        { provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Auto test will cover user interactions

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);

    // Must have buttons
    helper.mustHaveIds(["add-itemButton", "settingsButton", "gridonButton", "filterButton"]);
    
    // Can't have cost center panel for library w/o pricing
    helper.cantHaveIds([ccpId]);

    // But must have these defaults
    expect(component.costCenterIdAdded).toBeUndefined();
    expect(component.addingCostCenter).toBeFalsy();
  });

  it('should have panel with cost centers', () => {
    component.library.costCenters = [];
    component.library.enablePricing = true;

    const names = ["East", "West"];
    names.forEach(name => {
      let ccvm = new CostCenterVM();
      ccvm.id = ccvm.name = name;
      component.library.costCenters.push(ccvm);
    });

    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([ccpId, `${ccpId}-add-button`]);

    names.forEach(name =>{
      let elem = helper.getById(`${ccpId}-${name}-text`) as HTMLElement;
      expect(elem.innerText).toBe(name);
    });

    component.onAddingCostCenter();
    fixture.detectChanges();
    expect(component.addingCostCenter).toBeTruthy();

    const dto = new CostCenterDto();
    dto.id = dto.name = "Central";
    component.costCenterAdded(dto);

    fixture.detectChanges();
    const newby = helper.getById(`${ccpId}-${dto.name}-text`) as HTMLElement;
    expect(newby).toBeDefined();
    expect(newby.innerText).toBe(dto.name);
  });

  // Auto test will cover filter
});
