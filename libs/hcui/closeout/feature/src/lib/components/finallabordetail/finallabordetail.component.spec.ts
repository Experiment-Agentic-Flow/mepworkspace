import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinallabordetailComponent } from './finallabordetail.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { BehaviorSubject } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('FinallabordetailComponent', () => {
  let component: FinallabordetailComponent;
  let fixture: ComponentFixture<FinallabordetailComponent>;
  let closeoutFacadeStub: CloseoutFacade;

  beforeEach(
    waitForAsync(() => {
      closeoutFacadeStub = <any>{
        closeoutNavModel$: new BehaviorSubject({ startTab: 'labor', subSection: null }),
        setCloseoutNavModel(arg: any) {
          this.closeoutNavModel$.next(arg);
        },
      };

      TestBed.configureTestingModule({
        imports: [
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
          TranslocoLocaleModule
        ],
        declarations: [FinallabordetailComponent],
        providers: [
            { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        ],
      }).compileComponents();
    })
  );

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
