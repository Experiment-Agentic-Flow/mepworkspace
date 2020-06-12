import { of } from 'rxjs';
import { async, TestBed } from '@angular/core/testing';
import { EstimateItemService } from '@hcworkspace/twine-persist';

import { EstimateItem } from '../data/EstimateItem';
import { Estimate } from '../data/Estimate';
//import { AddItemToEstimate } from './AddItemToEstimate';
//import { DeleteFromEstimate } from './DeleteFromEstimate';
//import { UpdateToEstimate } from './UpdateToEstimate';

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

//KEEP        const subject = new AddItemToEstimate(undefined, TestBed.get(EstimateItemService));
//KEEP        subject.addNewItem(EstimateItem.typeId, entity.estimate, entity, "Paste");

//KEEP        expect(spy).toHaveBeenCalled();
    });

    it('deleteItem', () => {
        const svc = EstimateItemServiceStub.theStub;
        const spy = svc.spyDelete();

//KEEP        let subject = new DeleteFromEstimate(TestBed.get(EstimateItemService));
//KEEP        subject.deleteItem(EstimateItem.typeId, entity, "DeleteKey");

//KEEP        expect(spy).toHaveBeenCalled();
    });

    it('updateItem', () => {
        const svc = TestBed.get(EstimateItemService);
        const spy = svc.spyAdd();

 //KEEP       const subject = new UpdateToEstimate(undefined, TestBed.get(EstimateItemService));
 //KEEP       subject.updateItem(EstimateItem.typeId, entity, "fieldName", {}, "Paste");

 //KEEP       expect(spy).toHaveBeenCalled();
    });
});