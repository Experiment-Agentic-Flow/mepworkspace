import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import {
    FieldPath, TrackableChangeUpdate, TrackableChangeAddRecord, TrackableChangeDeleteRecord, HistoryFieldChange, 
    ChangeModel, RepositoryById
} from '@hcworkspace/ecui/utils-common';
import { ConditionCriteria, ChangeType, ChangeMethod, DataType, FieldInfo, ChangeHistoryRow } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoHelper } from "libs/ecui/utils-common/src/lib/test/transloco-helper";
import { Estimate } from '../../../data/Estimate';
import { EstimateItem } from '../../../data/EstimateItem';
import { TotalsPageItem, TotalsPageItemType } from '../../../data/totalspageitem';
import { TotalsPageRowItem } from "../../../data/totalspagerowitem";
import { EstimateFieldsLoader } from "../../../data/EstimateFieldsLoader";
import { EstimateFieldInfoTemplates } from "../../../data/EstimateFieldInfoTemplates";
import { EstimateChangeHelper } from './EstimateChangeHelper';
import { TrackableChangeDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { ViewConditionInfo } from '@hcworkspace/ecui/ui-common'
import { TypeId } from '../../../data/TypeId';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { WbsItem } from "../../../data/WbsItem";

describe(EstimateChangeHelper.name, () => {
    let subject: EstimateChangeHelper;
    const eid = 'eid';
    const uid = 'uid';
    const userName = 'uname';

    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
            ],
            providers: [
                        TranslocoHelper.provide()
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        const translation = TestBed.inject(TranslocoService);
        const allTotalsPageRowItemFields = EstimateFieldsLoader.getTotalsPageRowItemFieldInfos(translation, EstimateFieldInfoTemplates.getTemplateFieldsTotalsPageRowItems(), []);
        const allTotalsPageItemFields = EstimateFieldsLoader.getTotalsPageItemFieldInfos(translation, EstimateFieldInfoTemplates.getTemplateFieldsTotalsPageItems());
        const allEstimateItemFields = EstimateFieldsLoader.getEstimateItemFieldInfos(translation, EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(), [], []);
        const allEstimateFields = EstimateFieldsLoader.getEstimateFieldInfos(translation, EstimateFieldInfoTemplates.getTemplateFieldsEstimate());

        const estimate = new Estimate(eid, 'Test Est');
        estimate.setFieldInfosByTypeId(EstimateItem.typeId, allEstimateItemFields);
        estimate.setFieldInfosByTypeId(TotalsPageItem.typeId, allTotalsPageItemFields);
        estimate.setFieldInfosByTypeId(TotalsPageRowItem.typeId, allTotalsPageRowItemFields);
        estimate.setFieldInfosByTypeId(Estimate.typeId, allEstimateFields);

        subject = new EstimateChangeHelper(translation);
        subject.estimate = estimate;

        const ei = new EstimateItem(eid, '1');
        ei.code = 'code';
        ei.takeoffUnit = 'sqft';
        subject.estimate.estimateItems.add(ei);

        let tpi = new TotalsPageItem(eid, '1');
        tpi.type = TotalsPageItemType.NetCosts;
        tpi.name = 'Net costs';
        subject.estimate.totalsPageItems.add(tpi);

        tpi = new TotalsPageItem(eid, '2');
        tpi.type = TotalsPageItemType.GrandTotal;
        tpi.name = 'Grand Total';
        subject.estimate.totalsPageItems.add(tpi);

        estimate.formulaRepository = new RepositoryById<Formula>();
        let formula = new Formula();
        formula.id = '1';
        formula.name = 'F1';
        estimate.formulaRepository.add(formula);

        formula = new Formula();
        formula.id = '2';
        formula.name = 'F2';
        estimate.formulaRepository.add(formula);
    });

    it('should work for estimate', () => {
        [
            {name: 'name', value: 'Est Name'},
            {name: 'info.projectSize', value: 1000},
            {name: 'info.projectUnit', value: 'm2'}
        ].forEach(pair => {
            const fieldName = pair.name;
            const tcu = new TrackableChangeUpdate(eid, eid, Estimate.typeId, fieldName);
            tcu.addFieldChange(fieldName, undefined, pair.value);

            const cm = subject.toChangeModel(uid, userName, tcu);
            expect(cm).toBeDefined();
            expect(cm.values.length).toBe(1);
            expect(cm.values[0].fieldName).toBe(tcu.baseChangeFieldName);
        });
        // else path
        subject.estimate = undefined;
    });

    it('should work for estimate item', () => {
        const ei = subject.estimate.estimateItems.getById('1');
        const tcu = new TrackableChangeUpdate(ei.id, ei.id, EstimateItem.typeId, undefined);
        tcu.addFieldChange(FieldPath.nameof<EstimateItem>('takeoffUnit'), 'sqft', 'm2');
        tcu.addFieldChange(FieldPath.nameof<EstimateItem>('takeoffQuantity'), 0, 1);
        tcu.addFieldChange(FieldPath.nameof<EstimateItem>('takeoffQuantityMultiplier'), 1, 0);
        tcu.addFieldChange(FieldPath.nameof<EstimateItem>('wbsItemsByCode'),
            {wbsItemsByCode: {'code1': {code: 'code1', name: 'name1'}}},
            {wbsItemsByCode: {'code2': {code: 'code2', name: 'name2'}}}
        );
        tcu.addFieldChange(FieldPath.nameof<EstimateItem>('costItemsByCode'),
            {costItemsByCode: {'code1': {code: 'code1', quantity: 1}}},
            {costItemsByCode: {'code2': {code: 'code2', quantity: 2}}}
        );

        let cm = subject.toChangeModel(uid, userName, tcu);
        expect(cm.values.firstOrDefault(v => v.fieldName == "takeoffUnit")).toBeTruthy();
        subject.load(new ChangeHistoryRow(), cm);

        const ca = new TrackableChangeAddRecord(ei);
        cm = subject.toChangeModel(uid, userName, ca);
        expect(cm.values.length).toBeTruthy();
        subject.load(new ChangeHistoryRow(), cm);

        const cd = new TrackableChangeDeleteRecord(ei);
        cm = subject.toChangeModel(uid, userName, cd);
        expect(cm.values.length).toBe(0);
        subject.load(new ChangeHistoryRow(), cm);
    });

    it('should work for totals page item', () => {
        // Add
        const tpi = new TotalsPageItem(subject.estimate, '3', 'Markup', TotalsPageItemType.Markup);
        subject.estimate.totalsPageItems.add(tpi);
        const ca = new TrackableChangeAddRecord(tpi);
        let cm = subject.toChangeModel(uid, userName, ca);
        expect(cm.values.length).toBe(6);

        // Modify
        let tcu = new TrackableChangeUpdate(tpi.id, tpi.id, TotalsPageItem.typeId, 'restrictToCostTypes');
        tcu.addFieldChange(FieldPath.nameof<TotalsPageItem>('restrictToCostTypes'), [], ['Labor']);
        cm = subject.toChangeModel(uid, userName, tcu);
        expect(cm.values.length).toBe(1);

        // Default to Net Costs to Grand Totals to Default
        [{from: '', to: '1'}, {from: '1', to: '2'}, {from: '2', to: ''}].forEach(pair => {
            tcu = new TrackableChangeUpdate(tpi.id, tpi.id, TotalsPageItem.typeId, 'applyToMarkupsAndTotals');
            tcu.addFieldChange('applyToMarkupsAndTotals', [pair.from], [pair.to]);
            cm = subject.toChangeModel(uid, userName, tcu);
            expect(cm.values.length).toBe(1);
            //subject.handleApplyMarkups(tcu);
        });

        tcu = new TrackableChangeUpdate(tpi.id, tpi.id, TotalsPageItem.typeId, 'applyToMarkupsAndTotals');
        tcu.addFieldChange('applyToMarkupsAndTotals', ['1'], []);
        //subject.handleApplyMarkups(tcu);

        tcu = new TrackableChangeUpdate(tpi.id, tpi.id, TotalsPageItem.typeId, 'order');
        subject.handleTotalsPageChange('order', tcu, tpi);
        expect(tcu.toValues.hasOwnProperty('order'));//EstimateChangeHelper.keyChangedEntityName)).toBeTrue();

        // Delete
        const cd = new TrackableChangeDeleteRecord(tpi);
        cm = subject.toChangeModel(uid, userName, cd);
        expect(cm.values.length).toBe(0);
    });

    describe('stringifyFields', () => {
        it('should load trackableChange correctly for different records', () => {
            const projectSizeKey = "sections.estimate.projectSize";
            const trackableChangeUpdate1 = new TrackableChangeUpdate("1", "1", TypeId.EstimateInfo, projectSizeKey, 0, 1000);
            const trackableChangeUpdate2 = new TrackableChangeUpdate("1", "1", EstimateItem.typeId, 'costItemsByCode', {}, {Labor: {}});
            const trackableChangeUpdate3 = new TrackableChangeUpdate("1", "1", TotalsPageItem.typeId, 'restrictToCostTypes', {}, {Labor: {}});
            EstimateChangeHelper.stringifyFields(trackableChangeUpdate1);
            const fromValue1 = trackableChangeUpdate1.fromValues[projectSizeKey];
            expect(typeof fromValue1).not.toBe("string");

            EstimateChangeHelper.stringifyFields(trackableChangeUpdate2);
            const fromValue2 = trackableChangeUpdate2.fromValues['costItemsByCode'];
            expect(typeof fromValue2).toBe("string");

            EstimateChangeHelper.stringifyFields(trackableChangeUpdate3);
            const fromValue3 = trackableChangeUpdate3.fromValues['restrictToCostTypes'];
            expect(typeof fromValue3).toBe("string");
        });
    });

    it('should work w/ EI DTO', () => {
        const ei = subject.estimate.estimateItems.getById('1');
        const dto = new TrackableChangeDto();
        dto.id = '1';
        dto.idOfRecord = ei.id;
        dto.typeIdOfRecord = ei.typeId;
        dto.changeType = ChangeType.Update;
        dto.changeMethod = ChangeMethod.CellEdit;
        dto.baseChangeFieldName = 'code';
        dto.timeStamp = new Date();
        dto.userId = uid;
        dto.userName = userName;
        dto.fromValues = {
            code: undefined, costItemsByCode: "{}", wbsItemsByCode: JSON.stringify(undefined),
            imageName: undefined, memo: undefined, note: undefined, isTaxable: undefined
        };
        dto.toValues = {
            code: 'Code', costItemsByCode: "{}", wbsItemsByCode: JSON.stringify({'UniFormat_1#UniFormat': {code: 'A', name: 'Name'}}),
            imageName: 'image.jpg', memo: 'Memo', note: 'Note', isTaxable: true,
            wbsChangeCodeName: 'wbsItemsByCode'
        };
        dto.addedRecord = null;
        dto.deletedRecord = null;

        const cm = subject.toChangeModelFromDto(subject.estimate, dto);
        expect(cm).toBeDefined();

        dto.fromValues = {
            code: 'Code', costItemsByCode: "{}", wbsItemsByCode: JSON.stringify({'UniFormat_1#UniFormat': {code: 'A'}})
        };
        dto.fromValues = {
            code: 'Code1', costItemsByCode: "{}", wbsItemsByCode: JSON.stringify({'UniFormat_1#UniFormat': {code: 'B'}})
        };

        dto.deletedRecord = ei;
        subject.toChangeModelFromDto(subject.estimate, dto);

        dto.addedRecord = ei;
        subject.toChangeModelFromDto(subject.estimate, dto);

        ei.assemblyHeaderId = 'header';
        subject.toChangeModelFromDto(subject.estimate, dto);
    });

    it('should work w/ TPI DTO', () => {
        const dto = new TrackableChangeDto();
        dto.id = '1';
        dto.idOfRecord = '3';
        dto.typeIdOfRecord = TypeId.TotalsPageItem;
        dto.changeType = ChangeType.Update;
        dto.changeMethod = ChangeMethod.CellEdit;
        dto.baseChangeFieldName = 'code';
        dto.timeStamp = new Date();
        dto.userId = uid;
        dto.userName = userName;
        dto.fromValues = {
            restrictToCostTypes: "[]", applyToMarkupsAndTotals: "[]", applyToMarkupsAndTotalsText: 'Default',
            conditions: [new ViewConditionInfo(TypeId.EstimateItem, 'code', 'Code', DataType.String, ConditionCriteria.None)],
            order: 1, isDeleted: false
        };
        dto.toValues = {
            restrictToCostTypes: JSON.stringify(['1']),
            applyToMarkupsAndTotals: JSON.stringify(['1']), applyToMarkupsAndTotalsText: '1 Net Costs',
            conditions: [],
            order: 2, isDeleted: true
        };
        dto.addedRecord = null;
        dto.deletedRecord = null;

        const cm = subject.toChangeModelFromDto(subject.estimate, dto);
        expect(cm).toBeDefined();
    });

    it('Coverage', () => {
        const wbsKey = 'wbsItemsByCode';
        // subject.wbsChangeCodeName = wbsKey;
        const fromWbs =  {code: 'A', name: 'Name1'};
        const toWbs =  {code: 'B', name: 'Name2'};
        Object.setPrototypeOf(fromWbs, WbsItem.prototype);
        Object.setPrototypeOf(toWbs, WbsItem.prototype);

        const fc = new HistoryFieldChange(new FieldInfo('wbsItemsByCode.dummycode', 'Display Name', DataType.Object),fromWbs, toWbs);
        subject.initHandlers(fc, EstimateItem.typeId);

         let entry = subject.createChangeHistoryRowEntry(fc);
         // remove any quotes
         let from = entry.fromValueText.replace('"', "").replace('"', "");
         let to = entry.toValueText.replace('"', "").replace('"', "");
         expect(from).toBe('A Name1');
         expect(to).toBe('B Name2');

        // subject.wbsChangeCodeName = wbsKey + '.code';
        // entry = subject.createChangeHistoryRowEntry(fc);
        // expect(entry.fromValueText).toBe('A');
        // expect(entry.toValueText).toBe('B');

        // subject.wbsChangeCodeName = wbsKey + '.name';
        // entry = subject.createChangeHistoryRowEntry(fc);
        // expect(entry.fromValueText).toBe('Name1');
        // expect(entry.toValueText).toBe('Name2');

        fc.toValue = {code: '', name: ''};
        entry = subject.createChangeHistoryRowEntry(fc);

        const dto = {timeStamp: '3/9/2022', changeType: 0};
        const cm = new ChangeModel();
        EstimateChangeHelper.fixDto(dto as any, cm);

        delete dto.timeStamp;
        [1,2,3].forEach(ct => {
            dto.changeType = ct;
            EstimateChangeHelper.fixDto(dto as any, cm);
        });

        // const k1 = 'formulaId';
        // const k2 = 'formulaName';
         const ei = subject.estimate.estimateItems.getById('1');
        // const tcu = new TrackableChangeUpdate('id', 'id', EstimateItem.typeId, k1);
        // tcu.addFieldChange(k1, '', '1');

        // EstimateChangeHelper.beforeUpdateItem(tcu, ei);
        // expect(tcu.baseChangeFieldName).toBe(k2);
        // expect(tcu.toValues[k2]).toBe('F1');
        // expect(tcu.toValues[k1]).toBeUndefined();

        // tcu.addFieldChange(k1, '1', '2');
        // EstimateChangeHelper.beforeUpdateItem(tcu, ei);
        // expect(tcu.toValues[k2]).toBe('F2');

        // tcu.addFieldChange(k1, '2', '');
        // EstimateChangeHelper.beforeUpdateItem(tcu, ei);
        // expect(tcu.toValues[k2]).toBe('');

        // Convert costItemsByCode.$costType.flags to .conversionUnit
        const tcu = new TrackableChangeUpdate('id', 'id', EstimateItem.typeId, "costItemsByCode.Labor.flags");
        tcu.fromValues = { costItemsByCode: {Labor: {flags: 0}}};
        tcu.toValues = { costItemsByCode: {Labor: {flags: 1}}};
        EstimateChangeHelper.beforeUpdateItem(tcu, ei);

        tcu.fromValues = { costItemsByCode: {Labor: {flags: 1}}};
        tcu.toValues = { costItemsByCode: {Labor: {flags: 0}}};
        EstimateChangeHelper.beforeUpdateItem(tcu, ei);
    });
})
