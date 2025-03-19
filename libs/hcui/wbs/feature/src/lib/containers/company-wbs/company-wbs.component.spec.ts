import { TestBed } from '@angular/core/testing';
import { CompanyWbsComponent } from './company-wbs.component';
import { MockService } from 'ng-mocks';
import { CompanyCategoryGridConfig } from './configuration/company-category-grid-config';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { WbsStateService, WbsFacade, WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { DiscriminatorIndustry, CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CommonModule } from '@angular/common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('CompanyWbsComponent', () => {
  @Component({
    selector: 'mep-wbs-category-grid',
    standalone: true,
  })
  class WbsCategoryGridComponentStub {}
  const featureFlagsApiStub = MockService(FeatureFlagsApi,{
    getFlagStatus: () => signal(false),
  });
  beforeEach(() => {
    const gridConfigStub = MockService(CompanyCategoryGridConfig, {
      getGridOptions: () =>
        (<any>{
          columns: [],
          editing: {
            mode: 'cell',
          },
          dataSource: <any>{},
        }) as MEPGridOptions,
    });

    const wbsStateService: WbsStateService = <any>{
      get companySettings$() {
        return of([]);
      },
    };

    const wbsFacadeStub: WbsFacade = <any>{
      setSelectedCategory() {},
      getCompanyCategoriesWithoutTier() {},
    };

    const routerStub: Router = <any>{
      navigate() {},
    };
    const routes: Routes = [{ path: 'mycontent/companywbs/Area', component: <any>{} }];

    TestBed.configureTestingModule({
      imports: [
        CompanyWbsComponent,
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
        { provide: CompanyCategoryGridConfig, useValue: gridConfigStub },
        { provide: WbsGridColumnDefinition, useValue: MockService(WbsGridColumnDefinition) },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: WbsStateService, useFactory: () => wbsStateService },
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
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
      ],
    })
      .overrideComponent(CompanyWbsComponent, {
        set: {
          imports: [WbsCategoryGridComponentStub, CommonModule],
          schemas: [CUSTOM_ELEMENTS_SCHEMA],
          providers: [
            { provide: CompanyCategoryGridConfig, useValue: gridConfigStub },
            { provide: WbsGridColumnDefinition, useValue: MockService(WbsGridColumnDefinition) },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CompanyWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should set the grid options', () => {
    const region = 'US';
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
    const companyCategories = [
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId1',
        name: 'WorkBreakdown1',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId2',
        name: 'WorkBreakdown2',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
    ];
    const companySettings: CompanySettings = <any>{
      region: region,
    };

    const companyCategoryGridConfig: CompanyCategoryGridConfig = TestBed.inject(CompanyCategoryGridConfig);
    companyCategoryGridConfig.getGridOptions = jest.fn().mockReturnValue(<any>{
      columns: columns,
      editing: {
        mode: 'cell',
      },
      dataSource: <any>{},
    });

    const wbsStateService = TestBed.inject(WbsStateService);
    jest.spyOn(wbsStateService, 'companySettings$', 'get').mockReturnValue(of(companySettings));

    const wbsFacade = TestBed.inject(WbsFacade);
    jest.spyOn(wbsFacade, 'getCompanyCategoriesWithoutTier').mockReturnValue(of(companyCategories));

    const fixture = TestBed.createComponent(CompanyWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(companyCategoryGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.columns.length).toEqual(columns.length);
    expect(component.gridOptions.columns).toEqual(columns);
  });

  it('should translate the wbs info message on the page', () => {
    jest.useFakeTimers();
    const wbsFacade = TestBed.inject(WbsFacade);
    jest.spyOn(wbsFacade, 'getCompanyCategoriesWithoutTier').mockReturnValue(of([]));
    const translocoService = TestBed.inject(TranslocoService);
    const wbsInfoMessage = 'Info message';
    jest.spyOn(translocoService, 'translate').mockReturnValue(wbsInfoMessage);
    const fixture = TestBed.createComponent(CompanyWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    jest.runAllTimers();

    expect(translocoService.translate).toHaveBeenCalledWith('wbs.wbsInfoMessage.companyWbsInfo');
    expect(component.wbsInfoMessage).toBe(wbsInfoMessage);
  });

  it('should sort wbs list by name and industry', () => {
    const component = TestBed.createComponent(CompanyWbsComponent).componentInstance;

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

  it('should remove hvac wbs from list when hvac is disabled', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    const region = 'UK';
    const companyCategories = [
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId1',
        name: 'WorkBreakdown1',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId2',
        name: 'WorkBreakdown2',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId3',
        name: 'WorkBreakdown3',
        industry: DiscriminatorIndustry.HVAC,
        region: region,
      },
    ];
    const companySettings: CompanySettings = <any>{
      region: region,
    };

    const wbsStateService = TestBed.inject(WbsStateService);
    jest.spyOn(wbsStateService, 'companySettings$', 'get').mockReturnValue(of(companySettings));
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));

    const wbsFacade = TestBed.inject(WbsFacade);
    jest.spyOn(wbsFacade, 'getCompanyCategoriesWithoutTier').mockReturnValue(of(companyCategories));

    const transloco = TestBed.inject(TranslocoService);
    jest
      .spyOn(transloco, 'translate')
      .mockReturnValueOnce('Phase')
      .mockReturnValueOnce('Area')
      .mockReturnValueOnce('Area');

    const fixture = TestBed.createComponent(CompanyWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const wbsList: { id: string; name: string; treeName: string; forestId: string; industry: DiscriminatorIndustry }[] =
      [
        {
          id: companyCategories[1].id,
          forestId: companyCategories[1].forestId,
          name: 'Area',
          treeName: companyCategories[1].name,
          industry: companyCategories[1].industry,
        },
        {
          id: companyCategories[2].id,
          forestId: companyCategories[2].forestId,
          name: 'Area',
          treeName: companyCategories[2].name,
          industry: companyCategories[2].industry,
        },
        {
          id: companyCategories[0].id,
          forestId: companyCategories[0].forestId,
          name: 'Phase',
          treeName: companyCategories[0].name,
          industry: companyCategories[0].industry,
        },
      ];

    expect(component.gridOptions).toBeDefined();
    expect(component.wbsList).toEqual(wbsList);
    expect(component.gridOptions.dataSource).toBeDefined();
  });

  it('should call getCompanyCategoriesWithoutTier and filter the list by region', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    const region = 'UK';
    const companyCategories = [
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId1',
        name: 'WorkBreakdown1',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId2',
        name: 'WorkBreakdown2',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId3',
        name: 'WorkBreakdown3',
        industry: DiscriminatorIndustry.HVAC,
        region: region,
      },
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId0',
        name: 'WorkBreakdown',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
    ];
    const companySettings: CompanySettings = <any>{
      region: region,
    };

    const wbsStateService = TestBed.inject(WbsStateService);
    jest.spyOn(wbsStateService, 'companySettings$', 'get').mockReturnValue(of(companySettings));
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));

    const wbsFacade = TestBed.inject(WbsFacade);
    jest.spyOn(wbsFacade, 'getCompanyCategoriesWithoutTier').mockReturnValue(of(companyCategories));

    const transloco = TestBed.inject(TranslocoService);
    jest
      .spyOn(transloco, 'translate')
      .mockReturnValueOnce('Phase')
      .mockReturnValueOnce('Area')
      .mockReturnValueOnce('System')
      .mockReturnValueOnce('Work Breakdown');

    const fixture = TestBed.createComponent(CompanyWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const wbsList: { id: string; name: string; treeName: string; forestId: string; industry: DiscriminatorIndustry }[] =
      [
        {
          id: companyCategories[1].id,
          forestId: companyCategories[1].forestId,
          name: 'Area',
          treeName: companyCategories[1].name,
          industry: companyCategories[1].industry,
        },
        {
          id: companyCategories[0].id,
          forestId: companyCategories[0].forestId,
          name: 'Phase',
          treeName: companyCategories[0].name,
          industry: companyCategories[0].industry,
        },
        {
          id: companyCategories[2].id,
          forestId: companyCategories[2].forestId,
          name: 'System',
          treeName: companyCategories[2].name,
          industry: companyCategories[2].industry,
        },
        {
          id: companyCategories[3].id,
          forestId: companyCategories[3].forestId,
          name: 'Work Breakdown',
          treeName: companyCategories[3].name,
          industry: companyCategories[3].industry,
        },
      ];

    expect(component.gridOptions).toBeDefined();
    expect(component.wbsList).toEqual(wbsList);
    expect(component.gridOptions.dataSource).toBeDefined();
    expect(wbsFacade.getCompanyCategoriesWithoutTier).toHaveBeenCalledWith(region, [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
      DiscriminatorIndustry.HVAC,
    ]);
  });

  describe('openSelectedCategory', () => {
    it('should call setSelectedCategory', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const setSelectedCategorySpy = jest.spyOn(wbsFacade, 'setSelectedCategory');

      const fixture = TestBed.createComponent(CompanyWbsComponent);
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

      const fixture = TestBed.createComponent(CompanyWbsComponent);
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

      expect(routeSpy).toHaveBeenCalledWith(['/mycontent/companywbs/', selectedCategory.name]);
    });
  });
});
