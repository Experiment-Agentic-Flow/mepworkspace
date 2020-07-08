import { of } from 'rxjs';
import { async, TestBed } from '@angular/core/testing';
import { EstimateItemService } from '@hcworkspace/twine-persist';

import { EstimateItem } from '../data/EstimateItem';
import { Estimate } from '../data/Estimate';
//import { AddItemToEstimate } from './AddItemToEstimate';
//import { DeleteFromEstimate } from './DeleteFromEstimate';
//import { UpdateToEstimate } from './UpdateToEstimate';
import { EstimateDataAccess } from './EstimateDataAccess';

export class EstimateItemServiceStub {
    static getStub() {
        return { provide: EstimateItemService, useFactory: () => EstimateItemServiceStub.theStub };
    }

    static theStub = <any>{
        // IF return undefined, UI MUST handle it properly
        getById(id: string) { return of({auditList: []}) },
        // EstimateItemService accepts add as update
        add(dto: any) { return of() },
        spyAdd(returnValue: any = {auditList: {}}) { return spyOn(this, 'add').and.returnValue(of(returnValue))},
        // May add throwError for testing CRUD error

        delete(request: any) { return of() },
        spyDelete(returnValue: any = {auditList: {}}) { return spyOn(this, 'delete').and.returnValue(of(returnValue))}
    };
}

describe('Crudtem4Estimate', () => {
    let estimate = new Estimate('id');
    let entity = new EstimateItem(estimate, 'ei');

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            providers: [EstimateItemServiceStub.getStub()]
        }).compileComponents();
    }));

    it('addNewItem', () => {
        const svc = TestBed.get(EstimateItemService);
        const spy = svc.spyAdd();

        const subject = new EstimateDataAccess(undefined, TestBed.get(EstimateItemService), undefined, undefined);
        subject.addItem(EstimateItem.typeId, entity.estimate, entity, "Paste");

        expect(spy).toHaveBeenCalled();
    });

    it('deleteItem', () => {
        const svc = EstimateItemServiceStub.theStub;
        const spy = svc.spyDelete();

        const subject = new EstimateDataAccess(undefined, TestBed.get(EstimateItemService), undefined, undefined);
        subject.deleteItem(EstimateItem.typeId, entity, "DeleteKey");

        expect(spy).toHaveBeenCalled();
    });

    it('updateItem', () => {
        const svc = TestBed.get(EstimateItemService);
        const spy = svc.spyAdd();

        const subject = new EstimateDataAccess(undefined, TestBed.get(EstimateItemService), undefined, undefined);
        subject.updateItem(EstimateItem.typeId, entity, "fieldName", {}, "Paste");

        expect(spy).toHaveBeenCalled();
    });
});