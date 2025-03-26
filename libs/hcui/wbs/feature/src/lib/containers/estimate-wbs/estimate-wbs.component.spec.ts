import { TestBed } from '@angular/core/testing';
import { EstimateWbsComponent } from './estimate-wbs.component';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';
import { EstimateCategoryGridConfig } from './configuration/estimate-category-grid-config';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';

describe('EstimateWbsComponent', () => {
  @Component({
    selector: 'mep-estimate-category-grid',
    standalone: true,
  })
  class WbsCategoryGridComponentStub {}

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

    const wbsStateService: WbsStateService = <any>{
      estimateWbsTreeList$: of([]),
      estimateIndustry$: of({}),
    };

    const routerStub: Router = <any>{
      navigate() {},
    };
    const routes: Routes = [{ path: 'estimatewbs/Area', component: <any>{} }];

    TestBed.configureTestingModule({
      imports: [
        EstimateWbsComponent,
        WbsCategoryGridComponentStub,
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
        { provide: WbsStateService, useFactory: () => wbsStateService },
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

    const stateServiceStub: WbsStateService = TestBed.inject(WbsStateService);
    stateServiceStub.estimateWbsTreeList$ = of(<any>[{ id: '1', name: 'Area', treeName: 'wbs3', forestId: 'f1' }]);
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
        industry: DiscriminatorIndustry.Electrical,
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
        industry: DiscriminatorIndustry.Electrical,
      };
      component.openSelectedCategory(selectedCategory);

      expect(routeSpy).toHaveBeenCalledWith(['/estimatewbs/', selectedCategory.name]);
    });

    it('should sort wbs list by name and industry', () => {
      const component = TestBed.createComponent(EstimateWbsComponent).componentInstance;

      const list: { id: string; name: string; treeName: string; industry: DiscriminatorIndustry }[] = [
        {
          id: '1',
          name: 'WorkBreakdown1',
          treeName: 'wbs3',
          industry: DiscriminatorIndustry.Mechanical,
        },
        {
          id: '2',
          name: 'WorkBreakdown1',
          treeName: 'wbs1',
          industry: DiscriminatorIndustry.Electrical,
        },
        {
          id: '3',
          name: 'WorkBreakdown2',
          treeName: 'wbs2',
          industry: DiscriminatorIndustry.Electrical,
        },
        {
          id: '4',
          name: 'WorkBreakdown1',
          treeName: 'wbs4',
          industry: DiscriminatorIndustry.HVAC,
        },
      ];

      const sortedList: { id: string; name: string; treeName: string; industry: DiscriminatorIndustry }[] = [
        {
          id: '2',
          name: 'WorkBreakdown1',
          treeName: 'wbs1',
          industry: DiscriminatorIndustry.Electrical,
        },
        {
          id: '4',
          name: 'WorkBreakdown1',
          treeName: 'wbs4',
          industry: DiscriminatorIndustry.HVAC,
        },
        {
          id: '1',
          name: 'WorkBreakdown1',
          treeName: 'wbs3',
          industry: DiscriminatorIndustry.Mechanical,
        },
        {
          id: '3',
          name: 'WorkBreakdown2',
          treeName: 'wbs2',
          industry: DiscriminatorIndustry.Electrical,
        },
      ];

      component.sortWbsByNameAndIndustry(list);

      expect(list).toEqual(sortedList);
    });
  });
});
