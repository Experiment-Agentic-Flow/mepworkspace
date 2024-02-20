import { TestBed } from '@angular/core/testing';
import { CompanyWbsComponent } from './company-wbs.component';
import { MockService } from 'ng-mocks';
import { WbsCategoryGridConfig } from './configuration/wbs-category-grid-config';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EMPTY, of } from 'rxjs';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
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

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureProFixedWBS$() {
        return EMPTY;
      },
    };

    const applicationSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      get region$() {
        return EMPTY;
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
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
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
      const featureProFixedWBS = true;
      const tier = Tier.Pro;

      spyOnProperty(TestBed.inject(ApplicationSettingsFacade), 'region$').and.returnValue(of(region));
      spyOnProperty(TestBed.inject(LicenseFacade), 'featureProFixedWBS$').and.returnValue(of(featureProFixedWBS));
      spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTier').and.returnValue(of(wbsReferenceData));
      const fixture = TestBed.createComponent(CompanyWbsComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.gridOptions).toBeDefined();
      expect(component.wbsList).toEqual(wbsReferenceData);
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
