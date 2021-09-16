import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinallabordetailComponent } from './finallabordetail.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { of, BehaviorSubject } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

describe('FinallabordetailComponent', () => {
  let component: FinallabordetailComponent;
  let fixture: ComponentFixture<FinallabordetailComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  let closeoutStateServiceStub: CloseoutStateService;

  beforeEach(waitForAsync(() => {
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
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [FinallabordetailComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: CloseoutStateService, useFactory: () => closeoutStateServiceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinallabordetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewBreakdownFactoring', () => {
    const facadeStub = TestBed.inject(CloseoutFacade);
    const setSpy = spyOn(facadeStub, 'setCloseoutNavModel');
    component.onViewBreakdownFactoring();
    expect(setSpy).toHaveBeenCalledWith({ startTab: 'labor', subSection: 'BreakdownFactoring' });
  });

  it('should navigate correctly with onViewDirectLabor', () => {
    const facadeStub = TestBed.inject(CloseoutFacade);
    const setSpy = spyOn(facadeStub, 'setCloseoutNavModel');
    component.onViewDirectLabor();
    expect(setSpy).toHaveBeenCalledWith({ startTab: 'labor', subSection: 'DirectLabor' });
  });

  it('should navigate correctly with onViewIndirectLabor', () => {
    const facadeStub = TestBed.inject(CloseoutFacade);
    const setSpy = spyOn(facadeStub, 'setCloseoutNavModel');
    component.onViewIndirectLabor();
    expect(setSpy).toHaveBeenCalledWith({ startTab: 'labor', subSection: 'IndirectLabor' });
  });
});
