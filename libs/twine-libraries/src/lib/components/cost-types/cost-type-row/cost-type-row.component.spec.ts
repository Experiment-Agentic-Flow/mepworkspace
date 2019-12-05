import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CostTypeRowComponent } from './cost-type-row.component';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { Store, StoreModule } from '@ngrx/store';
import { CostTypeTableComponent } from '../../../containers/cost-type/cost-type.component';
import { TestHelper } from '../../../../test/TestHelper';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { CostTypeSettingsComponent } from '../../cost-types/cost-type-settings/cost-type-settings.component'
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';

xdescribe('CostTypeRowComponent', () => {
  let component: CostTypeRowComponent;
  let fixture: ComponentFixture<CostTypeRowComponent>;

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
        CostTypeRowComponent,
        CostTypeSettingsComponent,
        CostTypeTableComponent
      ],
      imports: [RouterTestingModule, MatIconModule, FormsModule, StoreModule.forRoot({}), TwineCommonModule],
      providers: [{ provide: Store }, { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub }, { provide: CosttypeService }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostTypeRowComponent);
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
    component.costType.nameLogic.value = '';
    component.validateNameBlur();
    expect(component.costType.nameLogic.errorCode).toBeTruthy();
    expect(component.costType.nameLogic.errorCode).toBe('FieldDataError_FieldIsRequired');
  });

  it('should not create cost category with less than 3 char length', () => {
    component.costType.nameLogic.value = 'AB';
    component.validateNameBlur();
    expect(component.costType.nameLogic.errorCode).toBeTruthy();
    expect(component.costType.nameLogic.errorCode).toBe('FieldDataError_FieldMustBeMoreChars');
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['cost-type-more-menu']);
  });

  it('should not create cost category name with more than 35 characters', () => {
    // Entered 36 characters
    component.costType.nameLogic.value = 'abcdefghijklmnopqrstuvwxyz1234567abc';
    component.validateNameKey();
    fixture.detectChanges();
    expect(component.costType.nameLogic.errorCode).toBeTruthy();
    expect(component.costType.nameLogic.errorCode).toBe('FieldDataError_FieldMustBeFewerChars');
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

  it('should call deleteCostType with the object in the facade that a cost type should be deleted', () => {
    const costtype = new CostTypeVM();
    costtype.name = 'ABCD';
    const costTypesFacadeStub = TestBed.get(CosttypesFacade);

    spyOn(costTypesFacadeStub, 'deleteCostType').and.callFake((costType: CostTypeVM) => expect(costType === costtype));
    component.deleteCostType();
  });

  it('duplicate cost types', () => {
    const costtype = new CostTypeVM();
    const costTypesFacadeStub = TestBed.get(CosttypesFacade);

    spyOn(costTypesFacadeStub, 'duplicateCostType').and.callFake((costType: CostTypeVM) => expect(costType === costtype));
    component.duplicateCostType(costtype);

    const testFixture = TestBed.createComponent(CostTypeTableComponent);
    const subject = testFixture.componentInstance;
    testFixture.detectChanges();

    expect(costtype.pendingDuplicate).toBeFalsy();
  });
});
