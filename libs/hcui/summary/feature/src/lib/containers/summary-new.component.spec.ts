import { async, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryToolbarComponent } from '../components/summary-toolbar/summary-toolbar.component';
import { SummaryNewComponent } from './summary-new.component';
import { StateService } from '../application-services/state.service';
import { State } from '@ngrx/store';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';

describe('SummaryNewComponent', () => {

  const stateServiceStub = {
    isEUContent$:  of(true),
    isLuckinsPriceUpdateUndefined$:  of(),
    luckinsCheckForPriceUpdate() { }
  }
  const summaryFacadeStub = {
    summaryLoaded$: new Subject().asObservable(),
    priceUpdateStatus$: new Subject().asObservable(),
    summary$: of(),
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryNewComponent, MockComponent(SummaryGridComponent), MockComponent(SummaryToolbarComponent)],
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub  },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub }
      ]
    })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the summary grid component', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    fixture.detectChanges();
    
    const summaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent));
    expect(summaryGrid).toBeTruthy();
  });
});
