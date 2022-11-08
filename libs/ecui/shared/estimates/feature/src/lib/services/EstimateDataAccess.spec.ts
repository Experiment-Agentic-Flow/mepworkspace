import { of, throwError } from 'rxjs';
import { EstimateDataAccess } from './EstimateDataAccess';
import { TypeId } from '../data/TypeId';
import { EstimateItem } from '../data/EstimateItem';
import { Estimate } from '../data/Estimate';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TotalsPageItem } from '../data/totalspageitem';
import { ChangeMethod, ViewConditionInfo } from '@hcworkspace/ecui/ui-common';
import { TotalsPageRowItem } from '../data/totalspagerowitem';
import { TrackableChangeUpdate, DataType, ConditionCriteria } from '@hcworkspace/ecui/utils-common';

describe(EstimateDataAccess.name, () => {
    const esSvc = <any> {
        update: (value: MEPEstimateDto) => of(value)
    };    
    const eiSvc = <any>{
       // batchdelete(request: any) { return of(request) },
        delete: (id: any) => of(true),
       // batchaddOldTakeoffService(request: any) { return of(request) },
        add: (dto: any) => of(dto),
        addEstimateItems: (value: string[]) => of([])
    };
    const totalSvc = <any>{
        updateEstimateTotalsById(item: any) { return of(true); },
        createEstimateTotals(item: any) { return of(item); },
        deleteEstimateTotalsById(id: string) { return of(true); }
    };

    const mepEst = new MEPEstimateDto();
    const estimate = new Estimate('eid');

    beforeEach(() => {
        mepEst.estimatorName = 'John Smith';
        mepEst.createdDate = mepEst.modifiedDate = new Date();
    });

    it('updateEstimate', () => {
        let subject = new EstimateDataAccess(mepEst, estimate, undefined, undefined, undefined, undefined);
        subject.updateEstimate();

        subject = new EstimateDataAccess(mepEst, estimate, esSvc, undefined, undefined);
        subject.updateEstimate();

        const spy = spyOn(esSvc, 'update').and.returnValue(throwError('error') as any);
        subject.updateEstimate();
        expect(spy).toHaveBeenCalled();
    });

    it('should add TotalsPageItem', () => {
        let subject = new EstimateDataAccess(undefined, estimate, undefined, undefined, totalSvc);
        expect(subject).toBeDefined();
        expect(subject.estimateTotalsService).toBeDefined();

        const totalsPageItem = new TotalsPageItem(estimate, 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
        subject.addItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowPaste);

        spyOn(totalSvc, 'createEstimateTotals').and.returnValue(throwError('error') as any);
        subject.addItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowPaste);

        // Test handing undefined svc
        subject = new EstimateDataAccess(undefined, undefined, undefined, undefined, undefined);
        subject.addItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowPaste);
        expect(subject.isBusyAdding).toBeFalsy();
    });

    it('should update TotalsPageItem', () => {
        let subject = new EstimateDataAccess(undefined, undefined, undefined, undefined, totalSvc);
        let trackableChangeUpdate = new TrackableChangeUpdate("subtotal3", "subtotal3", TotalsPageItem.typeId, "name");
        
        expect(subject).toBeDefined();

        const totalsPageItem = new TotalsPageItem('estimate', 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
        subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);

        spyOn(totalSvc, 'updateEstimateTotalsById').and.returnValue(throwError('error') as any);
        subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);

        subject = new EstimateDataAccess(undefined, undefined, undefined, undefined, undefined);
        subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);

        const totalsPageRowItem = new TotalsPageRowItem(new Estimate('1'),'id','addon');
        totalsPageRowItem.totalsPageItem = new TotalsPageItem(totalsPageRowItem.estimate, totalsPageRowItem.id, 'Total', 1, 0, 0, []);

        trackableChangeUpdate = new TrackableChangeUpdate("id", "id", TotalsPageItem.typeId, "name");

        //spyOn(totalsPageRowItem.estimate.totalsPageItems.getAll(),"find").and.returnValue(totalsPageItem);
        subject = new EstimateDataAccess(undefined, undefined, undefined, undefined, undefined);
        subject.updateItem(TypeId.TotalsPageRowItem, totalsPageRowItem, "name", trackableChangeUpdate, ChangeMethod.CellEdit);

        // else path
        subject.updateItem(TypeId.CostCenter, totalsPageItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);
    });

    it('should delete TotalsPageItem', () => {
        let subject = new EstimateDataAccess(undefined, estimate, undefined, undefined, totalSvc);
        expect(subject).toBeDefined();

        const totalsPageItem = new TotalsPageItem(estimate, 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
        subject.deleteItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowDelete);

        spyOn(totalSvc, 'deleteEstimateTotalsById').and.returnValue(throwError('error') as any);
        subject.deleteItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowDelete);

        subject = new EstimateDataAccess(undefined, undefined, undefined, undefined, undefined);
        subject.deleteItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowDelete);
        // else path
        subject.deleteItem(TypeId.CostCenter, totalsPageItem, ChangeMethod.RowDelete);
    });

    it('should batch delete', () => {
        let subject = new EstimateDataAccess(mepEst, estimate, esSvc, eiSvc, totalSvc);
        expect(subject).toBeDefined();

        // Test handing empty batch
        subject.batchDeleteBegin();
        subject.batchDeleteEnd(() => {});

        subject.batchDeleteBegin();
        subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
        subject.batchDeleteEnd(() => {});

        // undef eiSvc
        subject = new EstimateDataAccess(undefined, undefined, undefined, undefined, undefined);
        
        subject.batchDeleteBegin();
        subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
        subject.batchDeleteEnd(() => {});
        //expect(subject.isBusy).toBeFalsy();

        subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
    });

    it('should batch delete - service errors', () => {
        let subject = new EstimateDataAccess(mepEst, estimate, esSvc, eiSvc, totalSvc);
        expect(subject).toBeDefined();

        // esSvc error
        spyOn(esSvc, 'update').and.returnValue(throwError('error') as any);
        subject.batchDeleteBegin();
        subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
        subject.batchDeleteEnd();

        // eiSvc error
       // spyOn(eiSvc, 'batchdelete').and.returnValue(throwError('error') as any);
        subject.batchDeleteBegin();
        subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
        subject.batchDeleteEnd();

        spyOn(totalSvc, 'deleteEstimateTotalsById').and.returnValue(throwError('error') as any);
        subject.batchDeleteBegin();
        subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
        subject.batchDeleteEnd();

        spyOn(eiSvc, 'delete').and.returnValue(throwError('error') as any);
        subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);

        // else path
        subject.batchDeleteBegin();
        subject.batchDeleteBegin();
        subject.batchDeleteEnd();
    });

    it('should batch add', () => {
        let subject = new EstimateDataAccess(mepEst, estimate, esSvc, eiSvc, undefined);
        expect(subject).toBeDefined();

        // Test handing empty batch
        subject.batchAddBegin();
        subject.batchAddEnd(() => {});

        subject.batchAddBegin();
        subject.addItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowAdd);
        subject.batchAddEnd(() => {});

        // undef eiSvc
        subject = new EstimateDataAccess(undefined, undefined, undefined, undefined, undefined);
        
        subject.batchAddBegin();
        subject.addItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowAdd);
        subject.batchAddEnd(() => {});
        expect(subject.isBusyAdding).toBeFalsy();

        subject.addItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowAdd);
        subject.addItem(TypeId.CostCenter, new EstimateItem(estimate, 'item'), ChangeMethod.RowAdd);

        // else path
        subject.batchAddBegin();
        subject.batchAddBegin();
        subject.batchAddEnd(() => {});
    });

    it('should batch add - service errors', () => {
        let subject = new EstimateDataAccess(mepEst, estimate, undefined, eiSvc, undefined);
        expect(subject).toBeDefined();

        // eiSvc error
        spyOn(eiSvc, 'add').and.returnValue(throwError('error') as any);
        subject.addItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowAdd);

        //spyOn(eiSvc, 'batchaddOldTakeoffService').and.returnValue(throwError('error') as any);
        subject.batchAddBegin();
        subject.addItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowAdd);
        subject.batchAddEnd();
    });

    it('should batch update', () => {
        let subject = new EstimateDataAccess(mepEst, estimate, esSvc, eiSvc, undefined);
        let trackableChangeUpdate = new TrackableChangeUpdate("item", "item", EstimateItem.typeId, "description");

        expect(subject).toBeDefined();

        // Test handing empty batch
        subject.batchUpdateBegin();
        subject.batchUpdateEnd(() => {});

        //subject.wbsChangeCodeName = 'wbsItemsByCode';
        subject.batchUpdateBegin();
        subject.updateItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), 'description', trackableChangeUpdate, ChangeMethod.RowUpdate);
        subject.batchUpdateEnd(() => {});

        // undef eiSvc
        subject = new EstimateDataAccess(undefined, undefined, undefined, undefined, undefined);
        
        subject.batchUpdateBegin();
        subject.updateItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), 'description', trackableChangeUpdate, ChangeMethod.RowUpdate);
        subject.batchUpdateEnd(() => {});
        //expect(subject.isBusy).toBeFalsy();

        subject.updateItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), 'description', trackableChangeUpdate, ChangeMethod.RowUpdate);

        // else path
        subject.batchUpdateBegin();
        subject.batchUpdateBegin();
        subject.batchUpdateEnd(() => {});
    });

    it('should batch update - service errors', () => {
        let subject = new EstimateDataAccess(mepEst, estimate, undefined, eiSvc, undefined);
        let trackableChangeUpdate = new TrackableChangeUpdate("item", "item", EstimateItem.typeId, "description");
        expect(subject).toBeDefined();

        // eiSvc error
        spyOn(eiSvc, 'add').and.returnValue(throwError('error') as any);
        subject.updateItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), 'description', trackableChangeUpdate, ChangeMethod.RowUpdate);

       // spyOn(eiSvc, 'batchaddOldTakeoffService').and.returnValue(throwError('error') as any);
        subject.batchUpdateBegin();
        subject.updateItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), 'description', trackableChangeUpdate, ChangeMethod.RowUpdate);
        subject.batchUpdateEnd();

        // else path
        subject.batchUpdateBegin();
        subject.batchUpdateBegin();
        subject.batchUpdateEnd();
    });

    // I am not sure what this is for, it used to use a local copy of trackableChangeUpdate
    xit('Coverage', () => {
        const subject = new EstimateDataAccess(mepEst, estimate, undefined, undefined, undefined);
        let trackableChangeUpdate = new TrackableChangeUpdate('1', '1', TypeId.EstimateItem, 'field');
        trackableChangeUpdate.baseItemId = '1';
        trackableChangeUpdate.fromValues = { costItemsByCode: {}, wbsItemsByCode: {} };
        trackableChangeUpdate.toValues = { costItemsByCode: {}, wbsItemsByCode: {} };

        expect(trackableChangeUpdate.fromValues.costItemsByCode.length).toBeGreaterThan(0);
        expect(trackableChangeUpdate.fromValues.wbsItemsByCode.length).toBeGreaterThan(0);
        expect(trackableChangeUpdate.toValues.costItemsByCode.length).toBeGreaterThan(0);
        expect(trackableChangeUpdate.toValues.wbsItemsByCode.length).toBeGreaterThan(0);

        trackableChangeUpdate.typeIdOfRecord = TypeId.TotalsPageItem;
        trackableChangeUpdate.fromValues = { restrictToCostTypes: [], applyToMarkupsAndTotals: ['1'], conditions: [] };
        trackableChangeUpdate.toValues = { 
            restrictToCostTypes: [], applyToMarkupsAndTotals: ['1'], 
            conditions: [new ViewConditionInfo(TypeId.EstimateItem, 'code', 'Code', DataType.String, ConditionCriteria.None)] 
        };

        expect(trackableChangeUpdate.fromValues.restrictToCostTypes.length).toBeGreaterThan(0);
        expect(trackableChangeUpdate.fromValues.applyToMarkupsAndTotals.length).toBeGreaterThan(0);
        expect(trackableChangeUpdate.toValues.restrictToCostTypes.length).toBeGreaterThan(0);
        expect(trackableChangeUpdate.toValues.applyToMarkupsAndTotals.length).toBeGreaterThan(0);
    });
});