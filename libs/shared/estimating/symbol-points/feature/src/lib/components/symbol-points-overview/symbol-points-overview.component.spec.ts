import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPoint, SymbolPointLevel } from '@hcworkspace/shared/estimating/symbol-points/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.services';
import { SymbolPointData, SymbolPointsOverviewComponent } from './symbol-points-overview.component';

describe('SymbolPointsOverviewComponent', () => {
  let component: SymbolPointsOverviewComponent;
  let fixture: ComponentFixture<SymbolPointsOverviewComponent>;
  let symbolPointsFacade: SymbolPointsFacade;
  let stateService: StateService;
  let mepDialogService: MepDialogService;

  beforeEach(() => {
    mepDialogService = MockService(MepDialogService);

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
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [SymbolPointsOverviewComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: MepDialogService, useValue: mepDialogService },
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

    it('gridOptions.selection.selectionValueChanged() method should call its handler', async () => {
      createComponent();
      jest.spyOn(component, 'onHeaderCheckboxSelectionValueChanged').mockImplementation(() => {});

      const gridOptions = await firstValueFrom(component.gridOptions$);

      gridOptions.selection.selectionValueChanged({ value: false });
      expect(component.onHeaderCheckboxSelectionValueChanged).toHaveBeenCalledWith({ value: false });
    });

    it('gridOptions.onSelectionChanged method should call its handler', async () => {
      createComponent();

      jest.spyOn(component, 'onRowSelectionChanged').mockImplementation(() => {});

      const gridOptions = await firstValueFrom(component.gridOptions$);

      gridOptions.onSelectionChanged({ selectedRowKeys: [] } as any);
      expect(component.onRowSelectionChanged).toHaveBeenCalledWith({ selectedRowKeys: [] });
    });
  });

  describe('deleteSymbolPoints', () => {
    it('should not display confirmation modal window if are not selected symbol point', () => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

      createComponent();
      component.mepGrid = {
        dxGrid: {
          instance: {
            getSelectedRowKeys: jest.fn().mockReturnValue([]),
          },
        },
      } as any;
      component.deleteSymbolPoints();

      expect(mepDialogService.customDialog).not.toHaveBeenCalled();
    });

    it('should display confirmation modal window if are selected symbol point', () => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

      createComponent();

      component.mepGrid = {
        dxGrid: {
          instance: {
            getSelectedRowKeys: jest.fn().mockReturnValue([{ id: 'id_1' }, { id: 'id_2' }]),
          },
        },
      } as any;

      component.deleteSymbolPoints();

      expect(mepDialogService.customDialog).toHaveBeenCalledWith({
        dialogHeight: 'auto',
        dialogMinHeight: '120px',
        dialogWidth: '480px',
        isCloseDisabled: false,
        message: 'symbolPoints.deleteSymbolPointsConfirmationMessage',
        primaryButtonText: 'symbolPoints.deleteSymbols',
        secondaryButtonText: 'symbolPoints.cancelButton',
        title: 'symbolPoints.deleteSymbols',
        useInnerHTML: true,
        wrapperClass: 'delete-symbol-points-dialog',
      });
    });

    it('should delete selected symbol points', () => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      jest.spyOn(symbolPointsFacade, 'deleteCompanySymbolPoints');

      createComponent();

      component.mepGrid = {
        dxGrid: {
          instance: {
            getSelectedRowKeys: jest.fn().mockReturnValue([{ id: 'id_1' }, { id: 'id_2' }]),
            deselectAll: jest.fn(),
          },
        },
      } as any;

      component.deleteSymbolPoints();

      expect(symbolPointsFacade.deleteCompanySymbolPoints).toHaveBeenCalledWith(['id_1', 'id_2']);
      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });

  describe('onHeaderCheckboxSelectionValueChanged', () => {
    it('should select all rows when selectAllChecked is true', () => {
      createComponent();

      component.mepGrid = {
        dxGrid: {
          instance: {
            selectAll: jest.fn(),
            deselectAll: jest.fn(),
          },
        },
      } as any;

      component.onHeaderCheckboxSelectionValueChanged({ value: true });

      expect(component.mepGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    });

    it('should deselect all rows when selectAllChecked is false', () => {
      createComponent();

      component.mepGrid = {
        dxGrid: {
          instance: {
            selectAll: jest.fn(),
            deselectAll: jest.fn(),
          },
        },
      } as any;

      component.onHeaderCheckboxSelectionValueChanged({ value: false });

      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });

  describe('onRowSelectionChanged', () => {
    it('should disable delete button when no row is selected', () => {
      createComponent();

      component.disableDeleteButton$.next(false);

      component.onRowSelectionChanged({ selectedRowKeys: [] });

      expect(component.disableDeleteButton$.value).toBe(true);
    });

    it('should enable delete button when at least one row is selected', () => {
      createComponent();

      component.disableDeleteButton$.next(true);

      component.onRowSelectionChanged({ selectedRowKeys: [{ id: 'id_1' }] });

      expect(component.disableDeleteButton$.value).toBe(false);
    });
  });
});
