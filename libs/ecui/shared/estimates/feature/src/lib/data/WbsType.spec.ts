import { EstimateItem } from './EstimateItem';
import { Estimate } from "./Estimate"
import { WbsType } from "./WbsType";
import { EstimateDataSource } from './EstimateDataSource';
import { TypeId } from './TypeId';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
// import { TranslocoTestingModule } from "@ngneat/transloco";
// import { async, TestBed } from "@angular/core/testing";
// import { TranslocoHelper } from './WbsItem.spec';

describe('WbsType', () => {
    let estimate: Estimate;
    let estimateItem: EstimateItem;
    let wbsType: WbsType;

    // beforeEach(async(() => {
    //     TestBed.configureTestingModule({
    //         imports: [
    //           TranslocoTestingModule.forRoot({
    //             langs: { en: {} },
    //             translocoConfig: {
    //               availableLangs: ['en'],
    //                defaultLang: 'en',
    //             }
    //           }),
    //         ],
    //         providers: [TranslocoHelper.getServiceStub()]
    //     }).compileComponents();
    // }));

    beforeEach(() => {
        estimate = new Estimate("@test", "test estimate");
        EstimateDataSource.buildMockEstimate(estimate);
    });

    it('should be created', () => {
        expect(WbsType.defaultRecord()).toBeDefined();
        WbsType.resetDefaults();
        expect(WbsType.defaultObject()).toBeDefined();
        WbsType.resetDefaults();
        
        wbsType = new WbsType(estimate.id, "1", "MasterFormat 2", "MasterFormat_2");
        expect(wbsType).toBeTruthy();
        expect(wbsType.defaultObjectKeys().length).toBeTruthy();

        wbsType.wbsItems = estimate.wbsItems;
        // TODO: Fix it: TypeError: Cannot read property 'length' of undefined
        //expect(wbsType.wbses.length).toEqual(estimate.wbsItems.length);
        expect(wbsType.isJobCostCategoryType).toBeFalsy();
        expect(wbsType.isHierarchyHeadPlaceholderType).toBeFalsy();
        expect(wbsType.title).toBeDefined();
        expect(wbsType.wbses).toBeDefined();

        const child = new WbsType(estimate.id, "2", "MasterFormat 3", "MasterFormat_3", 1, wbsType);
        expect(child).toBeDefined();
    });

    it('to dto', () => {
        const recs = estimate.wbsTypes.getAll();

        const subject = recs[0];
        const dto = subject.toDto();

        const dtoExpected: string = dto[FieldPath.nameof<WbsType>("name")];
        expect(subject.name).toEqual(dtoExpected);
    });

    it('to dto sparse', () => {
        const recs = estimate.wbsTypes.getAll();

        const subject = recs[0];
        subject.name = undefined;
        const dto = subject.toDto(true);

        const dtoExpected = undefined;
        expect(subject.name).toEqual(dtoExpected);
    });


    it('to dto sparse', () => {
        const recs = estimate.wbsTypes.getAll();

        const subject = recs[0];
        const dto = subject.toDto();

        const dtoExpected: string = dto[FieldPath.nameof<WbsType>("name")];
        expect(subject.name).toEqual(dtoExpected);
    });

    it('from dto replace', () => {
        const recs = estimate.wbsTypes.getAll();

        const subject = recs[0];
        const dto = subject.toDto();

        subject.name = "goodbye";
        dto[FieldPath.nameof<WbsType>("name")] = "hello";

        subject.fromDto(dto, false);
        expect(subject.name).toEqual("hello");
    });
    
    it('from dto undefined', () => {
        const recs = estimate.wbsTypes.getAll();

        const subject = recs[0];
        const dto = subject.toDto();

        subject.name = "goodbye";
        dto[FieldPath.nameof<WbsType>("name")] = undefined;
        subject.fromDto(dto, false);
        expect(subject.name).toEqual("");
    });

    it('from dto undefined sparse', () => {
        const recs = estimate.wbsTypes.getAll();

        const subject = recs[0];
        const dto = subject.toDto();

        subject.name = "goodbye";
        dto[FieldPath.nameof<WbsType>("name")] = undefined;
        subject.fromDto(dto, true);
        expect(subject.name).toEqual("goodbye");
    });

    it('getters/setters', () => {
        const recs = estimate.wbsTypes.getAll();
        const wbsType = recs[0];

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
        const recs = estimate.wbsTypes.getAll();
        const wbsType = recs[0];

        expect(wbsType.code).toBeTruthy();

        expect(wbsType.wbsItemsHaveCodes).toBeTruthy();
        expect(wbsType.typeDisplayName).toBeTruthy();
        expect(wbsType.getAllChildren(TypeId.WbsItem)).toBeTruthy();
    });

    it('getFieldValue',() => {
        const wbsType = new WbsType(estimate,'1','wbstype','101');
        const wbsitem = estimate.wbsItems.getAll()[0];

        const ei = estimate.estimateItems.getAll()[0];
        wbsType.connectWbsItemToEstimateItem(ei, wbsitem);
        expect(wbsType.getFieldValue('code')).toEqual('101');
        // else path
        ei.wbsItemsByCode = undefined;
        wbsType.connectWbsItemToEstimateItem(ei, wbsitem);
    });

    it('recalcOnFieldChange',()=>{
        const wbsType = new WbsType(estimate,'1','wbstype','101');
        expect(wbsType.recalcOnFieldChange('code', "", "")).toBeDefined();
    });
});