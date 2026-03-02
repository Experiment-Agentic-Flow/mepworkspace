import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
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
	});

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [BomGridComponent],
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

	it('should avoid rewiring when the same close button is already wired', fakeAsync(() => {
		const gridInstance = createGridInstanceMock();
		(component as any).dataGrid = { instance: gridInstance };

		const popup = document.createElement('div');
		popup.className = 'dx-overlay-content';
		const wrapper = document.createElement('div');
		wrapper.className = 'dx-popup-wrapper';
		const closeButton = document.createElement('button');
		closeButton.className = 'dx-popup-title-close';
		const addEventSpy = jest.spyOn(closeButton, 'addEventListener');
		popup.appendChild(closeButton);
		wrapper.appendChild(popup);
		document.body.appendChild(wrapper);

		component.toggleColumnChooser();
		tick(100);
		component.toggleColumnChooser();
		tick(100);

		expect(addEventSpy).toHaveBeenCalledTimes(1);
	}));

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
});
