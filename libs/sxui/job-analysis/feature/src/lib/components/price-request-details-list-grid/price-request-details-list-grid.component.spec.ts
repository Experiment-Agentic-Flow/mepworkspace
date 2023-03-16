import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PriceRequestDetailsListGridComponent } from './price-request-details-list-grid.component';
import { EMPTY } from 'rxjs';
import { MockService } from 'ng-mocks';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { using } from 'jasmine-test-cases';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxTreeListComponent } from 'devextreme-angular';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import mockData from './../../assets/json/mockdata.json';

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

  beforeEach(async () => {
    const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
      openCrossReferencePopUp: () => { },
      closeCrossReferencePopUp: () => { },
      crossReferencePopUpData$: EMPTY,
    })
    await TestBed.configureTestingModule({
      declarations: [PriceRequestDetailsListGridComponent],
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
    component = fixture.componentInstance;
    component.priceRequestDetailsDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: mockData.priceRequestDetailMockData,
      }),
      requireTotalCount: true,
    });
    fixture.componentInstance.dataGrid = {} as DxTreeListComponent;
    fixture.componentInstance.dataGrid.instance = <any>instance;
    fixture.detectChanges();
  });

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
    using.cases(1, 0).it('should apply the styles', fakeAsync((value) => {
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
    }));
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
});
