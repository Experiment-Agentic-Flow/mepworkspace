import * as BillOfMaterialsActions from './viewer-3d.actions';
import { initialState, billOfMaterialsReducer } from './viewer-3d.reducer';

const iso = '2024-01-01T00:00:00.000Z';

const createBillOfMaterial = (overrides: Partial<any> = {}) => ({
	id: '1',
	name: 'Commercial HVAC System - Building A',
	description: 'BOM-2024-001',
	sequence: '001',
	suffix: 'A',
	number: 'HVAC-001',
	company: 'ABC Mechanical Inc.',
	projectPhoto: 'https://via.placeholder.com/150',
	assignedShop: 'Shop 1 - North',
	...overrides,
}) as any;

describe('billOfMaterialsReducer', () => {
	it('should return the initial state when action is unknown', () => {
		const action = { type: 'Unknown' } as any;
		const state = billOfMaterialsReducer(initialState, action);
		expect(state).toBe(initialState);
	});

	it('should set loading true on getBillOfMaterials', () => {
		const state = billOfMaterialsReducer(initialState, BillOfMaterialsActions.getBillOfMaterials());
		expect(state.loading).toBe(true);
		expect(state.error).toBeNull();
	});

	it('should replace bill of materials on getBillOfMaterialsSuccess when append is false', () => {
		const billOfMaterials = [createBillOfMaterial({ id: '2' })];
		const state = billOfMaterialsReducer(
			initialState,
			BillOfMaterialsActions.getBillOfMaterialsSuccess({
				billOfMaterials: billOfMaterials as any
      })
		);

		expect(state.billOfMaterials).toEqual(billOfMaterials);
    expect(state.loading).toBe(false);
	});

	it('should capture error on getBillOfMaterialsFailure', () => {
		const error = { message: 'load failed' };
		const state = billOfMaterialsReducer(initialState, BillOfMaterialsActions.getBillOfMaterialsFailure({ error }));
		expect(state.loading).toBe(false);
		expect(state.error).toEqual(error);
	});
});



