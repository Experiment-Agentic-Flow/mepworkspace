import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
import saveAs from 'file-saver';
import { BomGridComponent } from './bom-grid.component';

jest.mock('devextreme/excel_exporter', () => ({
	exportDataGrid: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('file-saver', () => ({
	__esModule: true,
	default: jest.fn(),
}));

const workbookMock = {
	addWorksheet: jest.fn().mockReturnValue({ name: 'Sheet1' }),
	csv: {
		writeBuffer: jest.fn().mockResolvedValue(new Uint8Array([1, 2, 3])),
	},
};

jest.mock('exceljs', () => ({
	Workbook: jest.fn().mockImplementation(() => workbookMock),
}));

describe('BomGridComponent', () => {
	let fixture: ComponentFixture<BomGridComponent>;
	let component: BomGridComponent;

	const createGridInstanceMock = () => ({
		showColumnChooser: jest.fn(),
		hideColumnChooser: jest.fn(),
		state: jest.fn(),
		repaint: jest.fn(),
	});

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [BomGridComponent],
			providers: [
				{
					provide: TranslocoService,
					useValue: {
						translate: (key: string, params?: { count?: string }) => {
							if (key === 'viewer3D.summary.count') {
								return `Count: ${params?.count ?? '0'}`;
							}

							if (key === 'viewer3D.summary.selected') {
								return `${params?.count ?? '0'} selected`;
							}

							return key;
						},
					},
				},
			],
		})
			.overrideComponent(BomGridComponent, {
				set: {
					template: '<div></div>',
				},
			})
			.compileComponents();

		fixture = TestBed.createComponent(BomGridComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	afterEach(() => {
		jest.clearAllMocks();
		document.body.innerHTML = '';
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should configure local storage state storing', () => {
		expect(component.stateStoring).toEqual({
			type: 'localStorage',
			enabled: true,
			storageKey: 'dataGridStorage',
		});
	});

	it('should format weight and length values', () => {
		expect(component.formatWeight(1250.5)).toBe('1,250.50 lb');
		expect(component.formatLength(9)).toBe('9.00 ft');
		expect(component.formatWeight(undefined)).toBe('-');
		expect(component.formatLength(undefined)).toBe('-');
	});

	it('should emit grid option changed event', () => {
		const event = { fullName: 'columns[0].visible' } as DxDataGridTypes.OptionChangedEvent;
		const emitSpy = jest.spyOn(component.gridOptionChanged, 'emit');

		component.onGridOptionChanged(event);

		expect(emitSpy).toHaveBeenCalledWith(event);
	});

	it('should show and wire column chooser close button', fakeAsync(() => {
		const gridInstance = createGridInstanceMock();
		(component as any).dataGrid = { instance: gridInstance };

		const popup = document.createElement('div');
		popup.className = 'dx-overlay-content';
		const wrapper = document.createElement('div');
		wrapper.className = 'dx-popup-wrapper';
		const closeButton = document.createElement('button');
		closeButton.className = 'dx-popup-title-close';
		popup.appendChild(closeButton);
		wrapper.appendChild(popup);
		document.body.appendChild(wrapper);

		component.toggleColumnChooser();

		expect(gridInstance.showColumnChooser).toHaveBeenCalled();

		tick(100);

		expect(closeButton.textContent).toBe('X');
		expect(closeButton.getAttribute('aria-label')).toBe('Close column chooser');

		closeButton.click();
		expect(gridInstance.hideColumnChooser).toHaveBeenCalled();
	}));

	it('should safely return when toggling chooser without grid instance', () => {
		(component as any).dataGrid = undefined;

		expect(() => component.toggleColumnChooser()).not.toThrow();
	});

	it('should safely return when popup does not exist while wiring close button', fakeAsync(() => {
		const gridInstance = createGridInstanceMock();
		(component as any).dataGrid = { instance: gridInstance };

		component.toggleColumnChooser();
		tick(100);

		expect(gridInstance.showColumnChooser).toHaveBeenCalled();
	}));

	it('should safely return when close button does not exist in popup', fakeAsync(() => {
		const gridInstance = createGridInstanceMock();
		(component as any).dataGrid = { instance: gridInstance };

		const popup = document.createElement('div');
		popup.className = 'dx-overlay-content';
		const wrapper = document.createElement('div');
		wrapper.className = 'dx-popup-wrapper';
		wrapper.appendChild(popup);
		document.body.appendChild(wrapper);

		component.toggleColumnChooser();
		tick(100);

		expect(gridInstance.hideColumnChooser).not.toHaveBeenCalled();
	}));

	it('should keep close button click behavior when toggle is called repeatedly', fakeAsync(() => {
		const gridInstance = createGridInstanceMock();
		(component as any).dataGrid = { instance: gridInstance };

		const popup = document.createElement('div');
		popup.className = 'dx-overlay-content';
		const wrapper = document.createElement('div');
		wrapper.className = 'dx-popup-wrapper';
		const closeButton = document.createElement('button');
		closeButton.className = 'dx-popup-title-close';
		popup.appendChild(closeButton);
		wrapper.appendChild(popup);
		document.body.appendChild(wrapper);

		component.toggleColumnChooser();
		tick(100);
		component.toggleColumnChooser();
		tick(100);

		closeButton.click();
		expect(gridInstance.hideColumnChooser).toHaveBeenCalledTimes(1);
	}));

	it('should clear existing column chooser wiring timeout before scheduling a new one', () => {
		const gridInstance = createGridInstanceMock();
		(component as any).dataGrid = { instance: gridInstance };
		(component as any).closeButtonWiringTimeoutId = 123;
		const clearSpy = jest.spyOn(window, 'clearTimeout');

		component.toggleColumnChooser();

		expect(clearSpy).toHaveBeenCalledWith(123);
		clearSpy.mockRestore();
	});

	it('should get and apply grid state through grid instance', () => {
		const gridState = { columns: [{ dataField: 'name', visible: true }] };
		const gridInstance = createGridInstanceMock();
		gridInstance.state.mockReturnValue(gridState);
		(component as any).dataGrid = { instance: gridInstance };

		expect(component.getGridState()).toEqual(gridState);

		const nextState = { columns: [{ dataField: 'name', visible: false }] };
		component.applyGridState(nextState);
		expect(gridInstance.state).toHaveBeenCalledWith(nextState);

		component.applyGridState(null);
		expect(gridInstance.state).toHaveBeenCalledTimes(2);
	});

	it('should hide column chooser through grid instance', () => {
		const gridInstance = createGridInstanceMock();
		(component as any).dataGrid = { instance: gridInstance };

		component.hideColumnChooser();

		expect(gridInstance.hideColumnChooser).toHaveBeenCalled();
	});

	it('should safely handle state and hide calls without grid instance', () => {
		(component as any).dataGrid = undefined;

		expect(component.getGridState()).toBeUndefined();
		expect(() => component.applyGridState({ columns: [] })).not.toThrow();
		expect(() => component.hideColumnChooser()).not.toThrow();
	});

	it('should export grid data as csv', fakeAsync(() => {
		const gridInstance = createGridInstanceMock();
		(component as any).dataGrid = { instance: gridInstance };

		component.onExportGrid();
		tick();
		tick();

		expect(exportDataGrid).toHaveBeenCalledWith(
			expect.objectContaining({
				component: gridInstance,
				worksheet: expect.anything(),
				autoFilterEnabled: true,
			})
		);
		expect(workbookMock.addWorksheet).toHaveBeenCalled();
		expect(workbookMock.csv.writeBuffer).toHaveBeenCalled();
		expect(saveAs).toHaveBeenCalledWith(
			expect.any(Blob),
			expect.stringMatching(/^bom-export-\d{4}-\d{2}-\d{2}\.csv$/)
		);
	}));

	it('should not export csv when grid instance is missing', () => {
		(component as any).dataGrid = undefined;

		component.onExportGrid();

		expect(exportDataGrid).not.toHaveBeenCalled();
	});

	it('should schedule group panel close buttons for group-related option changes', () => {
		const scheduleSpy = jest.spyOn(component as any, 'scheduleGroupPanelCloseButtons');

		component.onGridOptionChanged({
			fullName: 'columns[0].groupIndex',
		} as DxDataGridTypes.OptionChangedEvent);

		expect(scheduleSpy).toHaveBeenCalledTimes(1);

		component.onGridOptionChanged({ name: 'columns' } as DxDataGridTypes.OptionChangedEvent);
		component.onGridOptionChanged({ name: 'grouping' } as DxDataGridTypes.OptionChangedEvent);

		expect(scheduleSpy).toHaveBeenCalledTimes(3);
	});

	it('should not schedule group panel close buttons for unrelated option changes', () => {
		const scheduleSpy = jest.spyOn(component as any, 'scheduleGroupPanelCloseButtons');

		component.onGridOptionChanged({
			fullName: 'columns[0].visible',
			name: 'editing',
		} as DxDataGridTypes.OptionChangedEvent);

		expect(scheduleSpy).not.toHaveBeenCalled();
	});

	it('should add close button to group panel item and ungroup column on click', () => {
		const scopeRoot = document.createElement('div');
		scopeRoot.className = 'fabui-side-panel-resizable';

		const gridContainer = document.createElement('div');
		scopeRoot.appendChild(gridContainer);

		const groupItem = document.createElement('div');
		groupItem.className = 'dx-group-panel-item';
		scopeRoot.appendChild(groupItem);
		document.body.appendChild(scopeRoot);

		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleColumns: jest.fn().mockReturnValue([
				{ groupIndex: 0, dataField: 'category', caption: 'Category' },
			]),
			columnOption: jest.fn(),
		};

		(component as any).gridContainer = { nativeElement: gridContainer };
		(component as any).dataGrid = { instance: gridInstance };

		(component as any).addGroupPanelCloseButtons();

		const closeBtn = groupItem.querySelector('.group-panel-close-btn') as HTMLElement | null;
		expect(closeBtn).toBeTruthy();

		closeBtn?.click();

		expect(gridInstance.columnOption).toHaveBeenCalledWith('category', 'groupIndex', -1);
	});

	it('should not create duplicate group-panel close buttons on repeated calls', () => {
		const scopeRoot = document.createElement('div');
		scopeRoot.className = 'fabui-side-panel-resizable';
		const gridContainer = document.createElement('div');
		scopeRoot.appendChild(gridContainer);
		const groupItem = document.createElement('div');
		groupItem.className = 'dx-group-panel-item';
		scopeRoot.appendChild(groupItem);
		document.body.appendChild(scopeRoot);

		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleColumns: jest.fn().mockReturnValue([{ groupIndex: 0, dataField: 'category' }]),
			columnOption: jest.fn(),
		};

		(component as any).gridContainer = { nativeElement: gridContainer };
		(component as any).dataGrid = { instance: gridInstance };

		(component as any).addGroupPanelCloseButtons();
		(component as any).addGroupPanelCloseButtons();

		expect(groupItem.querySelectorAll('.group-panel-close-btn')).toHaveLength(1);
	});

	it('should no-op when adding group panel close buttons without grid instance', () => {
		(component as any).dataGrid = undefined;

		expect(() => (component as any).addGroupPanelCloseButtons()).not.toThrow();
	});

	it('should no-op when adding group panel close buttons without scope root', () => {
		(component as any).dataGrid = { instance: createGridInstanceMock() };
		(component as any).gridContainer = undefined;

		expect(() => (component as any).addGroupPanelCloseButtons()).not.toThrow();
	});

	it('should not ungroup when clicking outside close button', () => {
		const scopeRoot = document.createElement('div');
		scopeRoot.className = 'fabui-side-panel-resizable';
		const gridContainer = document.createElement('div');
		scopeRoot.appendChild(gridContainer);
		const groupItem = document.createElement('div');
		groupItem.className = 'dx-group-panel-item';
		groupItem.textContent = 'Category';
		scopeRoot.appendChild(groupItem);
		document.body.appendChild(scopeRoot);

		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleColumns: jest.fn().mockReturnValue([{ groupIndex: 0, dataField: 'category' }]),
			columnOption: jest.fn(),
		};

		(component as any).gridContainer = { nativeElement: gridContainer };
		(component as any).dataGrid = { instance: gridInstance };
		(component as any).addGroupPanelCloseButtons();

		groupItem.dispatchEvent(new MouseEvent('click', { bubbles: true }));

		expect(gridInstance.columnOption).not.toHaveBeenCalled();
	});

	it('should no-op ungroup when clicked item is not found in panel items', () => {
		const scopeRoot = document.createElement('div');
		scopeRoot.className = 'fabui-side-panel-resizable';
		const gridContainer = document.createElement('div');
		scopeRoot.appendChild(gridContainer);
		document.body.appendChild(scopeRoot);

		const outsideItem = document.createElement('div');
		outsideItem.className = 'dx-group-panel-item';

		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleColumns: jest.fn().mockReturnValue([{ groupIndex: 0, dataField: 'category' }]),
			columnOption: jest.fn(),
		};

		(component as any).gridContainer = { nativeElement: gridContainer };
		(component as any).dataGrid = { instance: gridInstance };

		(component as any).ungroupColumnForItem(outsideItem, scopeRoot);

		expect(gridInstance.columnOption).not.toHaveBeenCalled();
	});

	it('should no-op ungroup when grouped column has no dataField', () => {
		const scopeRoot = document.createElement('div');
		scopeRoot.className = 'fabui-side-panel-resizable';
		const gridContainer = document.createElement('div');
		scopeRoot.appendChild(gridContainer);
		const groupItem = document.createElement('div');
		groupItem.className = 'dx-group-panel-item';
		scopeRoot.appendChild(groupItem);
		document.body.appendChild(scopeRoot);

		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleColumns: jest.fn().mockReturnValue([{ groupIndex: 0, caption: 'Category' }]),
			columnOption: jest.fn(),
		};

		(component as any).gridContainer = { nativeElement: gridContainer };
		(component as any).dataGrid = { instance: gridInstance };

		(component as any).ungroupColumnForItem(groupItem, scopeRoot);

		expect(gridInstance.columnOption).not.toHaveBeenCalled();
	});

	it('should return early from export when no grid instance exists', () => {
		(component as any).dataGrid = undefined;

		expect(() => component.onExportGrid()).not.toThrow();
		expect(exportDataGrid).not.toHaveBeenCalled();
	});

	it('should resolve scope root to grid container when no side-panel ancestor exists', () => {
		const gridContainer = document.createElement('div');
		document.body.appendChild(gridContainer);

		(component as any).gridContainer = { nativeElement: gridContainer };

		expect((component as any).getGroupPanelScopeRoot()).toBe(gridContainer);
	});

	it('should format group count and selected count using transloco', () => {
		expect(component.formatGroupCount({ value: 1234 })).toBe('Count: 1,234');

		(component as any).selectedItemsCount = 42;
		expect(component.formatSelectedItemsCount()).toBe('42 selected');
	});

	it('should toggle a data row selection on row click', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			isRowSelected: jest.fn().mockReturnValue(false),
			selectRows: jest.fn(),
			deselectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };

		const target = document.createElement('div');
		component.onRowClick({ rowType: 'data', key: 'A1', event: { target } } as unknown as DxDataGridTypes.RowClickEvent);

		expect(gridInstance.selectRows).toHaveBeenCalledWith(['A1'], true);
		expect(gridInstance.deselectRows).not.toHaveBeenCalled();
	});

	it('should deselect an already selected data row on row click', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			isRowSelected: jest.fn().mockReturnValue(true),
			selectRows: jest.fn(),
			deselectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };

		const target = document.createElement('div');
		component.onRowClick({ rowType: 'data', key: 'A1', event: { target } } as unknown as DxDataGridTypes.RowClickEvent);

		expect(gridInstance.deselectRows).toHaveBeenCalledWith(['A1']);
		expect(gridInstance.selectRows).not.toHaveBeenCalled();
	});

	it('should ignore data row click when checkbox area is clicked', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			isRowSelected: jest.fn(),
			selectRows: jest.fn(),
			deselectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };

		const selectionCell = document.createElement('td');
		selectionCell.className = 'dx-command-select';
		const checkbox = document.createElement('div');
		checkbox.className = 'dx-select-checkbox';
		selectionCell.appendChild(checkbox);

		component.onRowClick({ rowType: 'data', key: 'A1', event: { target: checkbox } } as unknown as DxDataGridTypes.RowClickEvent);

		expect(gridInstance.selectRows).not.toHaveBeenCalled();
		expect(gridInstance.deselectRows).not.toHaveBeenCalled();
	});

	it('should emit selected items and repaint on selection change', () => {
		const selectedRows = [{ id: '1' }] as unknown[];
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleRows: jest.fn().mockReturnValue([]),
			getSelectedRowsData: jest.fn().mockReturnValue(selectedRows),
			getRowElement: jest.fn(),
			deselectRows: jest.fn(),
			selectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };
		const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

		component.onSelectionChanged({ selectedRowKeys: [], selectedRowsData: selectedRows } as unknown as DxDataGridTypes.SelectionChangedEvent);

		expect(emitSpy).toHaveBeenCalledWith(selectedRows);
		expect((component as any).selectedItemsCount).toBe(1);
		expect(gridInstance.repaint).toHaveBeenCalled();
	});

	it('should expand selected group rows to child item keys on selection change', () => {
		component.items = [
			{ id: '1', category: 'Pipe' } as unknown as any,
			{ id: '2', category: 'Pipe' } as unknown as any,
		];

		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleRows: jest.fn().mockReturnValue([{ rowType: 'group', key: 'Pipe', groupIndex: 0 }]),
			getVisibleColumns: jest.fn().mockReturnValue([{ dataField: 'category', groupIndex: 0 }]),
			keyOf: jest.fn((item: { id: string }) => item.id),
			getSelectedRowsData: jest.fn().mockReturnValue([]),
			getRowElement: jest.fn().mockReturnValue(null),
			deselectRows: jest.fn(),
			selectRows: jest.fn(),
			isRowSelected: jest.fn().mockReturnValue(false),
		};
		(component as any).dataGrid = { instance: gridInstance };

		component.onSelectionChanged({ selectedRowKeys: ['Pipe'], selectedRowsData: [] } as unknown as DxDataGridTypes.SelectionChangedEvent);

		expect(gridInstance.deselectRows).toHaveBeenCalledWith(['Pipe']);
		expect(gridInstance.selectRows).toHaveBeenCalledWith(['1', '2'], true);
	});

	it('should not process selection change when grid instance is missing', () => {
		(component as any).dataGrid = undefined;
		const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

		component.onSelectionChanged({ selectedRowKeys: [], selectedRowsData: [] } as unknown as DxDataGridTypes.SelectionChangedEvent);

		expect(emitSpy).not.toHaveBeenCalled();
	});

	it('should use event selectedRowsData when grid selected rows data is unavailable', () => {
		const eventSelectedRows = [{ id: 'E1' }] as unknown[];
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleRows: jest.fn().mockReturnValue([]),
			getSelectedRowsData: jest.fn().mockReturnValue(undefined),
			getRowElement: jest.fn(),
			deselectRows: jest.fn(),
			selectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };
		const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

		component.onSelectionChanged({ selectedRowKeys: [], selectedRowsData: eventSelectedRows } as unknown as DxDataGridTypes.SelectionChangedEvent);

		expect(emitSpy).toHaveBeenCalledWith(eventSelectedRows);
	});

	it('should emit empty selection when both grid and event selected data are unavailable', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleRows: jest.fn().mockReturnValue([]),
			getSelectedRowsData: jest.fn().mockReturnValue(undefined),
			getRowElement: jest.fn(),
			deselectRows: jest.fn(),
			selectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };
		const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

		component.onSelectionChanged({ selectedRowKeys: [] } as unknown as DxDataGridTypes.SelectionChangedEvent);

		expect(emitSpy).toHaveBeenCalledWith([]);
	});

	it('should no-op row prepared for non-group rows', () => {
		const rowElement = document.createElement('tr');
		(component as any).dataGrid = { instance: createGridInstanceMock() };

		expect(() => component.onRowPrepared({ rowType: 'data', rowElement } as unknown as DxDataGridTypes.RowPreparedEvent)).not.toThrow();
		expect(rowElement.querySelector('.dx-select-checkbox')).toBeNull();
	});

	it('should create group-row checkbox and route click to group handler', () => {
		const rowElement = document.createElement('tr');
		const selectCell = document.createElement('td');
		selectCell.className = 'dx-command-select';
		rowElement.appendChild(selectCell);

		component.items = [{ id: '1', category: 'Pipe' } as any];
		(component as any).dataGrid = {
			instance: {
				...createGridInstanceMock(),
				getVisibleColumns: jest.fn().mockReturnValue([{ dataField: 'category', groupIndex: 0 }]),
				keyOf: jest.fn((item: { id: string }) => item.id),
				isRowSelected: jest.fn().mockReturnValue(false),
				selectRows: jest.fn(),
				deselectRows: jest.fn(),
			},
		};
		const groupClickSpy = jest.spyOn(component, 'onGroupRowCheckboxClick').mockImplementation(() => undefined);

		component.onRowPrepared({
			rowType: 'group',
			rowElement,
			key: 'grp-1',
			groupIndex: 0,
		} as unknown as DxDataGridTypes.RowPreparedEvent);

		const checkbox = selectCell.querySelector('.dx-select-checkbox') as HTMLElement;
		expect(checkbox).toBeTruthy();
		expect(checkbox.getAttribute('role')).toBe('checkbox');
		expect(checkbox.getAttribute('tabindex')).toBe('0');

		checkbox.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		expect(groupClickSpy).toHaveBeenCalled();
	});

	it('should update existing group checkbox dataset so clicks target latest row context', () => {
		const rowElement = document.createElement('tr');
		const selectCell = document.createElement('td');
		selectCell.className = 'dx-command-select';
		const checkbox = document.createElement('div');
		checkbox.className = 'dx-select-checkbox dx-checkbox';
		selectCell.appendChild(checkbox);
		rowElement.appendChild(selectCell);

		const clickSpy = jest.spyOn(component, 'onGroupRowCheckboxClick');

		(component as any).dataGrid = {
			instance: {
				...createGridInstanceMock(),
				getVisibleColumns: jest.fn().mockReturnValue([]),
			},
		};

		component.onRowPrepared({
			rowType: 'group',
			rowElement,
			key: ['category', 'Pipe'],
			groupIndex: 1,
		} as unknown as DxDataGridTypes.RowPreparedEvent);

		expect((checkbox as any).__fabuiGroupCheckboxKey).toEqual(['category', 'Pipe']);
		expect((checkbox as any).__fabuiGroupCheckboxIndex).toBe(1);

		checkbox.dispatchEvent(new MouseEvent('click', { bubbles: true }));

		expect(clickSpy).toHaveBeenCalledWith(
			expect.objectContaining({
				row: expect.objectContaining({ key: ['category', 'Pipe'], groupIndex: 1 }),
			}),
		);
	});

	it('should coerce string groupIndex from checkbox properties on click', () => {
		const rowElement = document.createElement('tr');
		const selectCell = document.createElement('td');
		selectCell.className = 'dx-command-select';
		rowElement.appendChild(selectCell);

		const clickSpy = jest.spyOn(component, 'onGroupRowCheckboxClick');

		(component as any).dataGrid = {
			instance: {
				...createGridInstanceMock(),
				getVisibleColumns: jest.fn().mockReturnValue([]),
			},
		};

		component.onRowPrepared({
			rowType: 'group',
			rowElement,
			key: 'Pipe',
			groupIndex: 0,
		} as unknown as DxDataGridTypes.RowPreparedEvent);

		const checkbox = selectCell.querySelector('.dx-select-checkbox') as HTMLElement;
		(checkbox as any).__fabuiGroupCheckboxIndex = '2';

		checkbox.dispatchEvent(new MouseEvent('click', { bubbles: true }));

		expect(clickSpy).toHaveBeenCalledWith(
			expect.objectContaining({
				row: expect.objectContaining({ groupIndex: 2 }),
			}),
		);
	});

	it('should toggle group selection with keyboard interaction', () => {
		const rowElement = document.createElement('tr');
		const selectCell = document.createElement('td');
		selectCell.className = 'dx-command-select';
		rowElement.appendChild(selectCell);

		const clickSpy = jest.spyOn(component, 'onGroupRowCheckboxClick');

		(component as any).dataGrid = {
			instance: {
				...createGridInstanceMock(),
				getVisibleColumns: jest.fn().mockReturnValue([]),
			},
		};

		component.onRowPrepared({
			rowType: 'group',
			rowElement,
			key: 'Pipe',
			groupIndex: 0,
		} as unknown as DxDataGridTypes.RowPreparedEvent);

		const checkbox = selectCell.querySelector('.dx-select-checkbox') as HTMLElement;
		checkbox.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

		expect(clickSpy).toHaveBeenCalled();
	});

	it('should fall back to zero groupIndex when checkbox index is not numeric', () => {
		const rowElement = document.createElement('tr');
		const selectCell = document.createElement('td');
		selectCell.className = 'dx-command-select';
		rowElement.appendChild(selectCell);

		const clickSpy = jest.spyOn(component, 'onGroupRowCheckboxClick');

		(component as any).dataGrid = {
			instance: {
				...createGridInstanceMock(),
				getVisibleColumns: jest.fn().mockReturnValue([]),
			},
		};

		component.onRowPrepared({
			rowType: 'group',
			rowElement,
			key: 'Pipe',
			groupIndex: 0,
		} as unknown as DxDataGridTypes.RowPreparedEvent);

		const checkbox = selectCell.querySelector('.dx-select-checkbox') as HTMLElement;
		(checkbox as any).__fabuiGroupCheckboxIndex = 'not-a-number';

		checkbox.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

		expect(clickSpy).toHaveBeenCalledWith(
			expect.objectContaining({
				row: expect.objectContaining({ groupIndex: 0 }),
			}),
		);
	});

	it('should return from group checkbox click when row is not group', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			selectRows: jest.fn(),
			deselectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };

		component.onGroupRowCheckboxClick({ row: { rowType: 'data', key: 'x' } });

		expect(gridInstance.selectRows).not.toHaveBeenCalled();
		expect(gridInstance.deselectRows).not.toHaveBeenCalled();
	});

	it('should select child rows when group is not fully selected', () => {
		component.items = [{ id: '1', category: 'Pipe' } as any];
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleColumns: jest.fn().mockReturnValue([{ dataField: 'category', groupIndex: 0 }]),
			keyOf: jest.fn((item: { id: string }) => item.id),
			isRowSelected: jest.fn().mockReturnValue(false),
			selectRows: jest.fn(),
			deselectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };

		component.onGroupRowCheckboxClick({ row: { rowType: 'group', key: 'Pipe', groupIndex: 0 } });

		expect(gridInstance.selectRows).toHaveBeenCalledWith(['1'], true);
	});

	it('should deselect child rows when group is fully selected', () => {
		component.items = [{ id: '1', category: 'Pipe' } as any];
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleColumns: jest.fn().mockReturnValue([{ dataField: 'category', groupIndex: 0 }]),
			keyOf: jest.fn((item: { id: string }) => item.id),
			isRowSelected: jest.fn().mockReturnValue(true),
			selectRows: jest.fn(),
			deselectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };

		component.onGroupRowCheckboxClick({ row: { rowType: 'group', key: 'Pipe', groupIndex: 0 } });

		expect(gridInstance.deselectRows).toHaveBeenCalledWith(['1']);
	});

	it('should skip updateAllGroupSelectionCheckboxes when row element is missing', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleRows: jest.fn().mockReturnValue([{ rowType: 'group', key: 'Pipe', groupIndex: 0 }]),
			getVisibleColumns: jest.fn().mockReturnValue([{ dataField: 'category', groupIndex: 0 }]),
			keyOf: jest.fn((item: { id: string }) => item.id),
			getSelectedRowsData: jest.fn().mockReturnValue([]),
			getRowElement: jest.fn().mockReturnValue(null),
			isRowSelected: jest.fn().mockReturnValue(false),
			deselectRows: jest.fn(),
			selectRows: jest.fn(),
		};
		component.items = [{ id: '1', category: 'Pipe' } as any];
		(component as any).dataGrid = { instance: gridInstance };

		expect(() => component.onSelectionChanged({ selectedRowKeys: [], selectedRowsData: [] } as unknown as DxDataGridTypes.SelectionChangedEvent)).not.toThrow();
	});

	it('should support selector functions when finding group children keys', () => {
		component.items = [{ id: '1', category: 'Pipe' } as any, { id: '2', category: 'Valve' } as any];
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleColumns: jest.fn().mockReturnValue([{ selector: (row: { category: string }) => row.category, groupIndex: 0 }]),
			keyOf: jest.fn((item: { id: string }) => item.id),
		};
		(component as any).dataGrid = { instance: gridInstance };

		const keys = (component as any).getGroupChildrenKeys('Pipe', 0);
		expect(keys).toEqual(['1']);
	});

	it('should fall back to default summary text when transloco service is unavailable', () => {
		(component as any).translocoService = undefined;
		(component as any).selectedItemsCount = 7;

		expect(component.formatGroupCount({ value: 1500 })).toBe('Count: 1,500');
		expect(component.formatSelectedItemsCount()).toBe('7 selected');
	});

	it('should format numeric group summaries', () => {
		expect(component.formatGroupQuantity({ value: 12 })).toBe('12');
		expect(component.formatGroupWeight({ value: 12.5 })).toBe('12.50 lb');
		expect(component.formatGroupLength({ value: 6.25 })).toBe('6.25 ft');
	});

	it('should ignore non-activation keys on group checkbox keyboard interaction', () => {
		const rowElement = document.createElement('tr');
		const selectCell = document.createElement('td');
		selectCell.className = 'dx-command-select';
		rowElement.appendChild(selectCell);

		const clickSpy = jest.spyOn(component, 'onGroupRowCheckboxClick');

		(component as any).dataGrid = {
			instance: {
				...createGridInstanceMock(),
				getVisibleColumns: jest.fn().mockReturnValue([]),
			},
		};

		component.onRowPrepared({
			rowType: 'group',
			rowElement,
			key: 'Pipe',
			groupIndex: 0,
		} as unknown as DxDataGridTypes.RowPreparedEvent);

		const checkbox = selectCell.querySelector('.dx-select-checkbox') as HTMLElement;
		checkbox.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));

		expect(clickSpy).not.toHaveBeenCalled();
	});


	it('should set aria-checked state for full, partial, and unselected group checkboxes', () => {
		const checkbox = document.createElement('div');

		jest.spyOn(component as any, 'isGroupFullySelected').mockReturnValueOnce(true);
		jest.spyOn(component as any, 'isGroupPartiallySelected').mockReturnValueOnce(false);
		(component as any).updateGroupCheckboxState(checkbox, 'Pipe', 0);
		expect(checkbox.getAttribute('aria-checked')).toBe('true');

		(component as any).isGroupFullySelected.mockReturnValueOnce(false);
		(component as any).isGroupPartiallySelected.mockReturnValueOnce(true);
		(component as any).updateGroupCheckboxState(checkbox, 'Pipe', 0);
		expect(checkbox.getAttribute('aria-checked')).toBe('mixed');

		(component as any).isGroupFullySelected.mockReturnValueOnce(false);
		(component as any).isGroupPartiallySelected.mockReturnValueOnce(false);
		(component as any).updateGroupCheckboxState(checkbox, 'Pipe', 0);
		expect(checkbox.getAttribute('aria-checked')).toBe('false');
	});

	it('should return false for isGroupFullySelected when no grid instance exists', () => {
		(component as any).dataGrid = undefined;

		expect((component as any).isGroupFullySelected('Pipe', 0)).toBe(false);
	});

	it('should return false for isGroupPartiallySelected when no child keys exist', () => {
		(component as any).dataGrid = { instance: createGridInstanceMock() };
		jest.spyOn(component as any, 'getGroupChildrenKeys').mockReturnValue([]);

		expect((component as any).isGroupPartiallySelected('Pipe', 0)).toBe(false);
	});

	it('should return true for isGroupPartiallySelected when some children are selected', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			isRowSelected: jest.fn((key: string) => key === '1'),
		};
		(component as any).dataGrid = { instance: gridInstance };
		jest.spyOn(component as any, 'getGroupChildrenKeys').mockReturnValue(['1', '2']);

		expect((component as any).isGroupPartiallySelected('Pipe', 0)).toBe(true);
	});

	it('should return empty children when grouped columns are shorter than group index', () => {
		(component as any).dataGrid = { instance: createGridInstanceMock() };
		jest.spyOn(component as any, 'getGroupedColumns').mockReturnValue([{ dataField: 'category', groupIndex: 0 }]);

		expect((component as any).getGroupChildrenKeys('Pipe', 2)).toEqual([]);
	});

	it('should filter out undefined keys in getGroupChildrenKeys', () => {
		component.items = [{ id: '1', category: 'Pipe' } as any, { id: '2', category: 'Pipe' } as any];
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleColumns: jest.fn().mockReturnValue([{ dataField: 'category', groupIndex: 0 }]),
			keyOf: jest.fn((item: { id: string }) => (item.id === '1' ? '1' : undefined)),
		};
		(component as any).dataGrid = { instance: gridInstance };

		expect((component as any).getGroupChildrenKeys('Pipe', 0)).toEqual(['1']);
	});

	it('should cover matchesGroupPath false branches', () => {
		const item = { category: 'Pipe', size: '2"' } as any;

		expect((component as any).matchesGroupPath(item, [], ['Pipe'], 0)).toBe(false);
		expect((component as any).matchesGroupPath(item, [{ groupIndex: 0 }], ['Pipe'], 0)).toBe(false);
		expect((component as any).matchesGroupPath(item, [{ groupIndex: 0, dataField: 'category' }], ['Valve'], 0)).toBe(false);
	});

	it('should match group path with multiple levels', () => {
		const item = { category: 'Pipe', size: '2"' } as any;
		const groupedColumns = [
			{ groupIndex: 0, dataField: 'category' },
			{ groupIndex: 1, dataField: 'size' },
		];

		expect((component as any).matchesGroupPath(item, groupedColumns, ['Pipe', '2"'], 1)).toBe(true);
	});

	it('should no-op ungroup when grid instance is unavailable', () => {
		(component as any).dataGrid = undefined;
		const scopeRoot = document.createElement('div');
		const item = document.createElement('div');

		expect(() => (component as any).ungroupColumnForItem(item, scopeRoot)).not.toThrow();
	});

	it('should route group checkbox clicks to group-row handler', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			selectRows: jest.fn(),
			deselectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };
		const groupClickSpy = jest.spyOn(component, 'onGroupRowCheckboxClick').mockImplementation(() => undefined);

		const selectionCell = document.createElement('td');
		selectionCell.className = 'dx-command-select';
		const checkbox = document.createElement('div');
		checkbox.className = 'dx-select-checkbox';
		selectionCell.appendChild(checkbox);

		component.onRowClick({
			rowType: 'group',
			key: 'grp',
			event: {
				target: checkbox,
				stopPropagation: jest.fn(),
				preventDefault: jest.fn(),
			} as unknown as Event,
		} as unknown as DxDataGridTypes.RowClickEvent);

		expect(groupClickSpy).toHaveBeenCalled();
	});

	it('should return for group row clicks outside checkbox', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			selectRows: jest.fn(),
			deselectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };

		const target = document.createElement('div');
		component.onRowClick({ rowType: 'group', key: 'grp', event: { target } } as unknown as DxDataGridTypes.RowClickEvent);

		expect(gridInstance.selectRows).not.toHaveBeenCalled();
		expect(gridInstance.deselectRows).not.toHaveBeenCalled();
	});

	it('should handle selection change when selectedRowKeys is undefined', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleRows: jest.fn().mockReturnValue([]),
			getSelectedRowsData: jest.fn().mockReturnValue([]),
			getRowElement: jest.fn(),
			deselectRows: jest.fn(),
			selectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };

		expect(() => component.onSelectionChanged({} as unknown as DxDataGridTypes.SelectionChangedEvent)).not.toThrow();
	});

	it('should skip selecting children when selected group has no children', () => {
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleRows: jest.fn().mockReturnValue([{ rowType: 'group', key: 'Pipe', groupIndex: 0 }]),
			getSelectedRowsData: jest.fn().mockReturnValue([]),
			getRowElement: jest.fn(),
			deselectRows: jest.fn(),
			selectRows: jest.fn(),
		};
		(component as any).dataGrid = { instance: gridInstance };
		jest.spyOn(component as any, 'getGroupChildrenKeys').mockReturnValue([]);

		component.onSelectionChanged({ selectedRowKeys: ['Pipe'] } as unknown as DxDataGridTypes.SelectionChangedEvent);

		expect(gridInstance.deselectRows).toHaveBeenCalledWith(['Pipe']);
		expect(gridInstance.selectRows).not.toHaveBeenCalled();
	});

	it('should return from group checkbox click when grid instance is missing', () => {
		(component as any).dataGrid = undefined;

		expect(() => component.onGroupRowCheckboxClick({ row: { rowType: 'group', key: 'Pipe' } })).not.toThrow();
	});

	it('should return false for isGroupPartiallySelected when no grid instance exists', () => {
		(component as any).dataGrid = undefined;

		expect((component as any).isGroupPartiallySelected('Pipe', 0)).toBe(false);
	});

	it('should return empty children when no grid instance exists', () => {
		(component as any).dataGrid = undefined;

		expect((component as any).getGroupChildrenKeys('Pipe', 0)).toEqual([]);
	});

	it('should support array group key paths when finding children', () => {
		component.items = [
			{ id: '1', category: 'Pipe', size: '2"' } as any,
			{ id: '2', category: 'Pipe', size: '4"' } as any,
		];
		const gridInstance = {
			...createGridInstanceMock(),
			getVisibleColumns: jest.fn().mockReturnValue([
				{ dataField: 'category', groupIndex: 0 },
				{ dataField: 'size', groupIndex: 1 },
			]),
			keyOf: jest.fn((item: { id: string }) => item.id),
		};
		(component as any).dataGrid = { instance: gridInstance };

		const keys = (component as any).getGroupChildrenKeys(['Pipe', '2"'], 1);
		expect(keys).toEqual(['1']);
	});

	it('should return empty grouped columns when no grid instance exists', () => {
		(component as any).dataGrid = undefined;

		expect((component as any).getGroupedColumns()).toEqual([]);
	});

	it('should format numeric group summaries when values are nullish', () => {
		expect(component.formatGroupQuantity({ value: undefined })).toBe('0');
		expect(component.formatGroupWeight({ value: null })).toBe('0.00 lb');
		expect(component.formatGroupLength({ value: undefined })).toBe('0.00 ft');
		expect(component.formatGroupCount({ value: undefined })).toBe('Count: 0');
	});
});
