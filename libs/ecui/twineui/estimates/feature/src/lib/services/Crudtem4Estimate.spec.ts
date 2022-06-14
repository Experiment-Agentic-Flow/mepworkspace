import { of } from 'rxjs';
import { waitForAsync, TestBed } from '@angular/core/testing';

import { EstimateItem } from '../data/EstimateItem';
import { Estimate } from '../data/Estimate';
import { EstimateDataAccess } from './EstimateDataAccess';
import { EstimateItemService, MEPAuditViewEstimateItemDto, EstimateItemBatchDeleteRequest } from '@hcworkspace/ecui/estimates/data-access';
import { ChangeMethod, TrackableChangeUpdate } from '@hcworkspace/ecui/ui-common';
import { CurdServiceStub } from 'libs/ecui/utils-common/src/lib/test/test-helper';

export class EstimateItemServiceStub extends CurdServiceStub {
    private static theStub = new EstimateItemServiceStub();

    static provide() {
        // Can use instances instead
        return { provide: EstimateItemService, useFactory: () => EstimateItemServiceStub.theStub };
    }

    // add is also for update
    static spyAdd(stub: EstimateItemService, returnValue: any = {auditList: {}}) { return spyOn(stub, 'add').and.returnValue(of(returnValue)) }
    static spyDelete(stub: EstimateItemService, returnValue: boolean) { return spyOn(stub, 'delete').and.returnValue(of(returnValue)) }

    batchadd(values: MEPAuditViewEstimateItemDto[]) { return of() }
    batchdelete(request: EstimateItemBatchDeleteRequest) { return of(true) }
    addEstimateItem(value: string[]) { return of([]) }
    // TODO: Rename EstimateItemService.delete to deleteSpecial
}

describe('Crudtem4Estimate', () => {
    const estimate = new Estimate('id');
    const entity = new EstimateItem(estimate, 'ei');

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            providers: [EstimateItemServiceStub.provide()]
        }).compileComponents();
    }));

    it('addNewItem', () => {
        const svc = TestBed.inject(EstimateItemService);
        const spy = EstimateItemServiceStub.spyAdd(svc, 'add');

        const subject = new EstimateDataAccess(undefined, estimate, undefined, svc, undefined, undefined);
        subject.addItem(EstimateItem.typeId, entity, ChangeMethod.RowPaste);
        expect(spy).toHaveBeenCalled();
    });

    it('deleteItem', () => {
        const svc = TestBed.inject(EstimateItemService);
        const spy = EstimateItemServiceStub.spyDelete(svc, true);

        const subject = new EstimateDataAccess(undefined, estimate, undefined, svc, undefined, undefined);
        subject.deleteItem(EstimateItem.typeId, entity, ChangeMethod.RowDelete);

        expect(spy).toHaveBeenCalled();
    });

    it('updateItem', () => {
        const svc = TestBed.inject(EstimateItemService);
        const spy = EstimateItemServiceStub.spyAdd(svc, 'add');
        let trackableChangeUpdate = new TrackableChangeUpdate("item", EstimateItem.typeId, "fieldName");
        
        const subject = new EstimateDataAccess(undefined, estimate, undefined, svc, undefined, undefined);
        subject.updateItem(EstimateItem.typeId, entity, "fieldName", trackableChangeUpdate, ChangeMethod.RowPaste);

        expect(spy).toHaveBeenCalled();
    });
});
