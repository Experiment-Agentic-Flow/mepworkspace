import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateInfoData } from './estimate-info-data';
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';
import { Estimate } from '../../../data/Estimate';
import { EventEmitter } from '@angular/core';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { DataEntryMode, DataType } from '@hcworkspace/ecui/utils-common-model';
import { DataEntryCell } from './dataentryrowcell';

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

    it('should create', () => {
        expect(subject).toBeDefined();
        expect(subject.estimateInfo).toBeDefined();
    });

    it('should have maps', () => {
      expect(subject.estimateTypeValueToTextMap?.length).toBe(7+1);
      expect(subject.estimateStatusValueToTextMap?.length).toBe(6+1);
      expect(subject.bidStatusValueToTextMap?.length).toBe(4+1);
    });

    it('should have estimateDataEntryRows', () => {
      expect(subject.estimateDataEntryRows?.length).toBe(7);
      expect(subject.estimateDataEntryRows[0].dataEntryCells?.length).toBe(2);
      expect(subject.estimateDataEntryRows[0].dataEntryCells[0].fieldName).toBe("sections.estimate.projectSize");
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

    it('should buildTabs', () => {
      subject.buildTabs();
      expect(subject.allDataEntryLogics?.length).toBe(11+12);
    });

    it('should setupUnits', () => {

      let cell = { dataType: DataType.String, dataEntryMode: DataEntryMode.UnitAutoComplete} as DataEntryCell
      let logic = subject.dataEntryCellToLogic(cell);                    
      subject.allDataEntryLogics = [logic];

      let spy = spyOn(logic,'setUpUnitAutoComplete');

      let unit = { code: "ft"} as UnitWithCode;
      subject.setupUnits([unit]);
      expect(spy).toHaveBeenCalled();
    });

    it('should boolean combo', () => {
      let cell = { dataType: DataType.Boolean, dataEntryMode: DataEntryMode.ComboBox, fieldName: "testBoolean"} as DataEntryCell

      subject.estimateInfo["testBoolean"] = true;
      let logic = subject.dataEntryCellToLogic(cell);

      expect(logic.comboBoxSelectedId ).toBe("true");

      subject.estimateInfo["testBoolean"] = false;
      logic = subject.dataEntryCellToLogic(cell);      
      expect(logic.comboBoxSelectedId ).toBe("false");
    });

    it('should isReadOnly', () => {
      let cell = { dataType: DataType.String, dataEntryMode: DataEntryMode.TextInput, isReadOnly: true} as DataEntryCell
      let logic = subject.dataEntryCellToLogic(cell);
      logic = subject.dataEntryCellToLogic(cell);      
      expect(logic.disabled).toBe(true);
    });

    describe('languageChanged', () => {    
      it('should call localeChanged on data entries when languageChanged', () => {

        let cell = { dataType: DataType.String, dataEntryMode: DataEntryMode.TextInput} as DataEntryCell
        let logic = subject.dataEntryCellToLogic(cell);                    
        subject.allDataEntryLogics = [logic];

        let spy = spyOn(logic.textInputLogic,'localeChanged');
        subject.languageChanged();
        expect(spy).toHaveBeenCalled();
      });    
    });    

    describe('cellValueChanged', () => {        
      it('should call "updated" if the data changes and not call "updated" if the data does not change', () => {
        subject.estimateInfo.sections.estimate.projectCode = "testCode";
        let fieldName = "sections.estimate.projectCode";
        let cell = { dataType: DataType.String, dataEntryMode: DataEntryMode.TextInput, fieldName: fieldName} as DataEntryCell
        let logic = subject.dataEntryCellToLogic(cell);                    
        subject.allDataEntryLogics = [logic];

        let spy = spyOn(subject.updated, 'emit');
        subject.cellValueChanged ("id", fieldName, DataType.String, "testCode");
        expect(spy).toHaveBeenCalledTimes(0);
        subject.cellValueChanged ("id", fieldName, DataType.String, "newCode");
        expect(spy).toHaveBeenCalledTimes(1);

        // check defaultValueFromDataType
        subject.estimateInfo.sections.estimate.projectCode = undefined;
        subject.cellValueChanged ("id", fieldName, DataType.String, "");
        expect(spy).toHaveBeenCalledTimes(1);
      }); 
    }); 
  })
