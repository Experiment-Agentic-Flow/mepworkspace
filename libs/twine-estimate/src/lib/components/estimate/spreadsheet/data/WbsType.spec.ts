import "../common/extensions/ArrayExtensions";
import "../common/extensions/StringExtensions";
import "../common/extensions/ObjectExtensions";

import { EstimateItem, EstimateItemBase, EstimateItemGroupRow } from './EstimateItem';
import { Estimate } from "./Estimate"
import { CostItem } from "./CostItem"
import { WbsItem } from "./WbsItem"
import { WbsItemLike } from "./WbsLike"
import { WbsType } from "./WbsType";
import { WbsTypeFlags } from "./WbsTypeFlags"
import { ViewRec, ViewGroupRec, ViewRecGroupType } from '../view/ViewRec';
import { ConditionCriteria } from '../field/ConditionInfo';
import { ViewState } from '../view/ViewState';
import { FieldPath } from '../field/FieldPath';
import { EstimateDataSource } from './EstimateDataSource';
import { TypeId } from './TypeId';
// import { TranslocoTestingModule } from "@ngneat/transloco";
// import { async, TestBed } from "@angular/core/testing";
// import { TranslocoHelper } from './WbsItem.spec';

describe('WbsType', () => {
    let estimate: Estimate;
    let estimateItem: EstimateItem;
    let wbsType: WbsType;

    // beforeEach(async(() => {
    //     TestBed.configureTestingModule({
    //         imports: [TranslocoTestingModule],
    //         providers: [TranslocoHelper.getServiceStub()]
    //     }).compileComponents();
    // }));

    beforeEach(() => {
        estimate = new Estimate("@test", "test estimate");//TranslocoHelper.setup();
        EstimateDataSource.buildMockEstimate(estimate);
    });

    it('should be created', () => {
        // no id given
        //estimateItem = new EstimateItem(estimate.id);
        //expect(estimateItem).toBeTruthy();

        // id given
        wbsType = new WbsType(estimate.id, "testid", "MasterFormat 3", "MasterFormat_3");
        expect(wbsType).toBeTruthy();
    });

    it('default record', () => {
        wbsType = WbsType.defaultRecord();
    
        expect(wbsType).toBeTruthy();

        expect(wbsType.defaultObjectKeys().length).toBeTruthy();
        
    });

    it('to dto', () => {
        let recs = estimate.wbsTypes.getAll();
        
        let subject = recs[0];
        let dto = subject.toDto();
        
        let dtoExpected: string = dto[FieldPath.nameof<WbsType>("name")];
        expect(subject.name).toEqual(dtoExpected);
    });

    it('to dto sparse', () => {
        let recs = estimate.wbsTypes.getAll();

        let subject = recs[0];
        subject.name = undefined;
        let dto = subject.toDto(true);

        let dtoExpected = undefined;
        expect(subject.name).toEqual(dtoExpected);
    });

    
    it('to dto sparse', () => {
        let recs = estimate.wbsTypes.getAll();
        
        let subject = recs[0];
        let dto = subject.toDto();
            
        let dtoExpected: string = dto[FieldPath.nameof<WbsType>("name")];
        expect(subject.name).toEqual(dtoExpected);
    });

    it('from dto replace', () => {
        let recs = estimate.wbsTypes.getAll();
    
        let subject = recs[0];
        let dto = subject.toDto();
        
        subject.name = "goodbye";
        dto[FieldPath.nameof<WbsType>("name")] = "hello";

        subject.fromDto(dto, false);
        expect(subject.name).toEqual("hello");

    });


    it('from dto undefined', () => {
        let recs = estimate.wbsTypes.getAll();
    
        let subject = recs[0];
        let dto = subject.toDto();
        
        subject.name = "goodbye";
        dto[FieldPath.nameof<WbsType>("name")] = undefined;
        subject.fromDto(dto, false);
        expect(subject.name).toEqual("");
    });


    it('from dto undefined sparse', () => {
        let recs = estimate.wbsTypes.getAll();
    
        let subject = recs[0];
        let dto = subject.toDto();
        
        subject.name = "goodbye";
        dto[FieldPath.nameof<WbsType>("name")] = undefined;
        subject.fromDto(dto, true);
        expect(subject.name).toEqual("goodbye");
    

    });
  
    it('getters/setters', () => {
       
        let recs = estimate.wbsTypes.getAll();
        let wbsType = recs[0];

        wbsType.wbsItemsHaveCodes = true;
        expect(wbsType.wbsItemsHaveCodes).toBeTruthy();
           
        wbsType.wbsItemsHaveCodes = false;
        expect(wbsType.wbsItemsHaveCodes).toBeFalsy();
 
        wbsType.codeIsKey = true;
        expect(wbsType.codeIsKey).toBeTruthy();
           
        wbsType.codeIsKey = false;
        expect(wbsType.codeIsKey).toBeFalsy();

        wbsType.nameIsKey = true;
        expect(wbsType.nameIsKey).toBeTruthy();
           
        wbsType.nameIsKey = false;
        expect(wbsType.nameIsKey).toBeFalsy();

        wbsType.isKeyType = true;
        expect(wbsType.isKeyType).toBeTruthy();
           
        wbsType.isKeyType = false;
        expect(wbsType.isKeyType).toBeFalsy();
    
    });

    
    it('one liners', () => {
       
        let recs = estimate.wbsTypes.getAll();
        let wbsType = recs[0];

        
        expect(wbsType.code).toBeTruthy();

        expect(wbsType.wbsItemsHaveCodes).toBeTruthy();
        expect(wbsType.typeDisplayName).toBeTruthy();
        expect(wbsType.getAllChildren(TypeId.WbsItem)).toBeTruthy();

           
    });
});


