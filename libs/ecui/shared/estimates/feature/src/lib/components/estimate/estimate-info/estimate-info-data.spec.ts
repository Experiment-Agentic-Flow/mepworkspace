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
  let update: EventEmitter<{fieldName: string, oldValue: any}>;
  const eid = 'eid';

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

    estimate = new Estimate(eid, 'Test Est');
    update = new EventEmitter<{fieldName: string, oldValue: any}>();
    subject = new EstimateInfoData(translation, estimate.estimateInfo, update);
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(subject).toBeDefined();
      expect(subject.estimateInfo).toBeDefined();
    });
  });

  describe('constructor', () => {
    it('should have maps', () => {
      expect(subject.estimateTypeValueToTextMap?.length).toBe(7 + 1);
      expect(subject.estimateStatusValueToTextMap?.length).toBe(6 + 1);
      expect(subject.bidStatusValueToTextMap?.length).toBe(4 + 1);
    });

    it('should have estimateDataEntryRows', () => {
      expect(subject.estimateDataEntryRows?.length).toBe(7);
      expect(subject.estimateDataEntryRows[0].dataEntryCells?.length).toBe(2);
      expect(subject.estimateDataEntryRows[0].dataEntryCells[0].fieldName).toBe("sections.jobEstimate.jobSize");
    });

    it('should have clientDataEntryRows', () => {
      expect(subject.clientDataEntryRows?.length).toBe(11);
      expect(subject.clientDataEntryRows[0].dataEntryCells?.length).toBe(1);
      expect(subject.clientDataEntryRows[0].dataEntryCells[0].fieldName).toBe("sections.client.name");
    });

    it('should have clientDataEntryWideRows', () => {
      expect(subject.clientDataEntryWideRows?.length).toBe(8);
      expect(subject.clientDataEntryWideRows[0].dataEntryCells?.length).toBe(1);
      expect(subject.clientDataEntryWideRows[0].dataEntryCells[0].fieldName).toBe("sections.client.name");
    });
  });

  describe('buildTabs', () => {
    it('should buildTabs', () => {
      subject.buildTabs();
      expect(subject.allDataEntryLogics?.length).toBe(11 + 12);
    });
  });

  describe('setupUnits', () => {
    it('should setupUnits', () => {
      let cell = { dataType: DataType.String, dataEntryMode: DataEntryMode.UnitAutoComplete} as DataEntryCell;
      let logic = subject.dataEntryCellToLogic(cell);
      subject.allDataEntryLogics = [logic];

      let spy = spyOn(logic,'setUpUnitAutoComplete');

      let unit = { code: "ft"} as UnitWithCode;
      subject.setupUnits([unit]);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('dataEntryCellToLogic', () => {
    it('should boolean combo', () => {
      let cell = { dataType: DataType.Boolean, dataEntryMode: DataEntryMode.ComboBox, fieldName: "testBoolean"} as DataEntryCell;

      subject.estimateInfo["testBoolean"] = true;
      let logic = subject.dataEntryCellToLogic(cell);

      expect(logic.comboBoxSelectedId ).toBe("true");

      subject.estimateInfo["testBoolean"] = false;
      logic = subject.dataEntryCellToLogic(cell);
      expect(logic.comboBoxSelectedId ).toBe("false");
    });

    it('should isReadOnly', () => {
      let cell = { dataType: DataType.String, dataEntryMode: DataEntryMode.TextInput, isReadOnly: true} as DataEntryCell;
      let logic = subject.dataEntryCellToLogic(cell);
      logic = subject.dataEntryCellToLogic(cell);
      expect(logic.disabled).toBe(true);
    });
  });

  describe('languageChanged', () => {
    it('should call localeChanged on data entries when languageChanged', () => {
      let cell = { dataType: DataType.String, dataEntryMode: DataEntryMode.TextInput} as DataEntryCell;
      let logic = subject.dataEntryCellToLogic(cell);
      subject.allDataEntryLogics = [logic];

      let spy = spyOn(logic.textInputLogic,'localeChanged');
      subject.languageChanged();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('cellValueChanged', () => {
    it('should call "updated" if the data changes and not call "updated" if the data does not change', () => {
      subject.estimateInfo.sections.jobEstimate.jobCode = "testCode";
      let fieldName = "sections.jobEstimate.jobCode";
      let cell = { dataType: DataType.String, dataEntryMode: DataEntryMode.TextInput, fieldName: fieldName} as DataEntryCell;
      let logic = subject.dataEntryCellToLogic(cell);
      subject.allDataEntryLogics = [logic];

      let spy = spyOn(subject.updated, 'emit');
      subject.cellValueChanged ("id", fieldName, DataType.String, "testCode");
      expect(spy).toHaveBeenCalledTimes(0);
      subject.cellValueChanged ("id", fieldName, DataType.String, "newCode");
      expect(spy).toHaveBeenCalledTimes(1);

      // check defaultValueFromDataType
      subject.estimateInfo.sections.jobEstimate.jobCode = undefined;
      subject.cellValueChanged ("id", fieldName, DataType.String, "");
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('bidDueDateValidator', () => {
    const oct20 = "2030-10-20T12:00:00";
    const oct19 = "2030-10-19T12:00:00";
    const oct21 = "2030-10-21T12:00:00";

    it('should should only allow setting bidDueDate to a Date that is before startDate', () => {
      // all dates are fine if no startDate
      subject.estimateInfo.sections.jobEstimate.startDate = undefined;
      expect(subject.bidDueDateValidator(new Date())).toBe(true);
      subject.estimateInfo.sections.jobEstimate.startDate = "" as unknown as Date;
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
    const oct20 = "2030-10-20T12:00:00";
    const oct19 = "2030-10-19T12:00:00";
    const oct21 = "2030-10-21T12:00:00";

    it('should only allow setting startDate to a Date that is after bidDueDate', () => {
      // all dates are fine if no bidDueDate
      subject.estimateInfo.sections.jobEstimate.bidDueDate = undefined;
      expect(subject.startDateValidator(new Date())).toBe(true);
      subject.estimateInfo.sections.jobEstimate.bidDueDate = "" as unknown as Date;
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
