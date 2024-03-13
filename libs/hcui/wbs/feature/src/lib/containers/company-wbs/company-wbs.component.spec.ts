import { TestBed } from '@angular/core/testing';
import { CompanyWbsComponent } from './company-wbs.component';
import { MockService } from 'ng-mocks';
import { WbsCategoryGridConfig } from './configuration/wbs-category-grid-config';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { WbsStateService, WbsReferenceData, WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { of } from 'rxjs';
import { DiscriminatorIndustry, CompanySettings, RegionalSettings } from '@hcworkspace/data-models/estimate-models';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

describe('CompanyWbsComponent', () => {
  @Component({
    selector: 'mep-wbs-category-grid',
    standalone: true,
  })
  class WbsCategoryGridComponentStub {}

  beforeEach(() => {
    const gridConfigStub = MockService(WbsCategoryGridConfig, {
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
      get featureProFixedWBS$() {
        return of([]);
      },
      get companySettings$() {
        return of([]);
      },
    };

    const wbsFacadeStub: WbsFacade = <any>{
      getRegionalWbsReferenceDataByTier() {},
      setSelectedCategory() {},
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
        { provide: WbsCategoryGridConfig, useValue: gridConfigStub },
        { provide: WbsGridColumnDefinition, useValue: MockService(WbsGridColumnDefinition) },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: WbsStateService, useFactory: () => wbsStateService },
        { provide: Router, useFactory: () => routerStub },
      ],
    })
      .overrideComponent(CompanyWbsComponent, {
        set: {
          imports: [WbsCategoryGridComponentStub],
          schemas: [CUSTOM_ELEMENTS_SCHEMA],
          providers: [
            { provide: WbsCategoryGridConfig, useValue: gridConfigStub },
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
    const wbsCategoryGridConfig: WbsCategoryGridConfig = TestBed.inject(WbsCategoryGridConfig);
    wbsCategoryGridConfig.getGridOptions = jasmine.createSpy('getGridOptions').and.returnValue(<any>{
      columns: columns,
      editing: {
        mode: 'cell',
      },
      dataSource: <any>{},
    });

    const fixture = TestBed.createComponent(CompanyWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(wbsCategoryGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.columns.length).toEqual(columns.length);
    expect(component.gridOptions.columns).toEqual(columns);
  });

  it('should filter the list by region and tier', () => {
    const wbsReferenceData = [
      <WbsReferenceData>{
        color: 'red',
        forestId: 'forestId',
        id: '1',
        industry: DiscriminatorIndustry.Electrical,
        region: 'UK',
        tier: Tier.Pro,
        treeId: 'treeId',
        treeName: 'WorkBreakdown1',
      },
      <WbsReferenceData>{
        color: 'red',
        forestId: 'forestId',
        id: '3',
        industry: DiscriminatorIndustry.Mechanical,
        region: 'UK',
        tier: Tier.Pro,
        treeId: 'treeId',
        treeName: 'WorkBreakdown2',
      },
    ];
    const region = 'UK';
    const companySettings: CompanySettings = <any>{
      region: region,
    };

    const wbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(of(companySettings));
    spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(true));

    const wbsFacade = TestBed.inject(WbsFacade);
    spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTier').and.returnValue(of(wbsReferenceData));

    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'translate').and.returnValues('Phase', 'Area');

    const fixture = TestBed.createComponent(CompanyWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const wbsList: { id: string; name: string; treeName: string; industry: DiscriminatorIndustry }[] = [
      {
        id: '3',
        name: 'Area',
        treeName: 'WorkBreakdown2',
        industry: DiscriminatorIndustry.Mechanical,
      },
      {
        id: '1',
        name: 'Phase',
        treeName: 'WorkBreakdown1',
        industry: DiscriminatorIndustry.Electrical,
      },
    ];

    expect(component.gridOptions).toBeDefined();
    expect(component.wbsList).toEqual(wbsList);
    expect(component.gridOptions.dataSource).toBeDefined();
    expect(wbsFacade.getRegionalWbsReferenceDataByTier).toHaveBeenCalledWith(region, Tier.Pro);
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
    ];

    const sortedList: { id: string; name: string; treeName: string; industry: DiscriminatorIndustry }[] = [
      {
        id: '2',
        name: 'WorkBreakdown1',
        treeName: 'wbs1',
        industry: DiscriminatorIndustry.Electrical,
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

  describe('openSelectedCategory', () => {
    it('should call setSelectedCategory', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const setSelectedCategorySpy = spyOn(wbsFacade, 'setSelectedCategory');

      const fixture = TestBed.createComponent(CompanyWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const selectedCategory = { id: '1', name: 'Area', treeName: 'wbs3' };
      component.openSelectedCategory(selectedCategory);

      expect(setSelectedCategorySpy).toHaveBeenCalledWith(selectedCategory);
    });

    it('should navigate to the tags page when a category is selected', () => {
      const routerStub = TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigate');

      const fixture = TestBed.createComponent(CompanyWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const selectedCategory = { id: '1', name: 'Area', treeName: 'wbs3' };
      component.openSelectedCategory(selectedCategory);

      expect(routeSpy).toHaveBeenCalledWith(['/mycontent/companywbs/', selectedCategory.name]);
    });
  });
});
