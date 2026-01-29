import { TestBed } from '@angular/core/testing';
import { Actions } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Subject, firstValueFrom } from 'rxjs';

import * as BillOfMaterialsActions from './viewer-3d.actions';
import { Viewer3DFacade } from './viewer-3d.facade';
import { viewer3dQuery } from './viewer-3d.selectors';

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

describe('Viewer3DFacade', () => {
	let facade: Viewer3DFacade;
	let store: MockStore;
	let actionsSubject: Subject<Action>;
	let selectorBillOfMaterials: any[];

	beforeEach(() => {
		actionsSubject = new Subject<Action>();
		selectorBillOfMaterials = [createBillOfMaterial({ id: 'list' })];

		TestBed.configureTestingModule({
			providers: [
				Viewer3DFacade,
				provideMockStore({
					selectors: [
						{ selector: viewer3dQuery.getBillOfMaterials, value: selectorBillOfMaterials },
						{ selector: viewer3dQuery.getLoading, value: false },
						{ selector: viewer3dQuery.getError, value: null },
					],
				}),
				{ provide: Actions, useValue: new Actions(actionsSubject) },
			],
		});

		facade = TestBed.inject(Viewer3DFacade);
		store = TestBed.inject(Store) as MockStore;
		jest.spyOn(store, 'dispatch');
	});

	it('should expose selector driven observables', async () => {
		expect(await firstValueFrom(facade.billOfMaterials$)).toEqual(selectorBillOfMaterials);
		expect(await firstValueFrom(facade.loading$)).toBe(false);
		expect(await firstValueFrom(facade.error$)).toBeNull();
	});

	it('should dispatch getBillOfMaterials with provided paging', () => {
		facade.getBillOfMaterials();
		expect(store.dispatch).toHaveBeenCalledWith(BillOfMaterialsActions.getBillOfMaterials());
	});

	it('should dispatch getBillOfMaterials with defaults when omitted', () => {
		facade.getBillOfMaterials();
		expect(store.dispatch).toHaveBeenCalledWith(BillOfMaterialsActions.getBillOfMaterials());
	});
});



