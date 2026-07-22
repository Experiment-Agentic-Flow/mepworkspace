import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import {
  FieldPath,
  TrackableChangeUpdate,
  TrackableChangeAddRecord,
  TrackableChangeDeleteRecord,
  HistoryFieldChange,
  ChangeModel,
  RepositoryById,
} from '@hcworkspace/ecui/utils-common';
import {
  ConditionCriteria,
  ChangeType,
  ChangeMethod,
  DataType,
  FieldInfo,
  ChangeHistoryRow,
} from '@hcworkspace/ecui/utils-common-model';
import { Estimate, EstimateInfo } from '../../../data/estimate';
import { EstimateItem } from '../../../data/estimate-item';
import { TotalsPageItem, TotalsPageItemType } from '../../../data/totalspageitem';
import { TotalsPageRowItem } from '../../../data/totals-page-row-item';
import { EstimateFieldsLoader } from '../../../data/EstimateFieldsLoader';
import { EstimateFieldInfoTemplates } from '../../../data/EstimateFieldInfoTemplates';
import { EstimateChangeHelper } from './EstimateChangeHelper';
import { TrackableChangeDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { ViewConditionInfo } from '@hcworkspace/ecui/ui-common';
import { TypeId } from '../../../data/TypeId';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { WbsItem } from '../../../data/WbsItem';
import { CostType } from '../../../data/cost-type';

describe(EstimateChangeHelper.name, () => {
  let subject: EstimateChangeHelper;
  const eid = 'eid';
  const uid = 'uid';
  const userName = 'uname';
  let estimate: Estimate;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    const translation = TestBed.inject(TranslocoService);
    const allTotalsPageRowItemFields = EstimateFieldsLoader.getTotalsPageRowItemFieldInfos(
      translation,
      EstimateFieldInfoTemplates.getTemplateFieldsTotalsPageRowItems(),
      []
    );
    const allTotalsPageItemFields = EstimateFieldsLoader.getTotalsPageItemFieldInfos(
      translation,
      EstimateFieldInfoTemplates.getTemplateFieldsTotalsPageItems()
    );
    const allEstimateItemFields = EstimateFieldsLoader.getEstimateItemFieldInfos(
      translation,
      EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(),
      [],
      []
    );
    const allEstimateFields = EstimateFieldsLoader.getEstimateFieldInfos(
      translation,
      EstimateFieldInfoTemplates.getTemplateFieldsEstimate()
    );

    estimate = new Estimate(eid, 'Test Est');
    estimate.setFieldInfosByTypeId(EstimateItem.typeId, allEstimateItemFields);
    estimate.setFieldInfosByTypeId(TotalsPageItem.typeId, allTotalsPageItemFields);
    estimate.setFieldInfosByTypeId(TotalsPageRowItem.typeId, allTotalsPageRowItemFields);
    estimate.setFieldInfosByTypeId(Estimate.typeId, allEstimateFields);

    subject = new EstimateChangeHelper(translation);
    subject.setEstimate(estimate);

    const ei = new EstimateItem(eid, '1');
    ei.code = 'code';
    ei.takeoffUnit = 'sqft';
    estimate.estimateItems.add(ei);

    let tpi = new TotalsPageItem(eid, '1');
    tpi.type = TotalsPageItemType.NetCosts;
    tpi.name = 'Net costs';
    estimate.totalsPageItems.add(tpi);

    tpi = new TotalsPageItem(eid, '2');
    tpi.type = TotalsPageItemType.GrandTotal;
    tpi.name = 'Grand Total';
    estimate.totalsPageItems.add(tpi);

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

  describe('toChangeModel', () => {
    it('should create ChangeModel with correct userId, userName, objectId, and field values when processing Estimate fields', () => {
      [
        { name: 'name', value: 'Est Name' },
        { name: 'estimateInfo.sections.jobEstimate.jobSize', value: 1000 },
        { name: 'estimateInfo.sections.jobEstimate.jobUnit', value: 'm2' },
      ].forEach((pair) => {
        const fieldName = pair.name;
        const tcu = new TrackableChangeUpdate(eid, eid, Estimate.typeId, fieldName);
        tcu.addFieldChange(fieldName, undefined, pair.value);

        const cm = subject.toChangeModel(uid, userName, tcu);
        expect(cm).toBeDefined();
        expect(cm.userId).toBe(uid);
        expect(cm.userName).toBe(userName);
        expect(cm.objectId).toBe(eid);
        expect(cm.objectTypeId).toBe(Estimate.typeId);
        expect(cm.values.length).toBe(1);
        expect(cm.values[0].fieldName).toBe(tcu.baseChangeFieldName);
      });
    });

    it('should use typeId-specific translation key in changeMethodText when changeMethod is Edit', () => {
      const pairs = [
        { typeId: Estimate.typeId, text: 'editItemByType.estimate' },
        { typeId: TotalsPageItem.typeId, text: 'editItemByType.totalsPageItem' },
        { typeId: EstimateItem.typeId, text: 'editItemByType.estimateItem' },
      ];

      pairs.forEach((pair) => {
        const fieldName = 'name';
        const tcu = new TrackableChangeUpdate(eid, eid, pair.typeId, fieldName);
        tcu.addFieldChange(fieldName, undefined, 'Joe');
        tcu.changeMethod = ChangeMethod.Edit;
        const cm = subject.toChangeModel(uid, userName, tcu);
        expect(cm.changeMethodText).toContain(pair.text);
      });
    });

    it('should create ChangeModel with matching field changes when processing EstimateItem TrackableChange', () => {
      const ei = estimate.estimateItems.getById('1');
      const tcu = new TrackableChangeUpdate(ei.id, ei.id, EstimateItem.typeId, undefined);
      tcu.addFieldChange(FieldPath.nameof<EstimateItem>('takeoffUnit'), 'sqft', 'm2');
      tcu.addFieldChange(FieldPath.nameof<EstimateItem>('takeoffQuantity'), 0, 1);
      tcu.addFieldChange(FieldPath.nameof<EstimateItem>('takeoffQuantityMultiplier'), 1, 0);
      tcu.addFieldChange(
        FieldPath.nameof<EstimateItem>('wbsItemsByCode'),
        { wbsItemsByCode: { code1: { code: 'code1', name: 'name1' } } },
        { wbsItemsByCode: { code2: { code: 'code2', name: 'name2' } } }
      );
      tcu.addFieldChange(
        FieldPath.nameof<EstimateItem>('costItemsByCode'),
        { costItemsByCode: { code1: { code: 'code1', quantity: 1 } } },
        { costItemsByCode: { code2: { code: 'code2', quantity: 2 } } }
      );

      let cm = subject.toChangeModel(uid, userName, tcu);
      expect(cm.values.find((v) => v.fieldName == 'takeoffUnit')).toBeTruthy();
      expect(cm.objectId).toBe(ei.id);
      expect(cm.objectTypeId).toBe(EstimateItem.typeId);
      (subject as any).load(new ChangeHistoryRow(), cm);

      const ca = new TrackableChangeAddRecord(ei);
      cm = subject.toChangeModel(uid, userName, ca);
      expect(cm.values.length).toBeGreaterThan(0);
      expect(cm.objectId).toBe(ei.id);
      (subject as any).load(new ChangeHistoryRow(), cm);

      const cd = new TrackableChangeDeleteRecord(ei);
      cm = subject.toChangeModel(uid, userName, cd);
      expect(cm.values.length).toBe(0);
      expect(cm.objectId).toBe(ei.id);
      (subject as any).load(new ChangeHistoryRow(), cm);
    });

    it('should create ChangeModel with correct values when processing TotalsPageItem changes', () => {
      // Add
      const tpi = new TotalsPageItem(estimate, '3', 'Markup', TotalsPageItemType.Markup);
      estimate.totalsPageItems.add(tpi);
      const ca = new TrackableChangeAddRecord(tpi);
      let cm = subject.toChangeModel(uid, userName, ca);
      expect(cm.values.length).toBe(6);

      // Modify
      let tcu = new TrackableChangeUpdate(tpi.id, tpi.id, TotalsPageItem.typeId, 'restrictToCostTypes');
      tcu.addFieldChange(FieldPath.nameof<TotalsPageItem>('restrictToCostTypes'), [], ['Labor']);
      cm = subject.toChangeModel(uid, userName, tcu);
      expect(cm.values.length).toBe(1);

      // Default to Net Costs to Grand Totals to Default
      [
        { from: '', to: '1' },
        { from: '1', to: '2' },
        { from: '2', to: '' },
      ].forEach((pair) => {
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
      expect(tcu.toValues.hasOwnProperty('order')).toBe(false);

      // Delete
      const cd = new TrackableChangeDeleteRecord(tpi);
      cm = subject.toChangeModel(uid, userName, cd);
      expect(cm.values.length).toBe(0);
    });
  });

  describe('stringifyFields', () => {
    it('should stringify object fields for EstimateItem and TotalsPageItem types but not for Estimate type', () => {
      const jobSizeKey = 'sections.jobEstimate.jobSize';
      const trackableChangeUpdate1 = new TrackableChangeUpdate('1', '1', TypeId.EstimateInfo, jobSizeKey, 0, 1000);
      const trackableChangeUpdate2 = new TrackableChangeUpdate(
        '1',
        '1',
        EstimateItem.typeId,
        'costItemsByCode',
        {},
        { Labor: {} }
      );
      const trackableChangeUpdate3 = new TrackableChangeUpdate(
        '1',
        '1',
        TotalsPageItem.typeId,
        'restrictToCostTypes',
        {},
        { Labor: {} }
      );
      EstimateChangeHelper.stringifyFields(trackableChangeUpdate1);
      const fromValue1 = trackableChangeUpdate1.fromValues[jobSizeKey];
      expect(typeof fromValue1).not.toBe('string');

      EstimateChangeHelper.stringifyFields(trackableChangeUpdate2);
      const fromValue2 = trackableChangeUpdate2.fromValues['costItemsByCode'];
      expect(typeof fromValue2).toBe('string');

      EstimateChangeHelper.stringifyFields(trackableChangeUpdate3);
      const fromValue3 = trackableChangeUpdate3.fromValues['restrictToCostTypes'];
      expect(typeof fromValue3).toBe('string');
    });
  });

  describe('toChangeModelFromDto', () => {
    it('should work w/ EI DTO', () => {
      // COVERAGE_ONLY
      const ei = estimate.estimateItems.getById('1');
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
        code: undefined,
        costItemsByCode: '{}',
        wbsItemsByCode: JSON.stringify(undefined),
        imageName: undefined,
        memo: undefined,
        note: undefined,
        isTaxable: undefined,
      };
      dto.toValues = {
        code: 'Code',
        costItemsByCode: '{}',
        wbsItemsByCode: JSON.stringify({ 'UniFormat_1#UniFormat': { code: 'A', name: 'Name' } }),
        imageName: 'image.jpg',
        memo: 'Memo',
        note: 'Note',
        isTaxable: true,
        wbsChangeCodeName: 'wbsItemsByCode',
      };
      dto.addedRecord = null;
      dto.deletedRecord = null;

      const cm = subject.toChangeModelFromDto(estimate, dto);
      expect(cm).toBeDefined();

      dto.fromValues = {
        code: 'Code',
        costItemsByCode: '{}',
        wbsItemsByCode: JSON.stringify({ 'UniFormat_1#UniFormat': { code: 'A' } }),
      };
      dto.fromValues = {
        code: 'Code1',
        costItemsByCode: '{}',
        wbsItemsByCode: JSON.stringify({ 'UniFormat_1#UniFormat': { code: 'B' } }),
      };

      dto.deletedRecord = ei;
      subject.toChangeModelFromDto(estimate, dto);

      dto.addedRecord = ei;
      subject.toChangeModelFromDto(estimate, dto);

      ei.assemblyHeaderId = 'header';
      subject.toChangeModelFromDto(estimate, dto);
    });

    it('should work w/ TPI DTO', () => {
      // COVERAGE_ONLY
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
        restrictToCostTypes: '[]',
        applyToMarkupsAndTotals: '[]',
        applyToMarkupsAndTotalsText: 'Default',
        conditions: [
          new ViewConditionInfo(TypeId.EstimateItem, 'code', 'Code', DataType.String, ConditionCriteria.None),
        ],
        order: 1,
        isDeleted: false,
      };
      dto.toValues = {
        restrictToCostTypes: JSON.stringify(['1']),
        applyToMarkupsAndTotals: JSON.stringify(['1']),
        applyToMarkupsAndTotalsText: '1 Net Costs',
        conditions: [],
        order: 2,
        isDeleted: true,
      };
      dto.addedRecord = null;
      dto.deletedRecord = null;

      const cm = subject.toChangeModelFromDto(estimate, dto);
      expect(cm).toBeDefined();
    });

    it('should work w/ Estimate DTO', () => {
      const dto = new TrackableChangeDto();
      dto.id = '1';
      dto.idOfRecord = '3';
      dto.typeIdOfRecord = TypeId.Estimate;
      dto.changeType = ChangeType.Update;
      dto.changeMethod = ChangeMethod.CellEdit;
      dto.baseChangeFieldName = 'estimateInfo.sections.client.address1';
      dto.timeStamp = new Date();
      dto.userId = uid;
      dto.userName = userName;
      dto.fromValues = {
        estimateInfo: JSON.stringify(new EstimateInfo('1')),
      };
      dto.toValues = {
        estimateInfo: JSON.stringify(new EstimateInfo('1')),
      };
      dto.addedRecord = null;
      dto.deletedRecord = null;

      const cm = subject.toChangeModelFromDto(estimate, dto);
      expect(cm).toBeDefined();
      let typeofTo = typeof dto.toValues['estimateInfo'];
      let typeofFrom = typeof dto.fromValues['estimateInfo'];
      expect(typeofTo).toBe('object');
      expect(typeofFrom).toBe('object');
    });
  });

  describe('beforeUpdateItem', () => {
    it('should remove grossTotal and grossUnitCost fields from fromValues and toValues when calling beforeUpdateItem', () => {
      const ei = estimate.estimateItems.getById('1');
      ei.grossTotal = 11;
      ei.grossUnitCost = 22;
      let costItem = ei.createCostItem(new CostType(estimate, '2', 'Labor', 'Labor'));
      costItem.grossTotal = 33;
      costItem.grossUnitCost = 44;

      const tcu = new TrackableChangeUpdate('id', 'id', EstimateItem.typeId, 'costItemsByCode.Labor.UnitCost');
      tcu.fromValues = {
        costItemsByCode: { Labor: { grossTotal: 3, grossUnitCost: 4 } },
        grossTotal: 1,
        grossUnitCost: 2,
      };
      tcu.toValues = {
        costItemsByCode: { Labor: { grossTotal: 33, grossUnitCost: 44 } },
        grossTotal: 11,
        grossUnitCost: 22,
      };

      EstimateChangeHelper.beforeUpdateItem(tcu, ei);
      expect(tcu.fromValues.costItemsByCode?.Labor?.grossTotal).toBeUndefined();
      expect(tcu.fromValues.costItemsByCode?.Labor?.grossUnitCost).toBeUndefined();
      expect(tcu.fromValues.grossTotal).toBeUndefined();
      expect(tcu.fromValues.grossUnitCost).toBeUndefined();

      expect(tcu.toValues.costItemsByCode?.Labor?.grossTotal).toBeUndefined();
      expect(tcu.toValues.costItemsByCode?.Labor?.grossUnitCost).toBeUndefined();
      expect(tcu.toValues.grossTotal).toBeUndefined();
      expect(tcu.toValues.grossUnitCost).toBeUndefined();
    });
  });

  it('should render WbsItem code and name in field change text and convert flags to conversionUnit when processing EstimateItem fields', () => {
    const wbsKey = 'wbsItemsByCode';
    // subject.wbsChangeCodeName = wbsKey;
    const fromWbs = { code: 'A', name: 'Name1' };
    const toWbs = { code: 'B', name: 'Name2' };
    Object.setPrototypeOf(fromWbs, WbsItem.prototype);
    Object.setPrototypeOf(toWbs, WbsItem.prototype);

    const fc = new HistoryFieldChange(
      new FieldInfo('wbsItemsByCode.dummycode', 'Display Name', DataType.Object),
      fromWbs,
      toWbs
    );
    (subject as any).initHandlers(fc, EstimateItem.typeId);

    let entry = (subject as any).createChangeHistoryRowEntry(fc);
    // remove any quotes
    let from = entry.fromValueText.replace('"', '').replace('"', '');
    let to = entry.toValueText.replace('"', '').replace('"', '');
    expect(from).toBe('A Name1');
    expect(to).toBe('B Name2');

    fc.toValue = { code: '', name: '' };
    entry = (subject as any).createChangeHistoryRowEntry(fc);
    expect(entry).toBeDefined();

    const ei = estimate.estimateItems.getById('1');

    // Convert costItemsByCode.$costType.flags to .conversionUnit when flags is truthy
    const tcu = new TrackableChangeUpdate('id', 'id', EstimateItem.typeId, 'costItemsByCode.Labor.flags');
    tcu.fromValues = { costItemsByCode: { Labor: { flags: 0 } } };
    tcu.toValues = { costItemsByCode: { Labor: { flags: 1 } } };
    EstimateChangeHelper.beforeUpdateItem(tcu, ei);
    expect(tcu.fromValues.costItemsByCode.Labor.hasOwnProperty('flags')).toBe(false);
    expect(tcu.fromValues.costItemsByCode.Labor.conversionUnit).toBeDefined();
    expect(tcu.toValues.costItemsByCode.Labor.hasOwnProperty('flags')).toBe(false);
    expect(tcu.toValues.costItemsByCode.Labor.conversionUnit).toBeDefined();

    // Convert costItemsByCode.$costType.flags to .conversionUnit when flags is falsy
    tcu.fromValues = { costItemsByCode: { Labor: { flags: 1 } } };
    tcu.toValues = { costItemsByCode: { Labor: { flags: 0 } } };
    EstimateChangeHelper.beforeUpdateItem(tcu, ei);
    expect(tcu.fromValues.costItemsByCode.Labor.hasOwnProperty('flags')).toBe(false);
    expect(tcu.fromValues.costItemsByCode.Labor.conversionUnit).toBeDefined();
    expect(tcu.toValues.costItemsByCode.Labor.hasOwnProperty('flags')).toBe(false);
    expect(tcu.toValues.costItemsByCode.Labor.conversionUnit).toBeDefined();
  });

  describe('containsChangesForId', () => {
    it('should return false when no changes exist for item', () => {
      expect(subject.containsChangesForId('nonexistent-id')).toBe(false);
    });

    it('should return true when changes exist for item', () => {
      const ei = estimate.estimateItems.getById('1');
      const tcu = new TrackableChangeUpdate(ei.id, ei.id, EstimateItem.typeId, 'code');
      tcu.addFieldChange('code', 'old', 'new');
      const cm = subject.toChangeModel(uid, userName, tcu);
      subject.receiveChange(cm);

      expect(subject.containsChangesForId(ei.id)).toBe(true);
      expect(subject.containsChangesForId('other-id')).toBe(false);
    });
  });

  describe('receiveTrackableChanges', () => {
    it('should add new changes from dtos', () => {
      const ei = estimate.estimateItems.getById('1');
      const dto1 = new TrackableChangeDto();
      dto1.id = 'change-1';
      dto1.idOfRecord = ei.id;
      dto1.typeIdOfRecord = EstimateItem.typeId;
      dto1.changeType = ChangeType.Update;
      dto1.changeMethod = ChangeMethod.CellEdit;
      dto1.baseChangeFieldName = 'code';
      dto1.timeStamp = new Date();
      dto1.userId = uid;
      dto1.userName = userName;
      dto1.fromValues = { code: 'old' };
      dto1.toValues = { code: 'new' };

      const dto2 = new TrackableChangeDto();
      dto2.id = 'change-2';
      dto2.idOfRecord = ei.id;
      dto2.typeIdOfRecord = EstimateItem.typeId;
      dto2.changeType = ChangeType.Update;
      dto2.changeMethod = ChangeMethod.CellEdit;
      dto2.baseChangeFieldName = 'takeoffQuantity';
      dto2.timeStamp = new Date();
      dto2.userId = uid;
      dto2.userName = userName;
      dto2.fromValues = { takeoffQuantity: 0 };
      dto2.toValues = { takeoffQuantity: 10 };

      // Select the item to trigger population of changeHistoryRows
      subject.selectItems([{ id: ei.id, label: ei.code }], EstimateItem.typeId);

      subject.receiveTrackableChanges(estimate, [dto1, dto2]);

      expect(subject.containsChangesForId(ei.id)).toBe(true);
      expect(subject.groups[0].changeHistoryRows.length).toBe(2);
      expect(subject.groups[0].changeHistoryRows[0].id).toBe('change-1');
      expect(subject.groups[0].changeHistoryRows[1].id).toBe('change-2');
    });

    it('should not add duplicate changes with same id', () => {
      const ei = estimate.estimateItems.getById('1');
      const dto = new TrackableChangeDto();
      dto.id = 'change-1';
      dto.idOfRecord = ei.id;
      dto.typeIdOfRecord = EstimateItem.typeId;
      dto.changeType = ChangeType.Update;
      dto.changeMethod = ChangeMethod.CellEdit;
      dto.baseChangeFieldName = 'code';
      dto.timeStamp = new Date();
      dto.userId = uid;
      dto.userName = userName;
      dto.fromValues = { code: 'old' };
      dto.toValues = { code: 'new' };

      // Add the same change twice
      subject.receiveTrackableChanges(estimate, [dto]);
      const changeCountAfterFirst = (subject as any).changes.length;

      subject.receiveTrackableChanges(estimate, [dto]);
      const changeCountAfterSecond = (subject as any).changes.length;

      expect(changeCountAfterSecond).toBe(changeCountAfterFirst);

      // Verify changeHistoryRows are populated when item is selected
      subject.selectItems([{ id: ei.id, label: ei.code }], EstimateItem.typeId);
      expect(subject.groups[0].changeHistoryRows.length).toBe(1);
    });

    it('should handle empty dto array', () => {
      const initialCount = (subject as any).changes.length;
      subject.receiveTrackableChanges(estimate, []);
      expect((subject as any).changes.length).toBe(initialCount);
    });
  });

  describe('general', () => {
    it('Coverage', () => {
      // COVERAGE_ONLY
      const wbsKey = 'wbsItemsByCode';
      // subject.wbsChangeCodeName = wbsKey;
      const fromWbs = { code: 'A', name: 'Name1' };
      const toWbs = { code: 'B', name: 'Name2' };
      Object.setPrototypeOf(fromWbs, WbsItem.prototype);
      Object.setPrototypeOf(toWbs, WbsItem.prototype);

      const fc = new HistoryFieldChange(
        new FieldInfo('wbsItemsByCode.dummycode', 'Display Name', DataType.Object),
        fromWbs,
        toWbs
      );
      (subject as any).initHandlers(fc, EstimateItem.typeId);

      let entry = (subject as any).createChangeHistoryRowEntry(fc);
      // remove any quotes
      let from = entry.fromValueText.replace('"', '').replace('"', '');
      let to = entry.toValueText.replace('"', '').replace('"', '');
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

      fc.toValue = { code: '', name: '' };
      entry = (subject as any).createChangeHistoryRowEntry(fc);

      // const k1 = 'formulaId';
      // const k2 = 'formulaName';
      const ei = estimate.estimateItems.getById('1');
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
      const tcu = new TrackableChangeUpdate('id', 'id', EstimateItem.typeId, 'costItemsByCode.Labor.flags');
      tcu.fromValues = { costItemsByCode: { Labor: { flags: 0 } } };
      tcu.toValues = { costItemsByCode: { Labor: { flags: 1 } } };
      EstimateChangeHelper.beforeUpdateItem(tcu, ei);

      tcu.fromValues = { costItemsByCode: { Labor: { flags: 1 } } };
      tcu.toValues = { costItemsByCode: { Labor: { flags: 0 } } };
      EstimateChangeHelper.beforeUpdateItem(tcu, ei);
    });
  });
});
