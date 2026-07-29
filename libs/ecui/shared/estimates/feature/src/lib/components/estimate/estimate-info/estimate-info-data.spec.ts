import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateInfoData } from './estimate-info-data';
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';
import { Estimate } from '../../../data/estimate';
import { EventEmitter } from '@angular/core';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { DataEntryMode, DataType } from '@hcworkspace/ecui/utils-common-model';
import { DataEntryCell } from './data-entry-cell.interface';

describe(EstimateInfoData.name, () => {
  let subject: EstimateInfoData;
  let estimate: Estimate;
  let update: EventEmitter<{ fieldName: string; oldValue: any }>;
  const eid = 'eid';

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
      providers: [TranslocoHelper.provide()],
    }).compileComponents();
  });

  beforeEach(() => {
    const translation = TestBed.inject(TranslocoService);

    estimate = new Estimate(eid, 'Test Est');
    update = new EventEmitter<{ fieldName: string; oldValue: any }>();
    subject = new EstimateInfoData(translation, estimate.estimateInfo, update);
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(subject).toBeDefined();
      expect(subject.estimateInfo).toBeDefined();
    });
  });

  describe('constructor', () => {
    it('should initialize dropdown maps with empty first entry and correct total length when constructed', () => {
      expect(subject.estimateTypeValueToTextMap?.length).toBe(7 + 1);
      expect(subject.estimateStatusValueToTextMap?.length).toBe(6 + 1);
      expect(subject.bidStatusValueToTextMap?.length).toBe(4 + 1);

      expect(subject.estimateTypeValueToTextMap[0].value).toBe('');
      expect(subject.estimateStatusValueToTextMap[0].value).toBe('');
      expect(subject.bidStatusValueToTextMap[0].value).toBe('');
    });

    it('should create estimate data entry rows with correct row and cell structure when constructed', () => {
      expect(subject.estimateDataEntryRows?.length).toBe(7);
      expect(subject.estimateDataEntryRows[0].dataEntryCells?.length).toBe(2);
      expect(subject.estimateDataEntryRows[0].dataEntryCells[0].fieldName).toBe('sections.jobEstimate.jobSize');
      expect(subject.estimateDataEntryRows[0].dataEntryCells[1].fieldName).toBe('sections.jobEstimate.jobUnit');
      expect(subject.estimateDataEntryRows[1].dataEntryCells?.length).toBe(2);
      expect(subject.estimateDataEntryRows[1].dataEntryCells[0].fieldName).toBe('sections.jobEstimate.jobCode');
    });

    it('should create client data entry rows with correct row and cell structure when constructed', () => {
      expect(subject.clientDataEntryRows?.length).toBe(11);
      expect(subject.clientDataEntryRows[0].dataEntryCells?.length).toBe(1);
      expect(subject.clientDataEntryRows[0].dataEntryCells[0].fieldName).toBe('sections.client.name');
      expect(subject.clientDataEntryRows[5].dataEntryCells?.length).toBe(2);
      expect(subject.clientDataEntryRows[5].dataEntryCells[0].fieldName).toBe('sections.client.stateOrProvince');
    });

    it('should create client data entry wide rows with correct row and cell structure when constructed', () => {
      expect(subject.clientDataEntryWideRows?.length).toBe(8);
      expect(subject.clientDataEntryWideRows[0].dataEntryCells?.length).toBe(1);
      expect(subject.clientDataEntryWideRows[0].dataEntryCells[0].fieldName).toBe('sections.client.name');
      expect(subject.clientDataEntryWideRows[4].dataEntryCells?.length).toBe(2);
      expect(subject.clientDataEntryWideRows[4].dataEntryCells[0].fieldName).toBe('sections.client.city');
    });
  });

  describe('buildTabs', () => {
    it('should populate allDataEntryLogics and logic row matrices when buildTabs is called', () => {
      subject.buildTabs();
      expect(subject.allDataEntryLogics?.length).toBe(11 + 12);
      expect(subject.estimateDataEntryLogicRows?.length).toBe(7);
      expect(subject.estimateDataEntryLogicRows[0]?.length).toBe(2);
      expect(subject.clientDataEntryLogicRows?.length).toBe(11);
      expect(subject.clientDataEntryLogicRows[0]?.length).toBe(1);
    });
  });

  describe('setupUnits', () => {
    it('should call setUpUnitAutoComplete only on UnitAutoComplete logics when setupUnits is called', () => {
      let unitCell = { dataType: DataType.String, dataEntryMode: DataEntryMode.UnitAutoComplete } as DataEntryCell;
      let unitLogic = subject.dataEntryCellToLogic(unitCell);

      let textCell = { dataType: DataType.String, dataEntryMode: DataEntryMode.TextInput } as DataEntryCell;
      let textLogic = subject.dataEntryCellToLogic(textCell);

      subject.allDataEntryLogics = [unitLogic, textLogic];

      let unitSpy = jest.spyOn(unitLogic, 'setUpUnitAutoComplete');
      let textSpy = jest.spyOn(textLogic, 'setUpUnitAutoComplete');

      let unit = { code: 'ft' } as UnitWithCode;
      subject.setupUnits([unit]);

      expect(unitSpy).toHaveBeenCalledWith([unit]);
      expect(textSpy).not.toHaveBeenCalled();
    });
  });

  describe('dataEntryCellToLogic', () => {
    it('should set comboBoxSelectedId to string boolean value when cell has Boolean type and ComboBox mode', () => {
      let cell = {
        dataType: DataType.Boolean,
        dataEntryMode: DataEntryMode.ComboBox,
        fieldName: 'testBoolean',
      } as DataEntryCell;

      subject.estimateInfo['testBoolean'] = true;
      let logic = subject.dataEntryCellToLogic(cell);

      expect(logic.comboBoxSelectedId).toBe('true');

      subject.estimateInfo['testBoolean'] = false;
      logic = subject.dataEntryCellToLogic(cell);
      expect(logic.comboBoxSelectedId).toBe('false');
    });

    it('should set disabled to true when cell isReadOnly', () => {
      let cell = {
        dataType: DataType.String,
        dataEntryMode: DataEntryMode.TextInput,
        isReadOnly: true,
      } as DataEntryCell;
      let logic = subject.dataEntryCellToLogic(cell);
      expect(logic.disabled).toBe(true);
    });

    it('should set maxMenuHeight to none when fieldName ends with bidStatus', () => {
      let cell = {
        dataType: DataType.String,
        dataEntryMode: DataEntryMode.ComboBox,
        fieldName: 'sections.jobEstimate.bidStatus',
      } as DataEntryCell;
      let logic = subject.dataEntryCellToLogic(cell);
      expect(logic.maxMenuHeight).toBe('none');
    });

    it('should set maxMenuHeight to none when fieldName ends with estimateStatus', () => {
      let cell = {
        dataType: DataType.String,
        dataEntryMode: DataEntryMode.ComboBox,
        fieldName: 'sections.jobEstimate.estimateStatus',
      } as DataEntryCell;
      let logic = subject.dataEntryCellToLogic(cell);
      expect(logic.maxMenuHeight).toBe('none');
    });

    it('should not set maxMenuHeight to none when fieldName does not end with bidStatus or estimateStatus', () => {
      let cell = {
        dataType: DataType.String,
        dataEntryMode: DataEntryMode.ComboBox,
        fieldName: 'sections.jobEstimate.estimateType',
      } as DataEntryCell;
      let logic = subject.dataEntryCellToLogic(cell);
      expect(logic.maxMenuHeight).not.toBe('none');
    });
  });

  describe('languageChanged', () => {
    it('should call localeChanged on textInputLogic entries when languageChanged is called', () => {
      let cell = { dataType: DataType.String, dataEntryMode: DataEntryMode.TextInput } as DataEntryCell;
      let logic = subject.dataEntryCellToLogic(cell);
      subject.allDataEntryLogics = [logic];

      let spy = jest.spyOn(logic.textInputLogic, 'localeChanged');
      subject.languageChanged();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('cellValueChanged', () => {
    it('should emit updated event with fieldName and oldValue when value changes, and not emit when value is unchanged', () => {
      subject.estimateInfo.sections.jobEstimate.jobCode = 'testCode';
      let fieldName = 'sections.jobEstimate.jobCode';
      let cell = {
        dataType: DataType.String,
        dataEntryMode: DataEntryMode.TextInput,
        fieldName: fieldName,
      } as DataEntryCell;
      let logic = subject.dataEntryCellToLogic(cell);
      subject.allDataEntryLogics = [logic];

      let spy = jest.spyOn(subject.updated, 'emit');
      subject.cellValueChanged('id', fieldName, DataType.String, 'testCode');
      expect(spy).toHaveBeenCalledTimes(0);

      subject.cellValueChanged('id', fieldName, DataType.String, 'newCode');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: fieldName, oldValue: 'testCode' }));

      // check defaultValueFromDataType: undefined field treated as default empty string
      subject.estimateInfo.sections.jobEstimate.jobCode = undefined;
      subject.cellValueChanged('id', fieldName, DataType.String, '');
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('bidDueDateValidator', () => {
    const oct20 = '2030-10-20T12:00:00';
    const oct19 = '2030-10-19T12:00:00';
    const oct21 = '2030-10-21T12:00:00';

    it('should should only allow setting bidDueDate to a Date that is before startDate', () => {
      // all dates are fine if no startDate
      subject.estimateInfo.sections.jobEstimate.startDate = undefined;
      expect(subject.bidDueDateValidator(new Date())).toBe(true);
      subject.estimateInfo.sections.jobEstimate.startDate = '' as unknown as Date;
      expect(subject.bidDueDateValidator(new Date())).toBe(true);

      subject.estimateInfo.sections.jobEstimate.startDate = new Date(oct20);
      expect(subject.bidDueDateValidator(new Date(oct20))).toBe(false);
      subject.estimateInfo.sections.jobEstimate.startDate = oct20 as unknown as Date; // test string versions of Date
      expect(subject.bidDueDateValidator(new Date(oct21))).toBe(false);

      subject.estimateInfo.sections.jobEstimate.startDate = new Date(oct20);
      expect(subject.bidDueDateValidator(new Date(oct19))).toBe(true);
    });
  });

  describe('startDateValidator', () => {
    const oct20 = '2030-10-20T12:00:00';
    const oct19 = '2030-10-19T12:00:00';
    const oct21 = '2030-10-21T12:00:00';

    it('should only allow setting startDate to a Date that is after bidDueDate', () => {
      // all dates are fine if no bidDueDate
      subject.estimateInfo.sections.jobEstimate.bidDueDate = undefined;
      expect(subject.startDateValidator(new Date())).toBe(true);
      subject.estimateInfo.sections.jobEstimate.bidDueDate = '' as unknown as Date;
      expect(subject.startDateValidator(new Date())).toBe(true);

      subject.estimateInfo.sections.jobEstimate.bidDueDate = new Date(oct20);
      expect(subject.startDateValidator(new Date(oct20))).toBe(false);
      subject.estimateInfo.sections.jobEstimate.bidDueDate = oct20 as unknown as Date; // test string versions of Date
      expect(subject.startDateValidator(new Date(oct19))).toBe(false);

      subject.estimateInfo.sections.jobEstimate.bidDueDate = new Date(oct20);
      expect(subject.startDateValidator(new Date(oct21))).toBe(true);
    });
  });
});
