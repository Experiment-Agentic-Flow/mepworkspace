import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FinalgeneralexpenseComponent } from './finalgeneralexpense.component';
import { GeneralExpensePricingModel, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { MockService } from 'ng-mocks';

describe('FinalgeneralexpenseComponent', () => {
  let component: FinalgeneralexpenseComponent;
  let fixture: ComponentFixture<FinalgeneralexpenseComponent>;
  let closeoutFacadeStub: CloseoutFacade;

  const dummyGeneralExpensePricingModel: GeneralExpensePricingModel = {
    subtotal: 0,
    adjustment: 0,
    total: 0,
  };

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.setCloseoutNavModel = jest.fn();

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [FinalgeneralexpenseComponent],
      providers: [{ provide: CloseoutFacade, useValue: closeoutFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FinalgeneralexpenseComponent);
    component = fixture.componentInstance;
    component.generalExpensePricingModel = dummyGeneralExpensePricingModel;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewGeneralExpense', () => {
    component.onViewGeneralExpense();
    expect(closeoutFacadeStub.setCloseoutNavModel).toHaveBeenCalled();
  });

  it('should emit with onDataChange call', () => {
    jest.spyOn(component.generalExpenseChanged, 'emit');
    component.onDataChange({});
    expect(component.generalExpenseChanged.emit).toHaveBeenCalled();
  });

  it('should select all input with focusInAction', () => {
    // Building out mock elements since the DevExtreme stuff is populated async
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    component.onFocusInAction({ element: mockParentEl });

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });
});
