import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CostTypeTableComponent } from './cost-type.component';
import { CostTypeRowComponent } from '../../components/cost-types/cost-type-row/cost-type-row.component';
import { IconButtonComponent } from '../../common/buttons/IconButtonComponent';
import { PrimaryButtonComponent } from '../../common/buttons/PrimaryButtonComponent';
import { ComboTitleComponent } from '../../common/combotitle/combo-title.component';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { TestHelper } from '../../../test/TestHelper';
import { TextInputLogic } from '../../common/textinput/TextInputLogic';
import { TextInputComponent } from '../../common/textinput/TextInputComponent';
import { MoreMenuComponent } from '../../common/MoreMenuComponent';
import { InputLabelComponent } from '../../common/inputlabel/InputLabelComponent';
import { TextInputErrorComponent } from '../../common/textinput/TextInputErrorComponent';
import { ErrorMessagesComponent } from '../../common/errormessages/ErrorMessagesComponent';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostTypeDto } from "../../../../../../apps/twineui/src/app/dto/costtype";
import { CostTypeVM as CostType } from '../../../../../../apps/twineui/src/app/viewModel/costtype';
import { ComboBoxComponent } from '../../common/combobox/ComboBoxComponent';

//Can't measure the dynamic height using get property 'gridContainerHeight' in spec
//TODO: Remove x after fixing tests to pass
xdescribe('CostTypeTableComponent', () => {
  let component: CostTypeTableComponent;
  let fixture: ComponentFixture<CostTypeTableComponent>;

  beforeEach(async(() => {
    const costtypeFacadeStub = <any>{
      get allCosttypes$() {
        return of([]);
      },
      loadAllCostTypes() { },
      deleteCostType(costType: CostType) { },
      duplicateCostType(costType: CostType) { }
    };

    TestBed.configureTestingModule({
      declarations: [
        CostTypeTableComponent,
        IconButtonComponent,
        ComboBoxComponent,
        PrimaryButtonComponent,
        ComboTitleComponent,
        CostTypeRowComponent,
        TextInputComponent,
        MoreMenuComponent,
        InputLabelComponent,
        TextInputErrorComponent,
        ErrorMessagesComponent
      ],
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, StoreModule.forRoot({})],
      providers: [{ provide: Store }, { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostTypeTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display required UI items', () => {
    // Parent div ids presence
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([
      'libraries-title',
      'div-costtype-table',
      'cost-type-tables-title-bar',
      'cost-type-setting-icon',
      'costtype-add-button'
    ]);
    // Headers text contents
    // Cost Category
    const costCategoryEle = helper.getElementById('Cost-Category-label');
    expect(costCategoryEle.textContent).toContain('Cost Category');

    //Cost Type
    const costTypeEle = helper.getElementById('Cost-Type-label');
    expect(costTypeEle.textContent).toContain('Cost Type');

    // Date Modified
    const dateModifiedEle = helper.getElementById('Date-Modified-label');
    expect(dateModifiedEle.textContent).toContain('Date Modified');
  });

   describe('onInit', () => {
    it('should assign cost types observables.', () => {
      const costTypesFacadeStub = TestBed.get(CosttypesFacade);
      spyOnProperty(costTypesFacadeStub, 'allCosttypes$').and.returnValue(of([]));

      const testFixture = TestBed.createComponent(CostTypeTableComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.costTypes$).toBeTruthy();
    });
  });

  it('should call deleteCostType with the object in the facade that a cost type should be deleted', () => {
    const costtype = new CostType();
    costtype.name = 'ABCD';
    const costTypesFacadeStub = TestBed.get(CosttypesFacade);

    spyOn(costTypesFacadeStub, 'deleteCostType').and.callFake((costType: CostType) => expect(costType === costtype));
    component.deleteCostType(costtype);
  });

  it('duplicate cost types', () => {
    const costtype = new CostType();
    const costTypesFacadeStub = TestBed.get(CosttypesFacade);

    spyOn(costTypesFacadeStub, 'duplicateCostType').and.callFake((costType: CostType) => expect(costType === costtype));
    component.duplicateCostType(costtype);

    const testFixture = TestBed.createComponent(CostTypeTableComponent);
    const subject = testFixture.componentInstance;
    testFixture.detectChanges();

    expect(costtype.pendingDuplicate).toBeFalsy();
  });
});
