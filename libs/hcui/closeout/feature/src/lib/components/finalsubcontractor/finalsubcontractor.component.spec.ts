import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FinalsubcontractorComponent } from './finalsubcontractor.component';
import { SubContractorsPricingModel, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BehaviorSubject } from 'rxjs';

describe('FinalsubcontractorComponent', () => {
  let component: FinalsubcontractorComponent;
  let fixture: ComponentFixture<FinalsubcontractorComponent>;
  let closeoutFacadeStub: CloseoutFacade;

  beforeEach(() => {
    closeoutFacadeStub = <any>{
      closeoutNavModel$: new BehaviorSubject({ startTab: 'labor', subSection: null }),
      setCloseoutNavModel(arg: any) {
        this.closeoutNavModel$.next(arg);
      },
    };

    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
      ],
      declarations: [FinalsubcontractorComponent],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    const dummySubContractorsPricingModel: SubContractorsPricingModel = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };

    fixture = TestBed.createComponent(FinalsubcontractorComponent);
    component = fixture.componentInstance;
    component.subContractorsPricingModel = dummySubContractorsPricingModel;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewSubcontractor', () => {
    const facadeStub = TestBed.inject(CloseoutFacade);
    const setSpy = spyOn(facadeStub, 'setCloseoutNavModel');
    component.onViewSubcontractor();
    expect(setSpy).toHaveBeenCalled();
  });

  it('should emit with onDataChange call', () => {
    spyOn(component.subContractorsChanged, 'emit');
    component.onDataChange({});
    expect(component.subContractorsChanged.emit).toHaveBeenCalled();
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
