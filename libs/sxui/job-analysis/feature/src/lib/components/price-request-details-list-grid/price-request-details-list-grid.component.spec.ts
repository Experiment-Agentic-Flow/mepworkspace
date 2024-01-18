import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { PriceRequestDetailsListGridComponent } from './price-request-details-list-grid.component';
import { DxTreeListComponent } from 'devextreme-angular';
import { of } from 'rxjs';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { using } from 'jasmine-test-cases';
import { AltCellTemplateComponent } from './templates/alt-cell-template.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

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
});
