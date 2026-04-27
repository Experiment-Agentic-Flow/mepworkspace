import { of, throwError } from 'rxjs';
import { EstimateChangeNotifier, EstimateDataAccess } from './EstimateDataAccess';
import { TypeId } from '../data/TypeId';
import { EstimateItem } from '../data/EstimateItem';
import { Estimate } from '../data/Estimate';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TotalsPageItem } from '../data/totalspageitem';
import { ViewConditionInfo } from '@hcworkspace/ecui/ui-common';
import { TotalsPageRowItem } from '../data/totalspagerowitem';
import { TrackableChangeAddRecord, TrackableChangeDeleteRecord, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod, DataType, ConditionCriteria } from '@hcworkspace/ecui/utils-common-model';
import { WbsItem } from '../data/wbs-hierarchy-type-item';
import { HttpErrorResponse } from '@angular/common/http';
import { CostType } from '../data/CostType';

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
    const wbsLoadSave = <any>{
        updateWbsEstimateIntersects(item: any) { return of(true); },
        addOrUpdateWbsEstimateIntersects(item: any) { return of(item); },
        deleteWbsEstimateIntersects(id: string) { return of(true); },
        get wbsItemIntersectsUpdated$() {return of(undefined)},
        get wbsItemIntersectsUpdateFailed$() {return of(undefined)},
        get wbsItemIntersectsDeleted$() {return of(undefined)},
        get wbsItemIntersectsDeleteFailed$() {return of(undefined)}

    };

    const ecNotifier = new EstimateChangeNotifier();
    const mepEst = new MEPEstimateDto();
    const estimate = new Estimate('eid');

    beforeEach(() => {
        mepEst.estimatorName = 'John Smith';
        mepEst.createdDate = mepEst.modifiedDate = new Date();
        estimate.setMepEstimateDto(mepEst);
    });

    describe('updateEstimate', () => {
        it('should succeed - updateEstimate', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

            const spy = spyOn(esSvc, 'update').and.returnValue(of());
            const spyError = spyOn(subject.ecNotifier.estimateWriteFailed$, 'next').and.callThrough();

            subject.updateEstimate();
            expect(spy).toHaveBeenCalled();
            expect(spyError).toHaveBeenCalledTimes(0);
        });

        it('should notify failure on error - updateEstimate', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

            const spy = spyOn(esSvc, 'update').and.returnValue(throwError(() => new Error('error') as any));
            const spyNext = spyOn(subject.ecNotifier.estimateWriteFailed$, 'next').and.callThrough();

            subject.updateEstimate();
            expect(spy).toHaveBeenCalled();
            expect(spyNext).toHaveBeenCalled();
        });
    });

    describe('updateEstimateModified', () => {    
        it('should succeed - updateEstimateModified', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
            spyOn(esSvc, 'update').and.returnValue(of(subject.estimate.mepEstimate.mepEstimateDto));

            const spy = spyOn(subject.estimate, 'copyMepEstimateDates');
            subject.updateEstimateModifiedDate();
            expect(spy).toHaveBeenCalled();
        });

        it('should notify failure on error - updateEstimateModified', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
            spyOn(esSvc, 'update').and.returnValue(throwError(() => new Error('error') as any));

            const spyNext = spyOn(subject.ecNotifier.estimateWriteFailed$, 'next').and.callThrough();
            subject.updateEstimateModifiedDate();
            expect(spyNext).toHaveBeenCalled();
        });
    });

    describe('writeToHistory', () => {    
        it('should save to service on addEstimateItems when writeToHistory', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

            const estimateItem = new EstimateItem(subject.estimate, "estitem1");
            const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.AddItemFromBrowser);

            let testValue = 0;
            const completed = (error?: HttpErrorResponse) => { testValue = 1; } ;

            const spyAdd = spyOn(eiSvc, 'addEstimateItems').and.returnValue(of([]));

            subject.writeToHistory([trackableChangeAdd], completed);
            expect(spyAdd).toHaveBeenCalled();
            expect(testValue).toBe(1);
        });

        it('should notify failure when writeToHistory fails', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

            const estimateItem = new EstimateItem(subject.estimate, "estitem1");
            const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.AddItemFromBrowser);

            let testValue = '';
            const completed = (error?: HttpErrorResponse) => { testValue = error.toString(); } ;

            const spyAdd = spyOn(eiSvc, 'addEstimateItems').and.returnValue(throwError(() => new Error('error') as any));
            const spyNext = spyOn(subject.ecNotifier.historyWriteFailed$, 'next').and.callThrough();

            subject.writeToHistory([trackableChangeAdd], completed);
            expect(spyAdd).toHaveBeenCalled();
            expect(spyNext).toHaveBeenCalled();
            expect(testValue).toBe('Error: error');
        });
    });

    describe('applyEstimateItemChanges', () => {    
        it('should save to service and notify success on successful applyEstimateItemChanges', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

            const estimateItem = new EstimateItem(subject.estimate, "estitem1");
            const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.AddItemFromBrowser);
            const trackableChangeDelete = new TrackableChangeDeleteRecord(estimateItem, ChangeMethod.AddItemFromBrowser);
            const trackableChangeUpdate = new TrackableChangeUpdate(estimateItem.id, estimateItem.id, estimateItem.typeId, "id:");

            let testValue = 0;
            const doneSuccess = (error?: HttpErrorResponse) => { testValue = 1; } ;

            spyOn(eiSvc, 'addEstimateItems').and.returnValue(of([]));
            const spyAdd = spyOn(subject.ecNotifier.itemsAdded$, 'next').and.callThrough();
            const spyDel = spyOn(subject.ecNotifier.itemsDeleted$, 'next').and.callThrough();
            const spyUpd = spyOn(subject.ecNotifier.itemsUpdated$, 'next').and.callThrough();

            subject.applyEstimateItemChanges([trackableChangeAdd], new Date(), doneSuccess);
            expect(spyAdd).toHaveBeenCalledTimes(1);
            expect(spyDel).toHaveBeenCalledTimes(0);
            expect(spyUpd).toHaveBeenCalledTimes(0);


            subject.applyEstimateItemChanges([trackableChangeDelete], new Date(), doneSuccess);
            expect(spyAdd).toHaveBeenCalledTimes(1);
            expect(spyDel).toHaveBeenCalledTimes(1);
            expect(spyUpd).toHaveBeenCalledTimes(0);


            subject.applyEstimateItemChanges([trackableChangeUpdate], new Date(), doneSuccess);
            expect(spyAdd).toHaveBeenCalledTimes(1);
            expect(spyDel).toHaveBeenCalledTimes(1);
            expect(spyUpd).toHaveBeenCalledTimes(1);

            subject.applyEstimateItemChanges([trackableChangeAdd, trackableChangeDelete, trackableChangeUpdate], new Date(), doneSuccess);
            expect(spyAdd).toHaveBeenCalledTimes(2);
            expect(spyDel).toHaveBeenCalledTimes(2);
            expect(spyUpd).toHaveBeenCalledTimes(2);
            expect(testValue).toBe(1);
        });

        it('should notify failure on error in applyEstimateItemChanges', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

            const estimateItem = new EstimateItem(subject.estimate, "estitem1");
            const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.AddItemFromBrowser);
            const trackableChangeDelete = new TrackableChangeDeleteRecord(estimateItem, ChangeMethod.AddItemFromBrowser);
            const trackableChangeUpdate = new TrackableChangeUpdate(estimateItem.id, estimateItem.id, estimateItem.typeId, "id:");

            let successValue = 0;
            let failedValue = 0;
            const doneSuccess = () => { successValue = 1; } ;
            const doneFailed = (error?: HttpErrorResponse) => { failedValue = 2; } ;

            spyOn(eiSvc, 'addEstimateItems').and.returnValue(throwError(() => new Error('error') as any));
            const spyAdd = spyOn(subject.ecNotifier.itemsAddFailed$, 'next').and.callThrough();
            const spyDel = spyOn(subject.ecNotifier.itemsDeleteFailed$, 'next').and.callThrough();
            const spyUpd = spyOn(subject.ecNotifier.itemsUpdateFailed$, 'next').and.callThrough();

            subject.applyEstimateItemChanges([trackableChangeAdd], new Date(), doneSuccess);
            expect(spyAdd).toHaveBeenCalledTimes(1);
            expect(spyDel).toHaveBeenCalledTimes(0);
            expect(spyUpd).toHaveBeenCalledTimes(0);


            subject.applyEstimateItemChanges([trackableChangeDelete], new Date(), doneSuccess);
            expect(spyAdd).toHaveBeenCalledTimes(1);
            expect(spyDel).toHaveBeenCalledTimes(1);
            expect(spyUpd).toHaveBeenCalledTimes(0);


            subject.applyEstimateItemChanges([trackableChangeUpdate], new Date(), doneSuccess);
            expect(spyAdd).toHaveBeenCalledTimes(1);
            expect(spyDel).toHaveBeenCalledTimes(1);
            expect(spyUpd).toHaveBeenCalledTimes(1);

            subject.applyEstimateItemChanges([trackableChangeAdd, trackableChangeDelete, trackableChangeUpdate], new Date(), doneSuccess, doneFailed);
            expect(spyAdd).toHaveBeenCalledTimes(2);
            expect(spyDel).toHaveBeenCalledTimes(2);
            expect(spyUpd).toHaveBeenCalledTimes(2);

            expect(successValue).toBe(0);
            expect(failedValue).toBe(2);
        });
    });

    describe('updateItem on EstimateInfo', () => {       
        it('should save to service notify success in a updateItem on EstimateInfo', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
            let trackableChangeUpdate = new TrackableChangeUpdate("estinfo", "estinfo", Estimate.typeId, "estimateInfo.sections.jobEstimate.jobCode", "", "newJobCode");
            let estimateInfo = estimate.estimateInfo;

            const spyUpdateEst = spyOn(esSvc, 'update').and.returnValue(of(estimate.mepEstimate.mepEstimateDto));
            const spyUpd = spyOn(subject.ecNotifier.itemsUpdated$, 'next').and.callThrough();
            
            subject.updateItem(TypeId.Estimate, estimateInfo, "estimateInfo.sections.jobEstimate.jobCode", trackableChangeUpdate, ChangeMethod.RowUpdate);
            expect(spyUpdateEst).toHaveBeenCalledTimes(1);
            expect(spyUpd).toHaveBeenCalledTimes(1);        

        });

        it('should notify failure in a updateItem on EstimateInfo', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
            let trackableChangeUpdate = new TrackableChangeUpdate("estinfo", "estinfo", Estimate.typeId, "estimateInfo.sections.jobEstimate.jobCode", "", "newJobCode");
            let estimateInfo = estimate.estimateInfo;

            const spyUpdateEst = spyOn(esSvc, 'update').and.returnValue(throwError(() => new Error('error') as any));
            const spyError = spyOn(subject.ecNotifier.itemsUpdateFailed$, 'next').and.callThrough();

            subject.updateItem(TypeId.Estimate, estimateInfo, "estimateInfo.sections.jobEstimate.jobCode", trackableChangeUpdate, ChangeMethod.RowUpdate);
            expect(spyUpdateEst).toHaveBeenCalledTimes(1);
            expect(spyError).toHaveBeenCalled();
        });
    });

    it('should deal with Unknown method', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate("id1", "id1", EstimateItem.typeId, "description");
      const estimateItem = new EstimateItem('estimate', 'id1');
      subject.updateItem(EstimateItem.typeId, estimateItem, "description", trackableChangeUpdate, ChangeMethod.RowUpdate);
      expect(trackableChangeUpdate.changeMethod).toBe(ChangeMethod.RowUpdate);

      trackableChangeUpdate.changeMethod = ChangeMethod.AnnotationUpdate;
      subject.updateItem(EstimateItem.typeId, estimateItem, "description", trackableChangeUpdate, ChangeMethod.RowUpdate);
      expect(trackableChangeUpdate.changeMethod).toBe(ChangeMethod.AnnotationUpdate);
    });

    it('should update EstimateItem when there are pending updates', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        let trackableChangeUpdate = new TrackableChangeUpdate("id1", "id1", EstimateItem.typeId, "description");
        const estimateItem = new EstimateItem('estimate', 'id1');
        estimateItem.lastModifiedOn = undefined;        
        estimateItem.lastModifiedBy = undefined;        
        estimateItem.lastModifiedById = undefined;
        subject.batchUpdateBegin();        
        subject.updateItem(EstimateItem.typeId, estimateItem, "description", trackableChangeUpdate, ChangeMethod.RowUpdate);
        expect(estimateItem.lastModifiedOn).toBeDefined();
        expect(estimateItem.lastModifiedBy).toBeDefined();
        expect(estimateItem.lastModifiedById).toBeDefined();
    });

    it('should update TotalsPageItem when there are pending updates', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        let trackableChangeUpdate = new TrackableChangeUpdate("subtotal3", "subtotal3", TotalsPageItem.typeId, "name");
        const totalsPageItem = new TotalsPageItem('estimate', 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
        totalsPageItem.lastModifiedOn = undefined;        
        totalsPageItem.lastModifiedBy = undefined;        
        totalsPageItem.lastModifiedById = undefined;
        subject.batchUpdateBegin();        
        subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);
        expect(totalsPageItem.lastModifiedOn).toBeDefined();
        expect(totalsPageItem.lastModifiedBy).toBeDefined();
        expect(totalsPageItem.lastModifiedById).toBeDefined();
    });


    it('should add TotalsPageItem', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        expect(subject).toBeDefined();
        expect(subject.estimateTotalsService).toBeDefined();

        const totalsPageItem = new TotalsPageItem(estimate, 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
        subject.addItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowPaste);

        spyOn(totalSvc, 'createEstimateTotals').and.returnValue(throwError('error') as any);
        subject.addItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowPaste);
        expect(subject.isBusyAdding()).toBeFalsy();
    });

    it('should update TotalsPageItem', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        let trackableChangeUpdate = new TrackableChangeUpdate("subtotal3", "subtotal3", TotalsPageItem.typeId, "name");
         
        expect(subject).toBeDefined();

        const totalsPageItem = new TotalsPageItem('estimate', 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
        subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);

        spyOn(totalSvc, 'updateEstimateTotalsById').and.returnValue(throwError('error') as any);
        subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);

        subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);

        const totalsPageRowItem = new TotalsPageRowItem(new Estimate('1'),'id','addon');
        totalsPageRowItem.totalsPageItem = new TotalsPageItem(totalsPageRowItem.estimate, totalsPageRowItem.id, 'Total', 1, 0, 0, []);

        trackableChangeUpdate = new TrackableChangeUpdate("id", "id", TotalsPageItem.typeId, "name");

        //spyOn(totalsPageRowItem.estimate.totalsPageItems.getAll(),"find").and.returnValue(totalsPageItem);
        subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        subject.updateItem(TypeId.TotalsPageRowItem, totalsPageRowItem, "name", trackableChangeUpdate, ChangeMethod.CellEdit);

        // else path
        subject.updateItem(TypeId.CostCenter, totalsPageItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);
    });

    it('should delete TotalsPageItem', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        expect(subject).toBeDefined();

        const totalsPageItem = new TotalsPageItem(estimate, 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
        subject.deleteItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowDelete);

        spyOn(totalSvc, 'deleteEstimateTotalsById').and.returnValue(throwError('error') as any);
        subject.deleteItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowDelete);
    });

    it('should add WbsItemIntersects', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

        expect(subject).toBeDefined();
        expect(subject.wbsLoadSave).toBeDefined();

        const wbsItem = new WbsItem(estimate, 'wbsId', 'wbsCode', 'wbsName');
        subject.addItem(TypeId.WbsItem, wbsItem, ChangeMethod.RowPaste);

        spyOn(wbsLoadSave, 'addOrUpdateWbsEstimateIntersects').and.returnValue(throwError('error') as any);
        subject.addItem(TypeId.WbsItem, wbsItem, ChangeMethod.RowPaste);
    });

    it('should update WbsItemIntersects', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        let trackableChangeUpdate = new TrackableChangeUpdate("wbsId", "wbsId", WbsItem.typeId, "name");

        expect(subject).toBeDefined();

        const wbsItem = new WbsItem(estimate, 'wbsId', 'wbsCode', 'wbsName');
        subject.updateItem(TypeId.WbsItem, wbsItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);

        spyOn(wbsLoadSave, 'addOrUpdateWbsEstimateIntersects').and.returnValue(throwError('error') as any);
        subject.updateItem(TypeId.WbsItem, wbsItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);

        subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        subject.updateItem(TypeId.WbsItem, wbsItem, "name", trackableChangeUpdate, ChangeMethod.RowUpdate);

        trackableChangeUpdate = new TrackableChangeUpdate("wbsId", "wbsId", WbsItem.typeId, "name");
    });

    it('should delete WbsItemIntersects', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        expect(subject).toBeDefined();

        const wbsItem = new WbsItem(estimate, 'wbsId', 'wbsCode', 'wbsName');
        subject.deleteItem(TypeId.WbsItem, wbsItem, ChangeMethod.RowDelete);

        spyOn(wbsLoadSave, 'deleteWbsEstimateIntersects').and.returnValue(throwError('error') as any);
        subject.deleteItem(TypeId.WbsItem, wbsItem, ChangeMethod.RowDelete);
    });

    describe('stripGrossFields', () => {
      it('should strip gross fields', () => {
        let subject = new EstimateItem(estimate, '1');
        subject.grossTotal = 11;
        subject.grossUnitCost = 22;
        let costItem = subject.createCostItem(new CostType(estimate, '2', 'Labor', 'Labor'));
        costItem.grossTotal = 33;
        costItem.grossUnitCost = 44;

        let stripped = EstimateDataAccess.stripGrossFields(subject);
        costItem = stripped.costItemsByCode['Labor'];

        expect(stripped.grossTotal).toBeUndefined();
        expect(stripped.grossUnitCost).toBeUndefined();

        expect(costItem.grossTotal).toBeUndefined();
        expect(costItem.grossUnitCost).toBeUndefined();
      });
    });


    it('should batch delete', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        expect(subject).toBeDefined();

        // Test handing empty batch
        subject.batchDeleteBegin();
        subject.batchDeleteEnd(() => {});

        subject.batchDeleteBegin();
        subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
        subject.batchDeleteEnd(() => {});

        subject.batchDeleteBegin();
        subject.deleteItem(TypeId.WbsItem, new WbsItem(estimate, "item"), ChangeMethod.RowDelete);
        subject.batchDeleteEnd(() => {});

        subject.batchDeleteBegin();
        subject.deleteItem(TypeId.TotalsPageItem, new TotalsPageItem(estimate, "subtotal3", "Total", 1, 0, 0, ["subtotal"]), ChangeMethod.RowDelete);
        subject.batchDeleteEnd(() => {});
    });

    it('should batch delete - service errors', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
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
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, undefined, undefined, undefined);
        expect(subject).toBeDefined();

        // Test handing empty batch
        subject.batchAddBegin();
        subject.batchAddEnd(() => {});

        subject.batchAddBegin();
        subject.addItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowAdd);
        subject.batchAddEnd(() => {});

    });
    
    it('should apply estimateItems from trackableChanges in batchAddEnd', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        let estimateItem = new EstimateItem(estimate, 'item1');
        let estimateItem2 = new EstimateItem(estimate, 'item2');

        // Clear any existing items to ensure clean state
        const existingItems = subject.estimate.estimateItems.getAll();
        existingItems.forEach(item => {
            subject.estimate.estimateItems.removeById(item.id);
        });

        const trackableChangeAddRecordSpy = spyOn<any>(subject, 'trackableChangeAddRecord').and.callThrough();
        
        spyOn(subject, 'applyEstimateItemChanges').and.callFake((trackableChanges, _) => {
            expect(trackableChanges.length).toBe(2);
            expect(trackableChanges[0]).toBeInstanceOf(TrackableChangeAddRecord);
            expect(trackableChanges[1]).toBeInstanceOf(TrackableChangeAddRecord);
            
            // Make sure the first track change is for estimateItem
            const firstChange = trackableChanges[0] as TrackableChangeAddRecord;
            expect(firstChange.baseItemId).toBe(subject.estimateId);
            expect(firstChange.typeIdOfRecord).toBe(EstimateItem.typeId);
            
            // Make sure the second track change is for estimateItem2
            const secondChange = trackableChanges[1] as TrackableChangeAddRecord;
            expect(secondChange.baseItemId).toBe(subject.estimateId);
            expect(secondChange.typeIdOfRecord).toBe(EstimateItem.typeId);
        });

        subject.batchAddBegin();
        subject.addItem(TypeId.EstimateItem, estimateItem, ChangeMethod.RowAdd);
        subject.addItem(TypeId.EstimateItem, estimateItem2, ChangeMethod.RowAdd);
        subject.batchAddEnd();
        
        expect(trackableChangeAddRecordSpy).toHaveBeenCalledTimes(2);
        expect(trackableChangeAddRecordSpy.calls.argsFor(0)[0]).toEqual(estimateItem.toDto());
        expect(trackableChangeAddRecordSpy.calls.argsFor(1)[0]).toEqual(estimateItem2.toDto());
        expect(subject.estimate.estimateItems.getAll().length).toBe(2);
        
        // Verify the estimate items were updated correctly
        expect(estimateItem.createdBy).toBe(subject.userName);
        expect(estimateItem.createdById).toBe(subject.userEmail);
        expect(estimateItem2.createdBy).toBe(subject.userName);
        expect(estimateItem2.createdById).toBe(subject.userEmail);
    });

    it('should batch add - service errors', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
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
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        let trackableChangeUpdate = new TrackableChangeUpdate("item", "item", EstimateItem.typeId, "description");
        let trackableChangeUpdateT = new TrackableChangeUpdate("item", "item", TotalsPageItem.typeId, "name");
        let trackableChangeUpdateW = new TrackableChangeUpdate("item", "item", WbsItem.typeId, "name");

        expect(subject).toBeDefined();

        // Test handing empty batch
        subject.batchUpdateBegin();
        subject.batchUpdateEnd(() => {});

        //subject.wbsChangeCodeName = 'wbsItemsByCode';
        subject.batchUpdateBegin();
        subject.updateItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), 'description', trackableChangeUpdate, ChangeMethod.RowUpdate);
        subject.batchUpdateEnd(() => {});


        subject.batchUpdateBegin();
        subject.updateItem(TypeId.WbsItem, new WbsItem(estimate, "item"), "name", trackableChangeUpdateW, ChangeMethod.RowUpdate);
        subject.batchUpdateEnd(() => {});

        subject.batchUpdateBegin();
        subject.updateItem(TypeId.TotalsPageItem, new TotalsPageItem(estimate, "subtotal3", "Total", 1, 0, 0, ["subtotal"]), "name", trackableChangeUpdateT, ChangeMethod.RowUpdate);
        subject.batchUpdateEnd(() => {});
    });

    it('should batch update - service errors', () => {
        let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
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
        const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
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

    describe('processChunkedEstimateItems', () => {
        it('should process items in chunks when there are many trackable changes', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
            
            subject.maxItemsPerBatch = 2;
            subject.concurrencyLimit = 2;
            
            const estimateItem1 = new EstimateItem(subject.estimate, "item1");
            const estimateItem2 = new EstimateItem(subject.estimate, "item2");
            const estimateItem3 = new EstimateItem(subject.estimate, "item3");
            const estimateItem4 = new EstimateItem(subject.estimate, "item4");
            
            const trackableChanges = [
                new TrackableChangeAddRecord(estimateItem1, ChangeMethod.RowAdd),
                new TrackableChangeAddRecord(estimateItem2, ChangeMethod.RowAdd),
                new TrackableChangeAddRecord(estimateItem3, ChangeMethod.RowAdd),
                new TrackableChangeAddRecord(estimateItem4, ChangeMethod.RowAdd)
            ];
            
            const addEstimateItemsSpy = spyOn(eiSvc, 'addEstimateItems').and.returnValue(of([]));
            
            const result = (subject as any).processChunkedEstimateItems(trackableChanges);
            
            let completed = false;
            result.subscribe({
                next: (data) => {
                    expect(data).toBeDefined();
                },
                complete: () => {
                    completed = true;
                }
            });
            
            expect(addEstimateItemsSpy).toHaveBeenCalledTimes(2); // Should be called twice due to batch size of 2
            expect(completed).toBeTruthy();
            
            const firstCallArgs = addEstimateItemsSpy.calls.argsFor(0)[0] as string[];
            expect(firstCallArgs).toHaveSize(2);
            expect(firstCallArgs[0]).toContain("item1");
            expect(firstCallArgs[1]).toContain("item2");
            
            const secondCallArgs = addEstimateItemsSpy.calls.argsFor(1)[0] as string[];
            expect(secondCallArgs).toHaveSize(2);
            expect(secondCallArgs[0]).toContain("item3");
            expect(secondCallArgs[1]).toContain("item4");
        });
        
        it('should handle empty arrays correctly', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
            const addEstimateItemsSpy = spyOn(eiSvc, 'addEstimateItems');
            
            const result = (subject as any).processChunkedEstimateItems([]);
            
            result.subscribe({
                next: (data) => {
                    expect(data).toBeNull();
                }
            });
            expect(addEstimateItemsSpy).not.toHaveBeenCalled();
        });
        
        it('should handle error cases appropriately', () => {
            let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
            
            const estimateItem = new EstimateItem(subject.estimate, "errorItem");
            const trackableChanges = [new TrackableChangeAddRecord(estimateItem, ChangeMethod.RowAdd)];
            
            const testError = new Error('Test error');
            spyOn(eiSvc, 'addEstimateItems').and.returnValue(throwError(() => testError));
            
            const result = (subject as any).processChunkedEstimateItems(trackableChanges);
            
            let errorCaught = false;
            result.subscribe({
                error: (error) => {
                    expect(error).toBe(testError);
                    errorCaught = true;
                }
            });
            
            expect(errorCaught).toBeTruthy();
        });
    });
});