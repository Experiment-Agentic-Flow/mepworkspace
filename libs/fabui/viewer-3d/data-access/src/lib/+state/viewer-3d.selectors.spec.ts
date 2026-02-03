import { viewer3dQuery } from './viewer-3d.selectors';
import { BillOfMaterialsState } from './viewer-3d.reducer';

describe('viewer3dQuery', () => {
	const mockState: BillOfMaterialsState = {
		billOfMaterials: [
			{
        id: '5',
        partNumber: 'VENT-005',
        name: 'Industrial Ventilation Ductwork',
        category: 'Ductwork',
        quantity: 12,
        length: 15,
        totalWeight: 420.0,
        status: 'shipped',
        weight: 35.0,
        size: '18 inch x 12 inch',
			},
		],
		loading: true,
		error: { message: 'boom' },
	};

	it('should select bill of materials list', () => {
		expect(viewer3dQuery.getBillOfMaterials.projector(mockState)).toEqual(mockState.billOfMaterials);
	});

	it('should select loading flag', () => {
		expect(viewer3dQuery.getLoading.projector(mockState)).toBe(true);
	});

	it('should select error details', () => {
		expect(viewer3dQuery.getError.projector(mockState)).toEqual({ message: 'boom' });
	});
});



