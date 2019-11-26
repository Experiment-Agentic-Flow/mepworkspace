import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CosttypeRowComponent } from './costtype-row.component';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { Store, StoreModule } from '@ngrx/store';
import { CosttypeTableComponent } from '../costtypes/costtypes.component';
import { TestHelper } from '../../../test/TestHelper';
import { DropdownItem } from '../../common/BaseDropdown';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { CosttypesettingsComponent } from '../costtypesettings/costtypesettings.component'
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';

xdescribe('CosttypeRowComponent', () => {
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
      get error$() {
        return of([]);
      },
      get updateError$() {
        return of([]);
      },
      get duplicatedCostTypeId$() {
        return of([]);
      },
      loadAllCostTypes() { },
      createCostType: () => { },
      editCostType: () => { },
      clearCostTypeEditError: () => { },
    };
    TestBed.configureTestingModule({
      declarations: [
        CosttypeRowComponent,
        CosttypesettingsComponent,
        CosttypeTableComponent
      ],
      imports: [RouterTestingModule, MatIconModule, FormsModule, StoreModule.forRoot({}), TwineCommonModule],
      providers: [{ provide: Store }, { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub }, { provide: CosttypeService}]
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

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['cost-type-more-menu']);
  });

  it('should not create cost category name with more than 35 characters', () => {
    // Entered 36 characters
    component.name.value = 'abcdefghijklmnopqrstuvwxyz1234567abc';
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
