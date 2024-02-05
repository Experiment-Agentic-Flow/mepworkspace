import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { PriceRequestDetailsListGridComponent } from './price-request-details-list-grid.component';
import { DxTreeListComponent } from 'devextreme-angular';
import { EMPTY, of } from 'rxjs';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { using } from 'jasmine-test-cases';
import { AltCellTemplateComponent } from './templates/alt-cell-template.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";

describe('PriceRequestDetailsListGridComponent', () => {
  let component: PriceRequestDetailsListGridComponent;
  let fixture: ComponentFixture<PriceRequestDetailsListGridComponent>;
  const translationMockData = [
    {
      count: 2,
      expected: 'items',
    },
    {
      count: 1,
      expected: 'item',
    },
  ];
  const instance = {
    getVisibleRows: () => [
      {
        level: 0,
      },
    ],
  };

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(waitForAsync(() => {
    const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
      isCrossReferencePopUpVisible$: of(false),
      jobs$: of(null),
      getJobsByPriceRequestIdErrorMessage$: EMPTY,
    });
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [PriceRequestDetailsListGridComponent, DxTemplateStubDirective, MockComponent(AltCellTemplateComponent), MockComponent(MepBreadcrumbComponent) ],
      providers: [
        { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
    fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));
  it('should create', () => {
    expect(component).toBeTruthy();
  });
  describe('getTranslation', () => {
    translationMockData.forEach((testData) => {
      it(`should return translation for count: ${testData.count}`, fakeAsync(() => {
        const fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getTranslation').and.callThrough();
        const result = component.getTranslation(testData.count);
        fixture.detectChanges();
        tick(500);
        expect(result).toEqual(testData.expected);
      }));
    });
  });
  describe('onCellPrepared', () => {
    using.cases(1, 0).it(
      'should apply the styles',
      fakeAsync((value) => {
        const fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
        const component = fixture.componentInstance;
        const event = {
          data: {
            alt: value,
          },
          rowType: 'data',
          column: {
            dataField: 'alt',
          },
          row: {
            node: {
              children: [{}],
            },
          },
          cellElement: {
            style: {
              background: '',
            },
          },
        };
        const spy = spyOn(component, 'onCellPrepared').and.callThrough();
        component.onCellPrepared(event);
        fixture.detectChanges();
        tick(500);
        expect(spy).toHaveBeenCalled();
      })
    );
  });
  describe('getParentRowsCount', () => {
    it(`should get the parent rows count`, fakeAsync(() => {
      const fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
      const component = fixture.componentInstance;
      fixture.componentInstance.dataGrid = {} as DxTreeListComponent;
      fixture.componentInstance.dataGrid.instance = <any>instance;
      const getParentRowsCountSpy = spyOn(component, 'getParentRowsCount').and.callThrough();
      component.getParentRowsCount();
      fixture.detectChanges();
      tick(500);
      expect(getParentRowsCountSpy).toHaveBeenCalled();
    }));
  });
  describe('onContentReady', () => {
    it(`should get the parent rows count`, fakeAsync(() => {
      const fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
      const component = fixture.componentInstance;
      fixture.componentInstance.dataGrid = {} as DxTreeListComponent;
      fixture.componentInstance.dataGrid.instance = <any>instance;
      const onContentReadySpy = spyOn(component, 'onContentReady').and.callThrough();
      component.onContentReady();
      fixture.detectChanges();
      tick(500);
      expect(onContentReadySpy).toHaveBeenCalled();
    }));
  });

  describe('getJobsByPriceRequestId', () => {
      let jobAnalysisFacade: JobAnalysisFacade;
      const jobsResponseMockData = {
          groupCount: 0,
          summary: null,
          totalCount: 0,
          data: [
              {
                  id: 'id-0',
                  priceRequestId: 'priceRequestId',
                  request: {
                      source: 'source',
                      identifier: 'identifier',
                      manufacturerName: 'manufacturerName',
                      manufacturerCatalogCode: 'manufacturerCatalogCode',
                      quantity: '80'
                  },
                  response: {
                      source: 'source',
                      identifier: 'identifier',
                      manufacturerName: 'manufacturerName',
                      manufacturerCatalogCode: 'manufacturerCatalogCode',
                      itemDescription: 'itemDescription',
                      price: '124',
                      uom: 'uom'
                  },
                  matchStatus: 'Main Price',
                  responseStatus: 'responseStatus',
                  altItems: [
                      {
                          source: 'source',
                          identifier: 'identifier',
                          manufacturerName: 'manufacturerName',
                          manufacturerCatalogCode: 'manufacturerCatalogCode',
                          itemDescription: 'itemDescription',
                          price: '156',
                          uom: 'uom'
                      }
                  ]
              },
              {
                  id: 'id-1',
                  priceRequestId: 'priceRequestId',
                  request: {
                      source: 'source',
                      identifier: 'identifier',
                      manufacturerName: 'manufacturerName',
                      manufacturerCatalogCode: 'manufacturerCatalogCode',
                      quantity: '80'
                  },
                  response: {
                      source: 'source',
                      identifier: 'identifier',
                      manufacturerName: 'manufacturerName',
                      manufacturerCatalogCode: 'manufacturerCatalogCode',
                      itemDescription: 'itemDescription',
                      price: '124',
                      uom: 'uom'
                  },
                  matchStatus: 'Main Price',
                  responseStatus: 'responseStatus',
                  altItems: [
                      {
                          source: 'source',
                          identifier: 'identifier',
                          manufacturerName: 'manufacturerName',
                          manufacturerCatalogCode: 'manufacturerCatalogCode',
                          itemDescription: 'itemDescription',
                          price: '156',
                          uom: 'uom'
                      }
                  ]
              }
          ]
      };
      const expected = [
          {
              jobId: 'id-0',
              id: 'id-0',
              qty: '80',
              reqManufacturer: 'manufacturerName',
              reqManufacturerCatalogCode: 'manufacturerCatalogCode',
              resManufacturer: 'manufacturerName',
              resManufacturerCatalogCode: 'manufacturerCatalogCode',
              price: '124',
              uom: 'uom',
              matchStatus: 'Main Price',
              responseStatus: 'responseStatus',
              altItems: [
                  {
                      source: 'source',
                      identifier: 'identifier',
                      manufacturerName: 'manufacturerName',
                      manufacturerCatalogCode: 'manufacturerCatalogCode',
                      itemDescription: 'itemDescription',
                      price: '156',
                      uom: 'uom'
                  }
              ],
              alt: 1,
          },
          {
              jobId: 'id-1',
              id: 'id-1',
              qty: '80',
              reqManufacturer: 'manufacturerName',
              reqManufacturerCatalogCode: 'manufacturerCatalogCode',
              resManufacturer: 'manufacturerName',
              resManufacturerCatalogCode: 'manufacturerCatalogCode',
              price: '124',
              uom: 'uom',
              matchStatus: 'Main Price',
              responseStatus: 'responseStatus',
              altItems: [
                  {
                      source: 'source',
                      identifier: 'identifier',
                      manufacturerName: 'manufacturerName',
                      manufacturerCatalogCode: 'manufacturerCatalogCode',
                      itemDescription: 'itemDescription',
                      price: '156',
                      uom: 'uom'
                  }
              ],
              alt: 1,
          }
      ];

      beforeEach(() => {
          jobAnalysisFacade = TestBed.inject(JobAnalysisFacade);
          jobAnalysisFacade.jobs$ = of(jobsResponseMockData);
      })

      it('should set priceRequestDetailsDataSource', fakeAsync(() => {
          spyOn(component, 'getJobsByPriceRequestId').and.returnValue(Promise.resolve(jobsResponseMockData.data));

          component.ngOnInit();
          tick();

          expect(component.priceRequestDetailsDataSource).not.toBeNull();
      }));

      it('should call loadJobs on getJobsByPriceRequestId call only ones', fakeAsync(() => {
          spyOn(component, 'loadJobs').and.returnValue(Promise.resolve({data: jobsResponseMockData.data, totalCount: 2}));

          component.getJobsByPriceRequestId();
          tick(100);

          expect(component.loadJobs).toHaveBeenCalledTimes(1);
      }));

      it('should call getJobsByPriceRequestId and loadJobs call multiple times based on totalCount value', fakeAsync(() => {
          const mockData = {
              data: [],
              groupCount: 0,
              summary: null,
              totalCount: 356,
          };
          for (let i = 0; i < 100; i++) {
              mockData.data.push({
                  ...jobsResponseMockData.data[0],
                  id: 'id-' + 1
              });
          }
          expect(mockData.data.length).toBe(100);

          spyOn(component, 'loadJobs').and.returnValue(Promise.resolve({data: mockData.data, totalCount: mockData.totalCount}));

          component.getJobsByPriceRequestId();
          tick(100);

          expect(component.loadJobs).toHaveBeenCalledTimes(4);
      }));

      it('should call getJobsByPriceRequestId when jobs response data is an empty array', fakeAsync(() => {
          const jobAnalysisFacade = TestBed.inject(JobAnalysisFacade);
          jobAnalysisFacade.jobs$ = of(null);
          const getJobsByPriceRequestIdSpy = spyOn(jobAnalysisFacade, 'getJobsByPriceRequestId')

          spyOn(component, 'getJobsByPriceRequestId').and.returnValue(Promise.resolve([]));

          component.loadJobs();
          tick();

          expect(getJobsByPriceRequestIdSpy).toHaveBeenCalled()
      }));

      it('should map jobs response data', () => {
          const result = component.mapJobsResponseData(jobsResponseMockData.data);
          expect(result).toEqual(expected);
      });

      it('should loadJobs', fakeAsync(() => {
          const getJobsByPriceRequestIdSpy = spyOn(jobAnalysisFacade, 'getJobsByPriceRequestId')

          component.loadJobs();

          expect(getJobsByPriceRequestIdSpy).toHaveBeenCalledWith('0cc2ddef-cdf4-4343-bc6e-e98bf3cf6fe3', 0);
      }));

      it('should loadJobs', fakeAsync(() => {
          const translocoService = TestBed.inject(TranslocoService);
          const toastService = TestBed.inject(MepToastService);
          spyOn(translocoService, 'translateObject')
              .withArgs('jobAnalysis.jobAnalysisListGrid.loadJobsError' as any)
              .and.returnValue(<any>'Failed to load jobs');
          spyOn(toastService, 'error');
          spyOn(jobAnalysisFacade, 'getJobsByPriceRequestId');
          jobAnalysisFacade.getJobsByPriceRequestIdErrorMessage$ = of('Error');

          component.loadJobs();
          tick(100);

          expect(component.isBusy).toBeFalse();
          expect(toastService.error).toHaveBeenCalledWith('jobAnalysis.jobAnalysisListGrid.loadJobsError');
      }));
  });
});
