import { Catalog, ContentItem, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { AssemblyDetailsComponent } from './assembly-details.component';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import * as dialog from 'devextreme/ui/dialog';
import { of } from 'rxjs';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultAddToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AccordionComponent } from '@hcworkspace/hcui/shared/ui';

const originalCustomDialog = dialog.custom;

describe('AssemblyDetailsComponent', () => {
  let component: AssemblyDetailsComponent;
  let fixture: ComponentFixture<AssemblyDetailsComponent>;

  const assemblyItemsGridConfigurationStub = <AssemblyItemsGridDefinition>{
    itemDescription: { dataField: 'itemDescription' },
    sizeString: { dataField: 'sizeString' },
    quantity: { dataField: 'quantity' },
    total: { dataField: 'total' },
  };

  beforeEach(async () => {
    (dialog as any).custom = originalCustomDialog;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [AssemblyDetailsComponent, MockComponent(MEPGridComponent), MockComponent(AccordionComponent)],
      providers: [
        { provide: AssemblyItemsGridDefinition, useFactory: () => assemblyItemsGridConfigurationStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    component.deselectRow = of(false);

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should leave the assembly details storage key undefined when a user Id is NOT configured', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    component.deselectRow = of(false);
    fixture.detectChanges();

    expect(component.assemblyDetailsStorageKey).toEqual(undefined);
  });

  it('should build the assembly details storage key when a user Id is configured', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    component.userId = 'test-user-id';
    component.deselectRow = of(false);
    fixture.detectChanges();

    expect(component.assemblyDetailsStorageKey).toEqual('assembly-details-accordion-test-user-id');
  });

  it('should set grid columns', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    component.deselectRow = of(false);
    fixture.detectChanges();

    expect(component.gridOptions.columns).toBeTruthy();
    expect(component.gridOptions.columns.length).toBe(4);
    expect(component.gridOptions.columns[0].dataField).toEqual('itemDescription');
    expect(component.gridOptions.columns[1].dataField).toEqual('sizeString');
    expect(component.gridOptions.columns[2].dataField).toEqual('quantity');
    expect(component.gridOptions.columns[3].dataField).toEqual('total');
  });

  it('should configure gridOptions', () => {
    const translocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate').and.callFake((key) => {
      if (key === 'estimateTakeoff.addItem.noAssemblyItems') {
        return <any>'No assembly items found.';
      }

      return <any>'';
    });
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    component.deselectRow = of(false);
    fixture.detectChanges();

    expect(component.gridOptions.editing.mode).toEqual('cell');
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.noDataText).toEqual('No assembly items found.');
    expect(component.gridOptions.keyExpr).toEqual('id');
    expect(component.gridOptions.selection.showRowSelector).toEqual(true);
    expect(component.gridOptions.repaintChangesOnly).toEqual(true);
  });

  it('ngOnChanges should set the gridOptions dataSource', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    component.deselectRow = of(false);
    fixture.detectChanges();

    expect(component.assemblyItems).toBeUndefined();

    const inputAssemblyItems = [
      <ContentItem>{
        catalog: Catalog.Assemblies,
        itemDescription: 'test1',
        quantity: 1,
      },
      <ContentItem>{
        catalog: Catalog.Assemblies,
        itemDescription: 'test2',
        quantity: 2,
      },
    ];
    const newChanges: SimpleChanges = {
      assemblyItems: {
        currentValue: inputAssemblyItems,
        firstChange: null,
        previousValue: undefined,
        isFirstChange: () => false,
      },
    };

    component.ngOnChanges(newChanges);

    expect(component.gridOptions.dataSource).toEqual(inputAssemblyItems);
  });

  it('should recalculate the assembly item total as the the overall assembly quantity is changed', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    component.assemblyQuantity = 0;
    component.assemblyItems = [];
    component.deselectRow = of(false);
    fixture.detectChanges();
    component.assemblyItems = <any>[
      { itemDescription: 'item-a', quantity: 10 },
      { itemDescription: 'item-a', quantity: 20 },
    ];
    component.ngOnChanges({
      assemblyItems: new SimpleChange([], component.assemblyItems, true),
    });

    component.assemblyQuantity = 2;
    component.ngOnChanges({
      assemblyQuantity: new SimpleChange(0, component.assemblyQuantity, true),
    });
    const calculateTotal = component.gridOptions.columns.find((c) => c.dataField === 'total').calculateCellValue;

    const rowTotals = [];
    (component.gridOptions.dataSource as []).forEach((assemblyItemRow) => {
      rowTotals.push(calculateTotal(assemblyItemRow));
    });

    expect(rowTotals[0]).toEqual(20);
    expect(rowTotals[1]).toEqual(40);
  });

  it('should calculate the assembly item total as 0 whne there is no assembly quantity defined', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    component.assemblyQuantity = 0;
    component.assemblyItems = [];
    component.deselectRow = of(false);
    fixture.detectChanges();
    component.assemblyItems = <any>[
      { itemDescription: 'item-a', quantity: 10 },
      { itemDescription: 'item-a', quantity: 20 },
    ];
    component.ngOnChanges({
      assemblyItems: new SimpleChange([], component.assemblyItems, true),
    });

    const calculateTotal = component.gridOptions.columns.find((c) => c.dataField === 'total').calculateCellValue;

    const rowTotals = [];
    (component.gridOptions.dataSource as []).forEach((assemblyItemRow) => {
      rowTotals.push(calculateTotal(assemblyItemRow));
    });

    expect(rowTotals[0]).toEqual(0);
    expect(rowTotals[1]).toEqual(0);
  });

  [undefined, { assemblyItems: undefined }].forEach((testCase) => {
    it(`ngOnChanges should not
     the gridOptions dataSource when the "changes" are undefined`, () => {
      fixture = TestBed.createComponent(AssemblyDetailsComponent);
      component = fixture.componentInstance;
      component.assemblyItems = undefined;
      component.deselectRow = of(false);
      fixture.detectChanges();
      component.ngOnChanges(testCase);

      expect(component.gridOptions.dataSource).toEqual([]);
      expect(component.assemblyItems).toBeUndefined();
    });
  });

  describe('customize assemblies', () => {
    it('should emit an assembly changed event when a item is updated', () => {
      fixture = TestBed.createComponent(AssemblyDetailsComponent);
      component = fixture.componentInstance;
      component.assemblyItems = undefined;
      component.deselectRow = of(false);

      const spyItemChanged = spyOn(component.assemblyItemChanged, 'emit');

      const rowUpdateArgs = {
        newData: { quantity: 10 },
        oldData: { quantity: 20 },
        data: { id: '1', quantity: 123, quantityManuallyChanged: false },
      };
      component.deselectRow = of(false);

      fixture.detectChanges();

      component.onRowUpdated(rowUpdateArgs);

      expect(spyItemChanged).toHaveBeenCalledWith(rowUpdateArgs.data);
      expect(rowUpdateArgs.data.quantityManuallyChanged).toEqual(true);
    });

    describe('add assembly', () => {
      it('should display the add assembly button in the toolbar when customize assembly option is enabled', () => {
        fixture = TestBed.createComponent(AssemblyDetailsComponent);
        component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        component.deselectRow = of(false);
        fixture.detectChanges();

        expect(component.gridOptions.toolbarOptions.items).toEqual(
          jasmine.arrayContaining([jasmine.objectContaining({ ...defaultAddToolbarItem })])
        );
      });

      it('should NOT display the add assembly button in the toolbar when customize assembly option is disabled', () => {
        fixture = TestBed.createComponent(AssemblyDetailsComponent);
        component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = false;
        component.deselectRow = of(false);
        fixture.detectChanges();

        expect(component.gridOptions.toolbarOptions.items).not.toEqual(
          jasmine.arrayContaining([jasmine.objectContaining({ ...defaultAddToolbarItem })])
        );
      });

      it('should provide a translated tooltip for the add assembly button', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine.createSpy('translate').and.callThrough();
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.callFake((key) => (key === 'estimateTakeoff.addItem.addAssemblyItem' ? 'translated' : ''));

        fixture = TestBed.createComponent(AssemblyDetailsComponent);
        component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        component.deselectRow = of(false);
        fixture.detectChanges();

        expect(component.gridOptions.toolbarOptions.items).toEqual(
          jasmine.arrayContaining([jasmine.objectContaining({ tooltipText: 'translated' })])
        );
      });

      it('should emit an add assembly event when the add assembly button is clicked', () => {
        fixture = TestBed.createComponent(AssemblyDetailsComponent);
        component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        const addAssemblyClickedSpy = spyOn(component.addAssemblyItemClicked, 'emit');
        component.deselectRow = of(false);
        fixture.detectChanges();

        const configuredAddAction = component.gridOptions.toolbarOptions.items.find(
          (item) => item.template === 'addAction'
        );
        configuredAddAction.itemClicked(undefined);

        expect(addAssemblyClickedSpy).toHaveBeenCalled();
      });
    });

    describe('delete assembly', () => {
      it('should be disabled if no rows are selected', () => {
        const fixture = TestBed.createComponent(AssemblyDetailsComponent);
        const component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        component.gridOptions.dataSource = <any>[{}, {}];
        component.deselectRow = of(false);
        fixture.detectChanges();

        let expected;
        component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
        component.gridOptions.onSelectionChanged({ selectedRowsData: [] });

        expect(expected).toBeTruthy();
      });

      it('should  enable if grid row selected while list has more than one item', () => {
        const fixture = TestBed.createComponent(AssemblyDetailsComponent);
        const component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        component.gridOptions.dataSource = <any>[{}, {}];
        component.deselectRow = of(false);

        fixture.detectChanges();

        let expected;
        component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
        component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

        expect(expected).toBeFalsy();
      });

      it('should  NOT enable if grid row selected while list has only one item', () => {
        const fixture = TestBed.createComponent(AssemblyDetailsComponent);
        const component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        component.gridOptions.dataSource = <any>[{}];
        component.deselectRow = of(false);

        fixture.detectChanges();

        let expected;
        component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
        component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

        expect(expected).toBeTruthy();
      });

      it('should provide a translated tooltip of deleteAssemblyItem while list has more than one item and one is selected', () => {
        const fixture = TestBed.createComponent(AssemblyDetailsComponent);
        const component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        component.gridOptions.dataSource = <any>[{}, {}];
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate');
        component.deselectRow = of(false);

        fixture.detectChanges();

        component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
        component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

        expect(translateSpy).toHaveBeenCalledWith('estimateTakeoff.addItem.deleteAssemblyItem');
      });

      it('should provide a translated tooltip of selectRowToDelete while list has more than one item and no row is selected', () => {
        const fixture = TestBed.createComponent(AssemblyDetailsComponent);
        const component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        component.gridOptions.dataSource = <any>[{}, {}];
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate');
        component.deselectRow = of(false);

        fixture.detectChanges();

        component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
        component.gridOptions.onSelectionChanged({ selectedRowsData: [] });

        expect(translateSpy).toHaveBeenCalledWith('estimateTakeoff.addItem.selectRowToDelete');
      });

      it('should provide a translated tooltip of listCannotBeEmpty while list has only one item and any row is selected', () => {
        const fixture = TestBed.createComponent(AssemblyDetailsComponent);
        const component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        component.gridOptions.dataSource = <any>[{}];
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate');
        component.deselectRow = of(false);

        fixture.detectChanges();

        component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe();
        component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

        expect(translateSpy).toHaveBeenCalledWith('estimateTakeoff.addItem.listCannotBeEmpty');
      });

      it('should call deleteAssembly() on the delete assembly button click', () => {
        const fixture = TestBed.createComponent(AssemblyDetailsComponent);
        const component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        component.gridOptions.dataSource = <any>[{}, {}];
        component.deselectRow = of(false);

        fixture.detectChanges();

        component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });
        spyOn(component, 'deleteAssembly');
        component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

        expect(component.deleteAssembly).toHaveBeenCalledWith({ id: '1' });
      });
    });

    it('should call deleteAssembly and deselect row on confirming delete action', fakeAsync(() => {
      const fixture = TestBed.createComponent(AssemblyDetailsComponent);
      const component = fixture.componentInstance;
      component.isCustomizeAssemblyEnabled = true;
      component.gridOptions.dataSource = <any>[{}, {}];
      const spyDeleteAssemblyItemClicked = spyOn(component.deleteAssemblyItemClicked, 'emit');
      component.deselectRow = of(false);

      fixture.detectChanges();
      (dialog as any).custom = jasmine.createSpy("custom").and.callFake(() => customPopupTrueDialogResultSub);
      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
      const deselectSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

      component.deleteAssembly({ id: '1' } as EstimateLineItem);
      tick();

      expect(spyDeleteAssemblyItemClicked).toHaveBeenCalledWith({ id: '1' } as EstimateLineItem);
      expect(deselectSpy).toHaveBeenCalledTimes(1);
    }));

    it('should return false when press Cancel button on delete confirmation', () => {
      const fixture = TestBed.createComponent(AssemblyDetailsComponent);
      const component = fixture.componentInstance;
      component.isCustomizeAssemblyEnabled = true;
      component.gridOptions.dataSource = <any>[{}, {}];
      component.deselectRow = of(false);

      fixture.detectChanges();
      const dxCustomDialogSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));

      component.deleteAssembly({ id: '1' } as EstimateLineItem);

      const cancelButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[0].onClick({});
      expect(cancelButtonResult).toBeFalsy();
    });

    it('should return true when press Delete button on delete confirmation', () => {
      const fixture = TestBed.createComponent(AssemblyDetailsComponent);
      const component = fixture.componentInstance;
      component.isCustomizeAssemblyEnabled = true;
      component.gridOptions.dataSource = <any>[{}, {}];
      component.deselectRow = of(false);

      fixture.detectChanges();
      const dxCustomDialogSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));

      component.deleteAssembly({ id: '1' } as EstimateLineItem);

      const okButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[1].onClick({});
      expect(okButtonResult).toBeTruthy();
    });
  });

  it('should deselect the row when deselectRow is configured and emits true', () => {
    const fixture = TestBed.createComponent(AssemblyDetailsComponent);
    const component = fixture.componentInstance;
    component.isCustomizeAssemblyEnabled = true;
    component.gridOptions.dataSource = <any>[{}, {}];
    component.deselectRow = of(true);
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).toHaveBeenCalledTimes(1);
  });

  it('should NOT deselect the row when deselectRow is not configured', () => {
    const fixture = TestBed.createComponent(AssemblyDetailsComponent);
    const component = fixture.componentInstance;
    component.isCustomizeAssemblyEnabled = true;
    component.gridOptions.dataSource = <any>[{}, {}];
    component.deselectRow = undefined
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).not.toHaveBeenCalled();
  });
});

const customPopupTrueDialogResultSub = <any>{
  show() {
    return Promise.resolve(true);
  },
};
