import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPoint, SymbolPointLevel } from '@hcworkspace/shared/estimating/symbol-points/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.services';
import { SymbolPointsOverviewComponent } from './symbol-points-overview.component';

describe('SymbolPointsOverviewComponent', () => {
  let component: SymbolPointsOverviewComponent;
  let fixture: ComponentFixture<SymbolPointsOverviewComponent>;
  let symbolPointsFacade: SymbolPointsFacade;
  let stateService: StateService;

  @Component({ selector: 'mep-point-style-viewer', template: '' })
  class PointStyleViewerStubComponent {
    @Input() circleStyle: string = '';
    @Input() symbolPointId: string = '';
    @Input() fill: string = '';
    @Input() strokeColor: string = '';
    @Input() strokeWidth: number = 0;
    @Input() radius: number = 0;
    @Input() height = 44;
    @Input() width = 44;
  }

  beforeEach(async () => {
    symbolPointsFacade = MockService(SymbolPointsFacade, {
      allSymbolPoints$: EMPTY,
      selectedCompanySymbolPointIds$: EMPTY,
      selectedCompanyDefaultSymbolPointIds$: EMPTY,
    });

    stateService = MockService(StateService, {
      region$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoLocaleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
      ],
      // MockComponent(PointStyleViewerStubComponent), doesn't work
      declarations: [SymbolPointsOverviewComponent, PointStyleViewerStubComponent],
      providers: [
        { provide: SymbolPointsFacade, useValue: symbolPointsFacade },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();

    // reset created component so that the one from a previous test is not used accidentally
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(SymbolPointsOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('constructor', () => {
    ['US', 'CA'].forEach((region) => {
      it(`should set the correct tabs for ${region} region`, () => {
        stateService.region$ = of(region as Region);

        createComponent();

        expect(component.tabs).toEqual([
          {
            id: SymbolPointLevel.Default,
            label: 'symbolPoints.defaultSymbols',
          },
          {
            id: SymbolPointLevel.Company,
            label: 'symbolPoints.companySymbols',
          },
        ]);
      });
    });

    it(`should set the correct tabs when region is not defined`, () => {
      stateService.region$ = of(undefined);

      createComponent();

      expect(component.tabs).toEqual([
        {
          id: SymbolPointLevel.Company,
          label: 'symbolPoints.companySymbols',
        },
      ]);
    });

    it(`should set the correct tabs when region is not US or CA`, () => {
      stateService.region$ = of('UK' as Region);

      createComponent();

      expect(component.tabs).toEqual([
        {
          id: SymbolPointLevel.Company,
          label: 'symbolPoints.companySymbols',
        },
      ]);
    });

    it('should set the correct active tab', () => {
      createComponent();

      expect(component.activeTab).toBe(SymbolPointLevel.Company);
    });

    it('should set the correct data source', () => {
      const allSymbolPoints: SymbolPoint[] = [
        { id: '1', name: 'test1', isDefault: false } as SymbolPoint,
        { id: '2', name: 'test2', isDefault: true } as SymbolPoint,
        { id: '3', name: 'test3', isDefault: false } as SymbolPoint,
      ];

      symbolPointsFacade.allSymbolPoints$ = of(allSymbolPoints);
      createComponent();

      expect(component.dataSource).toBeTruthy();
      component.dataSource.load();
      expect(component.dataSource.items()).toEqual([allSymbolPoints[0], allSymbolPoints[2]]);
    });

    it('should set the correct selected symbol point ids', () => {
      symbolPointsFacade.selectedCompanySymbolPointIds$ = of(['1', '2']);
      createComponent();

      expect(component.selectedSymbolPointIds).toEqual(['1', '2']);
    });

    it('should set the correct disabled apply button', () => {
      createComponent();

      expect(component.disabledApplyButton).toBe(true);
    });

    it('should set the correct disabled apply button when there are symbol points', () => {
      const allSymbolPoints: SymbolPoint[] = [
        { id: '1', name: 'test1', isDefault: true } as SymbolPoint,
        { id: '2', name: 'test2', isDefault: false } as SymbolPoint,
        { id: '3', name: 'test3', isDefault: true } as SymbolPoint,
      ];

      symbolPointsFacade.allSymbolPoints$ = of(allSymbolPoints);
      createComponent();

      expect(component.disabledApplyButton).toBe(false);
    });

    it('should set the correct disabled apply button when there are no symbol points', () => {
      const allSymbolPoints: SymbolPoint[] = [];

      symbolPointsFacade.allSymbolPoints$ = of(allSymbolPoints);
      createComponent();

      expect(component.disabledApplyButton).toBe(true);
    });

    it('should set the correct disabled apply button when there are no symbol points for the active tab ', () => {
      const allSymbolPoints: SymbolPoint[] = [{ id: '2', name: 'test2', isDefault: true } as SymbolPoint];

      symbolPointsFacade.allSymbolPoints$ = of(allSymbolPoints);
      createComponent();

      expect(component.disabledApplyButton).toBe(true);
    });

    it('should sort the symbol points by name', () => {
      const allSymbolPoints: SymbolPoint[] = [
        { id: '2', name: 'test2', isDefault: true } as SymbolPoint,
        { id: '1', name: 'test3', isDefault: false } as SymbolPoint,
        { id: '1', name: 'test4', isDefault: false } as SymbolPoint,
        { id: '3', name: 'test1', isDefault: false } as SymbolPoint,
      ];

      symbolPointsFacade.allSymbolPoints$ = of(allSymbolPoints);
      createComponent();

      expect(component.dataSource).toBeTruthy();
      component.dataSource.load();
      expect(component.dataSource.items()).toEqual([allSymbolPoints[3], allSymbolPoints[1], allSymbolPoints[2]]);
    });

    it('should sort the symbol points by name when name is not defined for second item', () => {
      const allSymbolPoints: SymbolPoint[] = [
        { id: '2', name: 'test2', isDefault: false } as SymbolPoint,
        { id: '1', isDefault: false } as SymbolPoint,
        { id: '3', name: 'test3', isDefault: false } as SymbolPoint,
      ];

      symbolPointsFacade.allSymbolPoints$ = of(allSymbolPoints);
      createComponent();

      expect(component.dataSource).toBeTruthy();
      component.dataSource.load();
      expect(component.dataSource.items()).toEqual([allSymbolPoints[0], allSymbolPoints[2], allSymbolPoints[1]]);
    });

    it('should sort the symbol points by name when name is not defined for first item', () => {
      const allSymbolPoints: SymbolPoint[] = [
        { id: '1', isDefault: false } as SymbolPoint,
        { id: '2', name: 'test2', isDefault: false } as SymbolPoint,
      ];

      symbolPointsFacade.allSymbolPoints$ = of(allSymbolPoints);
      createComponent();

      expect(component.dataSource).toBeTruthy();
      component.dataSource.load();
      expect(component.dataSource.items()).toEqual([allSymbolPoints[1], allSymbolPoints[0]]);
    });
  });

  describe('SymbolPointLevel', () => {
    it('should have the correct values', () => {
      createComponent();
      expect(component.SymbolPointLevel.Default).toBe('Default');
      expect(component.SymbolPointLevel.Company).toBe('Company');
    });
  });

  describe('onTabChange', () => {
    it('should set the correct active tab', () => {
      createComponent();

      component.onTabChange({ id: SymbolPointLevel.Company, label: 'test' });

      expect(component.activeTab).toBe(SymbolPointLevel.Company);
    });

    it('should set the correct data source for Default Symbols tab', () => {
      const allSymbolPoints: SymbolPoint[] = [
        { id: '1', name: 'test1', isDefault: true } as SymbolPoint,
        { id: '2', name: 'test2', isDefault: false } as SymbolPoint,
        { id: '3', name: 'test3', isDefault: true } as SymbolPoint,
      ];

      symbolPointsFacade.selectedCompanyDefaultSymbolPointIds$ = of(['3']);
      symbolPointsFacade.allSymbolPoints$ = of(allSymbolPoints);

      createComponent();

      component.onTabChange({ id: SymbolPointLevel.Default, label: 'test' });

      expect(component.dataSource).toBeTruthy();
      component.dataSource.load();
      expect(component.dataSource.items()).toEqual([allSymbolPoints[0], allSymbolPoints[2]]);
      expect(component.selectedSymbolPointIds).toEqual(['3']);
    });

    it('should set the correct data source for Company Symbols tab', () => {
      const allSymbolPoints: SymbolPoint[] = [
        { id: '1', name: 'test1', isDefault: true } as SymbolPoint,
        { id: '2', name: 'test2', isDefault: false } as SymbolPoint,
        { id: '3', name: 'test3', isDefault: true } as SymbolPoint,
      ];

      symbolPointsFacade.selectedCompanySymbolPointIds$ = of(['2']);
      symbolPointsFacade.allSymbolPoints$ = of(allSymbolPoints);

      createComponent();

      component.onTabChange({ id: SymbolPointLevel.Company, label: 'test' });

      expect(component.dataSource).toBeTruthy();
      component.dataSource.load();
      expect(component.dataSource.items()).toEqual([allSymbolPoints[1]]);
      expect(component.selectedSymbolPointIds).toEqual(['2']);
    });
  });

  describe('onUpdateSymbolPoints', () => {
    [SymbolPointLevel.Default, SymbolPointLevel.Company].forEach((symbolPointLevel) => {
      it(`should call saveCompanySelectedSymbolPointIds with correct parameters for ${symbolPointLevel} Symbols tab`, () => {
        jest.spyOn(symbolPointsFacade, 'saveCompanySelectedSymbolPointIds');

        createComponent();
        component.activeTab = symbolPointLevel;

        component.onUpdateSymbolPoints(['1', '2']);

        expect(symbolPointsFacade.saveCompanySelectedSymbolPointIds).toHaveBeenCalledWith(
          ['1', '2'],
          symbolPointLevel === SymbolPointLevel.Default
        );
      });
    });
  });
});
