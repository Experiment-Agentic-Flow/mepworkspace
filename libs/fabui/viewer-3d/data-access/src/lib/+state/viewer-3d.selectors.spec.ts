import { viewer3dQuery } from './viewer-3d.selectors';
import { BillOfMaterialsState } from './viewer-3d.reducer';

describe('viewer3dQuery', () => {
	const mockState: BillOfMaterialsState = {
		billOfMaterials: [
			{
				id: '1',
				name: 'Commercial HVAC System - Building A',
				description: 'BOM-2024-001',
				sequence: '001',
				suffix: 'A',
				number: 'HVAC-001',
				company: 'ABC Mechanical Inc.',
				projectPhoto: 'https://via.placeholder.com/150',
				assignedShop: 'Shop 1 - North',
				startDate: '2024-01-15T00:00:00.000Z',
				endDate: '2024-06-30T00:00:00.000Z',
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



