import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPoint, SymbolPointLevel } from '@hcworkspace/shared/estimating/symbol-points/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.services';
import { SymbolPointData, SymbolPointsOverviewComponent } from './symbol-points-overview.component';

describe('SymbolPointsOverviewComponent', () => {
  let component: SymbolPointsOverviewComponent;
  let fixture: ComponentFixture<SymbolPointsOverviewComponent>;
  let symbolPointsFacade: SymbolPointsFacade;
  let stateService: StateService;

  beforeEach(() => {
    symbolPointsFacade = MockService(SymbolPointsFacade, {
      allSymbolPoints$: of([]),
      allSelectedSymbolPointIds$: of([]),
    });

    stateService = MockService(StateService, {
      region$: of('US' as Region),
    });

    TestBed.configureTestingModule({
      imports: [
        MockModule(FormsModule),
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
      declarations: [SymbolPointsOverviewComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: SymbolPointsFacade, useValue: symbolPointsFacade },
        { provide: StateService, useValue: stateService },
      ],
    });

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

  describe('$tabs', () => {
    [
      { region: 'US' as Region, expectedTabs: [SymbolPointLevel.Default, SymbolPointLevel.Company] },
      { region: 'CA' as Region, expectedTabs: [SymbolPointLevel.Default, SymbolPointLevel.Company] },
      { region: 'UK' as Region, expectedTabs: [SymbolPointLevel.Company] },
    ].forEach(({ region, expectedTabs }) =>
      it(`should emit ${expectedTabs.join(', ')} tabs when region is ${region}`, async () => {
        stateService.region$ = of(region);

        createComponent();
        const tabs = await firstValueFrom(component.tabs$);

        expect(tabs.map((tab) => tab.id)).toEqual(expectedTabs);
      })
    );
  });

  describe('anySymbolPoints$', () => {
    it('happy', async () => {
      const allSymbolPoints$ = new BehaviorSubject<SymbolPoint[]>([]);
      symbolPointsFacade.allSymbolPoints$ = allSymbolPoints$;

      createComponent();

      expect(await firstValueFrom(component.anySymbolPoints$)).toBe(false); // no company symbols

      component.onTabChange(SymbolPointLevel.Default);
      expect(await firstValueFrom(component.anySymbolPoints$)).toBe(false); // no default symbols

      allSymbolPoints$.next([{ id: 'company1', isDefault: false }] as SymbolPoint[]);
      expect(await firstValueFrom(component.anySymbolPoints$)).toBe(false); // still no default symbols

      component.onTabChange(SymbolPointLevel.Company);
      expect(await firstValueFrom(component.anySymbolPoints$)).toBe(true); // 1 company symbol

      allSymbolPoints$.next([{ id: 'default1', isDefault: true }] as SymbolPoint[]);
      expect(await firstValueFrom(component.anySymbolPoints$)).toBe(false); // no company symbols

      component.onTabChange(SymbolPointLevel.Default);
      expect(await firstValueFrom(component.anySymbolPoints$)).toBe(true); // 1 default symbol
    });
  });

  describe('gridOptions$', () => {
    async function getArrayDataFromGridOptions<T>(gridOptions: MEPGridOptions) {
      const dataSourceStore = (gridOptions.dataSource as DataSource).store() as ArrayStore<T>;
      return await dataSourceStore.load();
    }

    it('dataSource - happy', async () => {
      symbolPointsFacade.allSymbolPoints$ = of([
        { id: 'company1', name: 'Company Switch 1', isDefault: false },
        { id: 'company2', name: 'Company Switch 2', isDefault: false },
        { id: 'company3', name: 'Company Receptacle 1', isDefault: false },
        { id: 'company4', name: 'Company Receptacle 2', isDefault: false },
        { id: 'default1', name: 'Default Switch 1', isDefault: true },
        { id: 'default2', name: 'Default Receptacle 1', isDefault: true },
      ] as SymbolPoint[]);
      symbolPointsFacade.allSelectedSymbolPointIds$ = of(['company1', 'company3', 'default1']);

      createComponent();

      // expect company data, no search text filtering
      {
        const gridOptions = await firstValueFrom(component.gridOptions$);

        const data = await getArrayDataFromGridOptions<SymbolPointData>(gridOptions);
        expect(data).toEqual([
          { id: 'company1', name: 'Company Switch 1', enabled: true },
          { id: 'company2', name: 'Company Switch 2', enabled: false },
          { id: 'company3', name: 'Company Receptacle 1', enabled: true },
          { id: 'company4', name: 'Company Receptacle 2', enabled: false },
        ]);
      }

      component.onSearchInputChange('recept');
      // expect company data, with names including "recept"
      {
        const gridOptions = await firstValueFrom(component.gridOptions$);

        const data = await getArrayDataFromGridOptions<SymbolPointData>(gridOptions);
        expect(data).toEqual([
          { id: 'company3', name: 'Company Receptacle 1', enabled: true },
          { id: 'company4', name: 'Company Receptacle 2', enabled: false },
        ]);
      }

      component.onTabChange(SymbolPointLevel.Default);
      // expect default data, with names including "recept"
      {
        const gridOptions = await firstValueFrom(component.gridOptions$);

        const data = await getArrayDataFromGridOptions<SymbolPointData>(gridOptions);
        expect(data).toEqual([{ id: 'default2', name: 'Default Receptacle 1', enabled: false }]);
      }
    });

    it('enabled column should be sorted with true values first in the ascending order', async () => {
      createComponent();
      const gridOptions = await firstValueFrom(component.gridOptions$);
      const enabledColumn = gridOptions.columns.find((column) => column.dataField === 'enabled');

      expect([true, false, true, false].sort(enabledColumn.sortingMethod)).toEqual([true, true, false, false]);
    });
  });
});
