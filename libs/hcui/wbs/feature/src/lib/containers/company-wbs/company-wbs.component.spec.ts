import { TestBed } from '@angular/core/testing';
import { CompanyWbsComponent } from './company-wbs.component';
import { MockService } from 'ng-mocks';
import { WbsCategoryGridConfig } from './configuration/wbs-category-grid-config';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { WbsStateService, WbsReferenceData, WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { of } from 'rxjs';
import { DiscriminatorIndustry, CompanySettings, RegionalSettings } from '@hcworkspace/data-models/estimate-models';
import { Tier } from '@hcworkspace/hcui/wbs/model';
describe('CompanyWbsComponent', () => {
  @Component({
    selector: 'mep-wbs-category-grid',
    standalone: true,
  })
  class WbsCategoryGridComponentStub { }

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
      getRegionalWbsReferenceDataByTier() { },
    };

    TestBed.configureTestingModule({
      imports: [CompanyWbsComponent, WbsCategoryGridComponentStub],
      providers: [
        { provide: WbsCategoryGridConfig, useValue: gridConfigStub },
        { provide: WbsGridColumnDefinition, useValue: MockService(WbsGridColumnDefinition) },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: WbsStateService, useFactory: () => wbsStateService },
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
          },
        },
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

  describe('ngOnInit', () => {
    it('ngOnInit() should set the grid options', () => {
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

    it('ngOnInit() should filter the list by region and tier', () => {
      const wbsReferenceData = [
        <WbsReferenceData>{
          color: 'red',
          forestId: 'forestId',
          id: 'id',
          industry: DiscriminatorIndustry.Electrical,
          region: 'UK',
          tier: Tier.Pro,
          treeId: 'treeId',
          treeName: 'WorkBreakdown',
        },
        <WbsReferenceData>{
          color: 'red',
          forestId: 'forestId',
          id: 'id',
          industry: DiscriminatorIndustry.Mechanical,
          region: 'UK',
          tier: Tier.Pro,
          treeId: 'treeId',
          treeName: 'WorkBreakdown1',
        },
      ];

      const wbsFacade = TestBed.inject(WbsFacade);

      const region = 'US';
      const tier = Tier.Pro;
      const featureProFixedWBS = true;
      const companySettings: CompanySettings =  {
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        tenant: '',
        regionSettings: new RegionalSettings,
        isEditMode: false,
        selectedIndustries: []
      };

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);

      spyOnProperty(TestBed.inject(WbsStateService), 'companySettings$').and.returnValue(of(companySettings));
      spyOnProperty(TestBed.inject(WbsStateService), 'featureProFixedWBS$').and.returnValue(of(featureProFixedWBS));
      spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTier').and.returnValue(of(wbsReferenceData));
      const fixture = TestBed.createComponent(CompanyWbsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      const wbsList: { id: string; name: string; industry: DiscriminatorIndustry }[] = wbsReferenceData.map((wbs) => ({
        id: wbs.id,
        name: wbs.treeName,
        industry: wbs.industry as DiscriminatorIndustry
      }));

      expect(component.gridOptions).toBeDefined();
      expect(component.wbsList).toEqual(wbsList);
      expect(component.gridOptions.dataSource).toBeDefined();
      expect(wbsFacade.getRegionalWbsReferenceDataByTier).toHaveBeenCalledWith(region, tier);
    });
  });

  it('should sort WbsReferenceData list by name and industry', () => {
    const component = TestBed.createComponent(CompanyWbsComponent).componentInstance;

    const list: WbsReferenceData[] = [
      {
        color: 'red',
        forestId: 'forestId',
        id: 'id',
        treeName: 'WorkBreakdown1',
        industry: DiscriminatorIndustry.Mechanical,
        region: 'UK',
        tier: Tier.Pro,
        treeId: 'treeId',
      },
      {
        color: 'red',
        forestId: 'forestId',
        id: 'id',
        treeName: 'WorkBreakdown1',
        industry: DiscriminatorIndustry.Electrical,
        region: 'UK',
        tier: Tier.Pro,
        treeId: 'treeId',
      },
      {
        color: 'red',
        forestId: 'forestId',
        id: 'id',
        treeName: 'WorkBreakdown2',
        industry: DiscriminatorIndustry.Electrical,
        region: 'UK',
        tier: Tier.Pro,
        treeId: 'treeId',
      },
    ];

    const sortedList: WbsReferenceData[] = [
      {
        color: 'red',
        forestId: 'forestId',
        id: 'id',
        treeName: 'WorkBreakdown1',
        industry: DiscriminatorIndustry.Electrical,
        region: 'UK',
        tier: Tier.Pro,
        treeId: 'treeId',
      },
      {
        color: 'red',
        forestId: 'forestId',
        id: 'id',
        treeName: 'WorkBreakdown1',
        industry: DiscriminatorIndustry.Mechanical,
        region: 'UK',
        tier: Tier.Pro,
        treeId: 'treeId',
      },
      {
        color: 'red',
        forestId: 'forestId',
        id: 'id',
        treeName: 'WorkBreakdown2',
        industry: DiscriminatorIndustry.Electrical,
        region: 'UK',
        tier: Tier.Pro,
        treeId: 'treeId',
      },
    ];

    component.sortWbsByNameAndIndustry(list);

    expect(list).toEqual(sortedList);
  });
});
