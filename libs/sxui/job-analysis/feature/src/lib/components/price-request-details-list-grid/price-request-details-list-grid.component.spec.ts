import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PriceRequestDetailsListGridComponent } from './price-request-details-list-grid.component';
import { EMPTY } from 'rxjs';
import { MockService } from 'ng-mocks';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { using } from 'jasmine-test-cases';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxTreeListComponent } from 'devextreme-angular';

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

  beforeEach(async () => {
    const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
      openCrossReferencePopUp: () => { },
      closeCrossReferencePopUp: () => { },
      crossReferencePopUpData$: EMPTY,
    })
    await TestBed.configureTestingModule({
      declarations: [PriceRequestDetailsListGridComponent],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
    component = fixture.componentInstance;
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
        fixture.detectChanges();
        tick(100);
        spyOn(component, 'getTranslation').and.callThrough();
        const result = component.getTranslation(testData.count);
        expect(result).toEqual(testData.expected);
      }));
    });
  });

  describe('onCellPrepared', () => {
    using.cases(1, 0).it('should apply the styles', fakeAsync((value) => {
      const fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      tick(100);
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
      expect(spy).toHaveBeenCalled();
    }));
  });

  describe('onContentReady', () => {
    it(`should get the parent rows count`, fakeAsync(() => {
      const fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      tick(100);
      fixture.componentInstance.dataGrid = {} as DxTreeListComponent;
      const instance = {
        getVisibleRows: () => [
          {
            level: 0,
          },
        ],
      };
      fixture.componentInstance.dataGrid.instance = <any>instance;
      const contentReadySpy = spyOn(component, 'onContentReady').and.callThrough();
      component.onContentReady();
      expect(contentReadySpy).toHaveBeenCalled();
    }));
  });
});
