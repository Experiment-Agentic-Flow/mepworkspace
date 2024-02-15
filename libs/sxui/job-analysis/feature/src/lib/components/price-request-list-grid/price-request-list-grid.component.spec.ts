import { ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';

import { PriceRequestListGridComponent } from './price-request-list-grid.component';
import { EMPTY, of } from 'rxjs';
import { DxDataGridModule } from 'devextreme-angular';
import { JobAnalysisFacade } from "@hcworkspace/sxui/job-analysis/data-access";

describe('PriceRequestListGridComponent', () => {
  let component: PriceRequestListGridComponent;
  let fixture: ComponentFixture<PriceRequestListGridComponent>;

  const translationMockData = [
    {
      count: 2,
      expected: 'jobs',
    },
    {
      count: 1,
      expected: 'job',
    },
  ];
  const routerStub = MockService(Router);

  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
    isCrossReferencePopUpVisible$: of(false),
    jobs$: of(null),
    getJobsByPriceRequestIdErrorMessage$: EMPTY,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        DxDataGridModule
      ],
      declarations: [PriceRequestListGridComponent],
      providers: [
        { provide: Router, useFactory: () => routerStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PriceRequestListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getTranslation', () => {
    translationMockData.forEach((testData) => {
      it(`should return translation for count: ${testData.count}`, () => {
        const fixture = TestBed.createComponent(PriceRequestListGridComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getTranslation').and.callThrough();
        const result = component.getTranslation(testData.count);
        expect(result).toEqual(testData.expected);
      });
    });
  });

  describe('onRowDoubleClick', () => {
    const idColumn: any = {
      column: { caption: 'id' },
      data: { id: 423333 },
    };

    it(`should redirect to price request detail page: `, () => {
      const transloco = TestBed.inject(TranslocoService);
      const fixture = TestBed.createComponent(PriceRequestListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.onRowDoubleClick(idColumn);
      const breadCrumbs = [
        {
          id: "jobAnalysisLink",
          name: transloco?.translate(`jobAnalysis.jobAnalysisListGrid.jobAnalysis`),
          path: '/jobAnalysis',
        },
        {
          id: "jobAnalysisId",
          name: idColumn.data.id,
          path: '',
        },
      ]
      expect(router.navigate).toHaveBeenCalledWith(['/jobAnalysis/priceRequestDetails'], {
        state: {
          breadCrumbs: breadCrumbs,
        },
      });
    });
  });

  const placeHolderValues = ["Start", "End"];

  describe('onDateFilterPreparing', () => {
    placeHolderValues.forEach((placeholder) => {
      it(`should set start and end dates for data grid filter row: ${placeholder}`, fakeAsync(() => {
        const fixture = TestBed.createComponent(PriceRequestListGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        tick(100);
        const event = <any>{
          dataField: 'requested',
          parentType: 'filterRow',
          placeholder: placeholder,
          editorOptions: {
            onInitialized: jasmine.createSpy('onInitialized'),
            onValueChanged: jasmine.createSpy('onValueChanged')
          }
        };
        if (placeholder === 'Start') {
          component.endDate = { option: jasmine.createSpy('option') };
        } else {
          component.startDate = { option: jasmine.createSpy('option') };
        }
        component.onDateFilterPreparing(event);

        const initializeEvent = { component: new Date() };
        event.editorOptions.onInitialized(initializeEvent);

        const changeEvent = { value: new Date(), component: { option: () => { return new Date() } } };
        event.editorOptions.onValueChanged(changeEvent);

        expect(event.editorOptions.onInitialized).toEqual(jasmine.any(Function));
        expect(event.editorOptions.onValueChanged).toEqual(jasmine.any(Function));
        if (placeholder === 'Start') {
          expect(component.startDate).toEqual(changeEvent.component.option());
        } else {
          expect(component.endDate).toEqual(changeEvent.component.option());
        }
      }));
    });
  });
});
