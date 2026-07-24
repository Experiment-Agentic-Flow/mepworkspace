import { ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';

import { PriceRequestListGridComponent } from './price-request-list-grid.component';
import { EMPTY, of } from 'rxjs';
import { DxDataGridModule } from 'devextreme-angular';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { StateService } from '@hcworkspace/sxui/procurement-projects/feature';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import mockData from '../../assets/json/mockdata.json';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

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

  const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
    isCrossReferencePopUpVisible$: of(false),
    jobs$: of(null),
    getJobsByPriceRequestIdErrorMessage$: EMPTY,
  });

  const stateServiceStub = MockService(StateService, {
    applicationName: 'app-name',
    isCreateOrdersFailure$: EMPTY,
    isCreateOrdersSuccess$: EMPTY,
    isPublishItemsForDistributorPricingSuccess$: EMPTY,
    isPublishItemsForDistributorPricingFailure$: EMPTY,
    sessionToken$: EMPTY,
    userId$: EMPTY,
    isDigitalOrdersEnabled$: of(false),
    createOrders: () => {},
    publishItemsForDistributorPricing: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        DxDataGridModule,
      ],
      declarations: [PriceRequestListGridComponent, MockComponent(MEPGridComponent)],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: Router, useFactory: () => routerStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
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
          id: 'jobAnalysisLink',
          name: transloco?.translate(`jobAnalysis.jobAnalysisListGrid.jobAnalysis`),
          path: '/jobAnalysis',
        },
        {
          id: 'jobAnalysisId',
          name: idColumn.data.id,
          path: '',
        },
      ];
      expect(router.navigate).toHaveBeenCalledWith(['/jobAnalysis/priceRequestDetails'], {
        state: {
          breadCrumbs: breadCrumbs,
        },
      });
    });
  });

  const placeHolderValues = ['Start', 'End'];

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
            onValueChanged: jasmine.createSpy('onValueChanged'),
          },
        };
        if (placeholder === 'Start') {
          component.endDate = { option: jasmine.createSpy('option') };
        } else {
          component.startDate = { option: jasmine.createSpy('option') };
        }
        component.onDateFilterPreparing(event);

        const initializeEvent = { component: new Date() };
        event.editorOptions.onInitialized(initializeEvent);

        const changeEvent = {
          value: new Date(),
          component: {
            option: () => {
              return new Date();
            },
          },
        };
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

  it('should clear the filter on the grid instance', () => {
    const dxGridSpy = jasmine.createSpyObj('dxDataGridComponent', ['clearFilter']);
    dxGridSpy.instance = {
      getDataSource() {
        return {
          store: () => ({
            load: () => Promise.resolve([]),
          }),
        };
      },
    };

    component.mepGrid = {
      dxGrid: {
        instance: dxGridSpy,
      },
    } as any;

    component.ngAfterViewInit();
    expect(component.mepGrid?.dxGrid?.instance?.clearFilter).toHaveBeenCalled();
  });

  describe('Grid Configuration', () => {
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    });

    it('should set gridOptions properties', () => {
      expect(mepGrid.gridOptions.wordWrapEnabled).toBeTrue();
      expect(mepGrid.gridOptions.remoteOperations).toBeFalse();
      expect(mepGrid.gridOptions.allowColumnResizing).toBeTrue();
      expect(mepGrid.gridOptions.allowColumnReordering).toBeFalse();
      expect(mepGrid.gridOptions.rowAlternationEnabled).toBeFalse();
      expect(mepGrid.gridOptions.showBorders).toBeTrue();
      expect(mepGrid.gridOptions.showColumnLines).toBeTrue();
      expect(mepGrid.gridOptions.columnAutoWidth).toBeTrue();
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalse();
      expect(mepGrid.gridOptions.scrolling.columnRenderingMode).toEqual('standard');
      expect(mepGrid.gridOptions.scrolling.mode).toEqual('standard');
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.sorting.mode).toEqual('multiple');
      expect(mepGrid.gridOptions.paging.enabled).toBeTrue();
      expect(mepGrid.gridOptions.toolbarOptions.visible).toBeTrue();
      expect(mepGrid.gridOptions.toolbarOptions.showColumnPicker).toBeTrue();
      expect(mepGrid.gridOptions.filterRow.visible).toBeTrue();
      expect(mepGrid.gridOptions.headerFilter.visible).toBeTrue();
      expect(mepGrid.gridOptions.headerFilter.texts.ok).toEqual('jobAnalysis.jobAnalysisListGrid.apply');
      expect(mepGrid.gridOptions.noDataText).toEqual('jobAnalysis.jobAnalysisListGrid.noData');
    });

    it('should customize text for items', () => {
      const result = mepGrid.gridOptions.summary.totalItems[1].customizeText({ value: 82 });

      expect(result).toEqual('82');
    });
    it('should customize text for mainItem', () => {
      const result = mepGrid.gridOptions.summary.totalItems[2].customizeText({ value: 114 });

      expect(result).toEqual('114');
    });
    it('should customize text for altOnly', () => {
      const result = mepGrid.gridOptions.summary.totalItems[3].customizeText({ value: 125 });

      expect(result).toEqual('125');
    });
    it('should customize text for noPrice', () => {
      const result = mepGrid.gridOptions.summary.totalItems[4].customizeText({ value: 133 });

      expect(result).toEqual('133');
    });
    it('should customize text for noMatch', () => {
      const result = mepGrid.gridOptions.summary.totalItems[5].customizeText({ value: 146 });

      expect(result).toEqual('146');
    });

    it('should update the countJobs text with the number of items in the grid', () => {
      const mockEvent = <any>{
        component: {
          getDataSource() {
            return {
              items() {
                return mockData.jobAnalysisMockData;
              },
            };
          },
        },
      };

      mepGrid.gridOptions.onContentReady(mockEvent);
      fixture.detectChanges();
      const countJobsElement = fixture.debugElement.query(By.css('#countJobs')).nativeElement;
      expect(countJobsElement.innerText).toEqual('11 Jobs');
    });
  });
});
