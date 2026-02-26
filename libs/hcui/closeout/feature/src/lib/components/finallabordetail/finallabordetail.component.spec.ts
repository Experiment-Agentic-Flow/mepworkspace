import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FinallabordetailComponent } from './finallabordetail.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';

describe('FinallabordetailComponent', () => {
  let component: FinallabordetailComponent;
  let fixture: ComponentFixture<FinallabordetailComponent>;
  let closeoutFacade: CloseoutFacade;

  beforeEach((() => {
    closeoutFacade = MockService(CloseoutFacade);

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
      declarations: [FinallabordetailComponent],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FinallabordetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewBreakdownFactoring', () => {
    const facadeStub = TestBed.inject(CloseoutFacade);
    const setSpy = jest.spyOn(facadeStub, 'setCloseoutNavModel');
    component.onViewBreakdownFactoring();
    expect(setSpy).toHaveBeenCalledWith({ startTab: 'labor', subSection: 'BreakdownFactoring' });
  });

  it('should navigate correctly with onViewDirectLabor', () => {
    const facadeStub = TestBed.inject(CloseoutFacade);
    const setSpy = jest.spyOn(facadeStub, 'setCloseoutNavModel');
    component.onViewDirectLabor();
    expect(setSpy).toHaveBeenCalledWith({ startTab: 'labor', subSection: 'DirectLabor' });
  });

  it('should navigate correctly with onViewIndirectLabor', () => {
    const facadeStub = TestBed.inject(CloseoutFacade);
    const setSpy = jest.spyOn(facadeStub, 'setCloseoutNavModel');
    component.onViewIndirectLabor();
    expect(setSpy).toHaveBeenCalledWith({ startTab: 'labor', subSection: 'IndirectLabor' });
  });
});
