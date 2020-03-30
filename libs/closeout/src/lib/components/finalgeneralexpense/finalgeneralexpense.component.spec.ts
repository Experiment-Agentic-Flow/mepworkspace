import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { FinalgeneralexpenseComponent } from './finalgeneralexpense.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { GeneralExpensePricingModel } from '@hcworkspace/data-models/estimate-models';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

class MockRouter {
  navigate() {}
}

const mockRouter = new MockRouter();

describe('FinalgeneralexpenseComponent', () => {
  let component: FinalgeneralexpenseComponent;
  let fixture: ComponentFixture<FinalgeneralexpenseComponent>;



  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ DevextremeTestDoublesModule, HttpClientTestingModule, RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init() ],
      declarations: [ FinalgeneralexpenseComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        {provide: Router, useValue: mockRouter }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {

    const dummyGeneralExpensePricingModel: GeneralExpensePricingModel = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    }

    fixture = TestBed.createComponent(FinalgeneralexpenseComponent);
    component = fixture.componentInstance;
    component.generalExpensePricingModel = dummyGeneralExpensePricingModel;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewGeneralExpense', () => {
    spyOn(mockRouter, 'navigate');
    component.onViewGeneralExpense();
    expect(mockRouter.navigate).toHaveBeenCalled();
  });

  it('should emit with onDataChange call', () => {
    spyOn(component.generalExpenseChanged, 'emit');
    component.onDataChange({});
    expect(component.generalExpenseChanged.emit).toHaveBeenCalled();
  });

  it('should select all input with focusInAction', () => {

    // Building out mock elements since the DevExtreme stuff is populated async
    const mockParentEl = document.createElement("div");
    const mockEl = document.createElement("input");
    mockEl.className = "dx-texteditor-input";
    mockEl.value = "testword";
    mockParentEl.appendChild(mockEl);

    component.onFocusInAction({element: mockParentEl});

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });
});
