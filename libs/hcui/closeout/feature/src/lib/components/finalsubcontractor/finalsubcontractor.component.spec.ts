import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FinalsubcontractorComponent } from './finalsubcontractor.component';
import { SubContractorsPricingModel, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BehaviorSubject, of } from 'rxjs';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

describe('FinalsubcontractorComponent', () => {
  let component: FinalsubcontractorComponent;
  let fixture: ComponentFixture<FinalsubcontractorComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  let closeoutStateServiceStub: CloseoutStateService;

  beforeEach(() => {
    closeoutFacadeStub = <any>{
      closeoutNavModel$: new BehaviorSubject({ startTab: 'labor', subSection: null }),
      setCloseoutNavModel(arg: any) {
        this.closeoutNavModel$.next(arg);
      },
    };

    closeoutStateServiceStub = <any>{
      get featureNewApplicationNavigation$() {
        return of(false);
      },
    };

    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        HttpClientTestingModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
      ],
      declarations: [FinalsubcontractorComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: CloseoutStateService, useFactory: () => closeoutStateServiceStub },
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
