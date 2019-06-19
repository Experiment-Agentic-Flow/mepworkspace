import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CosttypeRowComponent } from './costtype-row.component';
import { TextInputComponent } from '../../common/textinput/TextInputComponent';
import { ComboBoxComponent } from '../../common/combobox/ComboBoxComponent';
import { MoreMenuComponent, MoreKeys } from '../../common/MoreMenuComponent';
import { InputLabelComponent } from '../../common/inputlabel/InputLabelComponent';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { TextInputErrorComponent } from '../../common/textinput/TextInputErrorComponent';
import { FormsModule } from '@angular/forms';
import { ErrorMessagesComponent } from '../../common/errormessages/ErrorMessagesComponent';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { Store, StoreModule } from '@ngrx/store';
import { CosttypeTableComponent } from '../costtypes/costtypes.component';
import { ComboTitleComponent } from '../../common/combotitle/combo-title.component';
import { IconButtonComponent } from '../../common/buttons/IconButtonComponent';
import { PrimaryButtonComponent } from '../../common/buttons/PrimaryButtonComponent';
import { TestHelper } from '../../../test/TestHelper';
import { DropdownItem } from '../../common/BaseDropdown';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import {CosttypesettingsComponent} from '../costtypesettings/costtypesettings.component'
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { ComboBoxErrorComponent } from '../../common/combobox/ComboBoxErrorComponent';

describe('CosttypeRowComponent', () => {
  let component: CosttypeRowComponent;
  let fixture: ComponentFixture<CosttypeRowComponent>;

  beforeEach(async(() => {
    const costtypeFacadeStub = <any>{
      get allCosttypes$() {
        return of([]);
      },
      get createdId$() {
        return of([]);
      },
      loadAllCostTypes() {},
      createCostType: () => {},
      editCostType: () => {}
    };
    TestBed.configureTestingModule({
      declarations: [
        CosttypeRowComponent,
        CosttypesettingsComponent,
        TextInputComponent,
        ComboBoxComponent,
        MoreMenuComponent,
        InputLabelComponent,
        TextInputErrorComponent,
        ErrorMessagesComponent,
        CosttypeTableComponent,
        ComboTitleComponent,
        IconButtonComponent,
        PrimaryButtonComponent,
        SidePanelComponent,
        ComboBoxErrorComponent
      ],
      imports: [RouterTestingModule, MatIconModule, FormsModule, StoreModule.forRoot({})],
      providers: [{ provide: Store }, { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CosttypeRowComponent);
    component = fixture.componentInstance;
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    component.moreMenuItems = [];
    component.moreMenuItems.push(moreMenuItems);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not create cost category w/o name', () => {
    component.name.value = '';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('FieldDataError_FieldIsRequired');
  });

  it('should not create cost category with less than 3 char length', () => {
    component.name.value = 'AB';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('FieldDataError_FieldMustBeMoreChars');
  });

  it("can't create cost category w/o alphanumeric", () => {
    component.name.value = ']%^&*$';
    component.validateNameKey();
    fixture.detectChanges();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('FieldDataError_FieldMustBeSpecial');
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['cost-type-more-menu']);
  });

  it('should not create cost category name with more than 100 characters', () => {
    // Entered 101 characters
    component.name.value = 'abcdefghijklmnopqrstuvwxyz1234567abcdefghijklmnopqrstuvwxyz1234567abcdefghijklmnopqrstuvwxyz123456789';
    component.validateNameKey();
    fixture.detectChanges();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('FieldDataError_FieldMustBeFewerChars');
  });

  // it('should create cost type with valid name', () => {
  //   component.name.value = 'ABCD';
  //   const costTypesFacadeStub = TestBed.get(CosttypesFacade);
  //   const newCostTypeSpy = spyOn(costTypesFacadeStub, 'createCostType').and.callThrough();
  //   component.applyNameChanges();
  //   expect(newCostTypeSpy).toHaveBeenCalled();
  // });

  // it('can edit created cost type', () => {
  //   component.name.value = 'ABCD';
  //   const costTypesFacadeStub = TestBed.get(CosttypesFacade);
  //   const newCostTypeSpy = spyOn(costTypesFacadeStub, 'createCostType').and.callThrough();
  //   component.applyNameChanges();
  //   expect(newCostTypeSpy).toHaveBeenCalled();

  //   component.name.value = 'Updated ABCD';
  //   const editCostTypeSpy = spyOn(costTypesFacadeStub, 'editCostType').and.callThrough();
  //   component.applyNameChanges();
  //   expect(editCostTypeSpy).toHaveBeenCalled();
  // });

  it('should display default cost types in dropdown', () => {
    const helper = new TestHelper(fixture.debugElement);
    const costTypesEle = helper.getElementById('cost-types');
    expect(costTypesEle.textContent).toContain(component.costTypesTemplates[0].name);
    expect(costTypesEle.textContent).toContain(component.costTypesTemplates[1].name);
    expect(costTypesEle.textContent).toContain(component.costTypesTemplates[2].name);
    expect(costTypesEle.textContent).toContain(component.costTypesTemplates[3].name);
    expect(costTypesEle.textContent).toContain(component.costTypesTemplates[4].name);
  });
});
