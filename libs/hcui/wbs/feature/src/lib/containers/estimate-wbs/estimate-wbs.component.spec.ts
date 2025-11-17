import { TestBed } from '@angular/core/testing';
import { EstimateWbsComponent } from './estimate-wbs.component';
import { Component, CUSTOM_ELEMENTS_SCHEMA, Input, signal } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';
import { EstimateCategoryGridConfig } from './configuration/estimate-category-grid-config';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-wbs-category-grid',
  template: '',
  standalone: true,
})
class WbsCategoryGridComponentStub {
  @Input() gridOptions: MEPGridOptions;
  @Input() onRowClick: (data: any) => void;
}

describe('EstimateWbsComponent', () => {
  let hcuiEstimatesApi: HcuiEstimatesApi;
  let estimateApi: EstimatesApi;

  beforeEach(() => {
    const gridConfigStub = MockService(EstimateCategoryGridConfig, {
      getGridOptions: () =>
        (<any>{
          columns: [],
          editing: {
            mode: 'cell',
          },
          dataSource: <any>{},
        }) as MEPGridOptions,
    });

    const wbsFacadeStub: WbsFacade = <any>{
      setSelectedCategory() {},
      customerForestId$: of('forestId'),
    };

    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      estimateWbsTreeList$: of([{ id: '1', name: 'Area', color: '#363545' }]),
    });

    estimateApi = MockService(EstimatesApi, {
      selectedEstimateIndustry: signal(Industry.Electrical),
    });

    const routerStub: Router = <any>{
      navigate() {},
    };
    const routes: Routes = [{ path: 'estimatewbs/Area', component: <any>{} }];

    TestBed.configureTestingModule({
      imports: [
        EstimateWbsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule.withRoutes(routes),
      ],
      providers: [
        { provide: EstimateCategoryGridConfig, useValue: gridConfigStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        { provide: EstimatesApi, useValue: estimateApi },
        { provide: WbsGridColumnDefinition, useValue: MockService(WbsGridColumnDefinition) },
        { provide: Router, useFactory: () => routerStub },
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
            selectTranslate: () => {
              return new BehaviorSubject('abc');
            },
          },
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: 'wbs',
          },
          multi: true,
        },
      ],
    })
      .overrideComponent(EstimateWbsComponent, {
        set: {
          imports: [WbsCategoryGridComponentStub, CommonModule],
          schemas: [CUSTOM_ELEMENTS_SCHEMA],
          providers: [
            { provide: EstimateCategoryGridConfig, useValue: gridConfigStub },
            { provide: WbsGridColumnDefinition, useValue: MockService(WbsGridColumnDefinition) },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should set the grid options', () => {
    const columns = [
      {
        dataField: 'name_test',
        caption: 'caption',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: false,
        allowFiltering: false,
      },
      {
        dataField: 'industry_test',
        caption: 'caption',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: false,
        allowFiltering: false,
      },
    ];
    const estimateCategoryGridConfig: EstimateCategoryGridConfig = TestBed.inject(EstimateCategoryGridConfig);
    estimateCategoryGridConfig.getGridOptions = jest.fn().mockReturnValue(<any>{
      columns: columns,
      editing: {
        mode: 'cell',
      },
      dataSource: <any>{},
    });

    const hcuiEstimatesApiInstance: HcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApiInstance.estimateWbsTreeList$ = of(<any>[{ id: '1', name: 'Area', color: '#363545' }]);
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerForestId$ = of('id1234');

    const fixture = TestBed.createComponent(EstimateWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(estimateCategoryGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.columns.length).toEqual(columns.length);
    expect(component.gridOptions.columns).toEqual(columns);
  });

  describe('wbsInfoMessage', () => {
    it('should split the translation of wbs info message for displaying a bold part on the page', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const boldPart = 'Bold My Content > Work Breakdown';
      const fullText = `Make changes via ${boldPart}.`;

      jest.spyOn(translocoService, 'translate').mockImplementation((key, params) => {
        if (key === 'wbs.wbsInfoMessage.estimateWbsInfoBoldPart') {
          return boldPart;
        }
        if (key === 'wbs.wbsInfoMessage.estimateWbsInfo' && params?.boldPart === boldPart) {
          return fullText;
        }
        return '';
      });
      const fixture = TestBed.createComponent(EstimateWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.wbsInfoMessageBoldPart).toBe(boldPart);
      expect(translocoService.translate).toHaveBeenCalledWith('wbs.wbsInfoMessage.estimateWbsInfoBoldPart');
      expect(translocoService.translate).toHaveBeenCalledWith('wbs.wbsInfoMessage.estimateWbsInfo', { boldPart });
      expect(component.wbsInfoMessage).toBe('Make changes via ');
      expect(component.wbsInfoMessageBoldPart).toBe(boldPart);
      expect(component.wbsInfoMessageSuffix).toBe('.');
    });

    it('should apply bold-text for the bold part of the wbs info message', () => {
      const fixture = TestBed.createComponent(EstimateWbsComponent);
      fixture.detectChanges();

      const h4Element = fixture.debugElement.query(By.css('#wbsInfoMessage'));
      const boldPart = h4Element.query(By.css('b'));
      expect(boldPart).toBeTruthy();

      const boldPartElement = boldPart.nativeElement;
      const fontWeight = window.getComputedStyle(boldPartElement).fontWeight;
      expect(fontWeight).toBe('bold');
    });
  });

  describe('openSelectedCategory ', () => {
    it('should call setSelectedCategory', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const setSelectedCategorySpy = jest.spyOn(wbsFacade, 'setSelectedCategory');

      const fixture = TestBed.createComponent(EstimateWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const selectedCategory = {
        id: '1',
        name: 'Area',
        treeName: 'wbs3',
        forestId: 'f1',
        industry: Industry.Electrical,
      };
      component.openSelectedCategory(selectedCategory);

      expect(setSelectedCategorySpy).toHaveBeenCalledWith(selectedCategory);
    });

    it('should navigate to the tags page when a category is selected', () => {
      const routerStub = TestBed.inject(Router);
      const routeSpy = jest.spyOn(routerStub, 'navigate');

      const fixture = TestBed.createComponent(EstimateWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const selectedCategory = {
        id: '1',
        name: 'Area',
        treeName: 'wbs3',
        forestId: 'f1',
        industry: Industry.Electrical,
      };
      component.openSelectedCategory(selectedCategory);

      expect(routeSpy).toHaveBeenCalledWith(['/estimatewbs/', selectedCategory.name]);
    });

    it('should sort wbs list by name and industry', () => {
      const component = TestBed.createComponent(EstimateWbsComponent).componentInstance;

      const list: { id: string; name: string; treeName: string; industry: Industry }[] = [
        {
          id: '1',
          name: 'WorkBreakdown1',
          treeName: 'wbs3',
          industry: Industry.Mechanical,
        },
        {
          id: '2',
          name: 'WorkBreakdown1',
          treeName: 'wbs1',
          industry: Industry.Electrical,
        },
        {
          id: '3',
          name: 'WorkBreakdown2',
          treeName: 'wbs2',
          industry: Industry.Electrical,
        },
        {
          id: '4',
          name: 'WorkBreakdown1',
          treeName: 'wbs4',
          industry: Industry.HVAC,
        },
      ];

      const sortedList: { id: string; name: string; treeName: string; industry: Industry }[] = [
        {
          id: '2',
          name: 'WorkBreakdown1',
          treeName: 'wbs1',
          industry: Industry.Electrical,
        },
        {
          id: '4',
          name: 'WorkBreakdown1',
          treeName: 'wbs4',
          industry: Industry.HVAC,
        },
        {
          id: '1',
          name: 'WorkBreakdown1',
          treeName: 'wbs3',
          industry: Industry.Mechanical,
        },
        {
          id: '3',
          name: 'WorkBreakdown2',
          treeName: 'wbs2',
          industry: Industry.Electrical,
        },
      ];

      component.sortWbsByNameAndIndustry(list);

      expect(list).toEqual(sortedList);
    });
  });
});
