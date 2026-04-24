import { of } from 'rxjs';
import { TestBed } from "@angular/core/testing";
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ChangeHelper, ChangeModel, HistoryFieldChange } from "./change-history";
import { ChangeType, ChangeHistoryGroup, ChangeHistoryRow, DataType, ValueToText } from "@hcworkspace/ecui/utils-common-model";

export class MyChangeHelper extends ChangeHelper {
    constructor(translation: TranslocoService) {
        super(translation);
    }
    protected createGroups() {
        this.groups.push(new ChangeHistoryGroup('gid', MyChangeHelper.typeId));
        this.groups[0].canFilterByItem = true;
    }
    static typeId = 'typeId';

    static createChangeModel(type: ChangeType) {
      const cm = new ChangeModel();
      cm.dateOfChange = new Date();
      cm.userId = 'userId';
      cm.userName = 'userName';
      cm.changeType = type;
      cm.objectTypeId = MyChangeHelper.typeId;
      cm.objectId = '1';
      return cm;
    }

    static createStringChange(name: string, display: string, v1: string, v2: string) {
      return new HistoryFieldChange({
        fieldName: name,
        fieldDisplayName: display,
        dataType: DataType.String,
        valueToTextMap: [],
        format: ''
      }, v1, v2);
    }
}

describe('ChangeHelper', () => {
    const translocoServiceStub: TranslocoService = <any>{
        translate() {},
        getActiveLang() { return {
            availableLangs: ['ro-ro'],
            defaultLang: 'ro-ro',
            reRenderOnLangChange: false
          }
        },
        langChanges$: of(),
        events$: of()
    };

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
                    { provide: TranslocoService, useFactory: () => translocoServiceStub }
            ]
          }).compileComponents();
    });

    // Tests for receiveChanges and related filtering logic
    describe('receiveChanges', () => {
      it('should receive multiple changes and update groups', () => {
        const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
        expect(subject.groups.length).toBe(1);

        const changes: ChangeModel[] = [];        
        let cm1 = MyChangeHelper.createChangeModel(ChangeType.Add);
        cm1.baseFieldName = 'code';
        cm1.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));
        changes.push(cm1);

        let cm2 = MyChangeHelper.createChangeModel(ChangeType.Update);
        cm2.objectId = '2';
        cm2.values.push(MyChangeHelper.createStringChange('code', 'Code', 'XYZ', '123'));
        changes.push(cm2);

        // Receive all changes at once
        subject.receiveChanges(changes);

        // Verify changes were added
        expect(subject['changes'].length).toBe(2);
        
        // Select items and verify groups are updated
        subject.selectItems([{id: '1', label: "test"}], MyChangeHelper.typeId);
        expect(subject.groups[0].changeHistoryRows.length).toBe(1);
      });

      it('should always add to groups with canFilterByItem=false', () => {
        const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
        expect(subject.groups.length).toBe(1);
        
        const nonFilterByItemGroup = new ChangeHistoryGroup('somegroupid', 'otherTypeId');
        nonFilterByItemGroup.canFilterByItem = false;

        subject.groups.push(nonFilterByItemGroup);

        const changes: ChangeModel[] = [];        
        let cm1 = MyChangeHelper.createChangeModel(ChangeType.Add);
        cm1.baseFieldName = 'code';
        cm1.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));
        changes.push(cm1);

        let cm2 = MyChangeHelper.createChangeModel(ChangeType.Update);
        cm2.objectTypeId = 'otherTypeId';
        cm2.values.push(MyChangeHelper.createStringChange('code', 'Code', 'XYZ', '123'));
        changes.push(cm2);

        subject.selectItems([], MyChangeHelper.typeId);

        // Receive all changes at once
        subject.receiveChanges(changes);

        // Verify changes were added
        expect(subject.groups[0].changeHistoryRows.length).toBe(0);
        expect(subject.groups[1].changeHistoryRows.length).toBeGreaterThan(0);
      });      
    });

    // Tests for load behavior
    describe('load', () => {
      it('should copy id from ChangeModel to ChangeHistoryRow', () => {
        const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
        const cm = MyChangeHelper.createChangeModel(ChangeType.Add);
        cm.id = 'test-id-123';
        cm.baseFieldName = 'code';
        cm.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));

        const changeHistoryRow = new ChangeHistoryRow();
        subject['load'](changeHistoryRow, cm);

        expect(changeHistoryRow.id).toBe('test-id-123');
      });

      it('should generate id when ChangeModel id is not provided', () => {
        const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
        const cm = MyChangeHelper.createChangeModel(ChangeType.Add);
        cm.baseFieldName = 'code';
        cm.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));

        const changeHistoryRow = new ChangeHistoryRow();
        subject['load'](changeHistoryRow, cm);

        expect(changeHistoryRow.id).toBeDefined();
        expect(changeHistoryRow.id.length).toBeGreaterThan(0);
      });
    });

    // Tests that exercise multiple behaviors; left under 'general'
    describe('general', () => {
      it('should work', () => {
          const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
          expect(subject.groups.length).toBe(1);
          subject.languageChanged();

          subject.isLoading = true;
          subject.isLoading = false;
          expect(subject.isLoading).toBeFalsy();

          let cm = MyChangeHelper.createChangeModel(ChangeType.Add);
          cm.baseFieldName = 'code';
          cm.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));
          cm.values.push(MyChangeHelper.createStringChange('description', 'Description', undefined, 'Desc'));
          subject.receiveChange(cm);

          cm = MyChangeHelper.createChangeModel(ChangeType.Update);
          cm.values.push(MyChangeHelper.createStringChange('code', 'Code', 'ABC', '123'));
          cm.values.push(MyChangeHelper.createStringChange('description', 'Description', 'Desc', 'Description'));
          subject.receiveChange(cm);

          cm = MyChangeHelper.createChangeModel(ChangeType.Delete);
          cm.values.push(MyChangeHelper.createStringChange('code', 'Code', '123', undefined));
          subject.receiveChange(cm);

          subject.selectItems([{id: cm.objectId, label: "test"}], MyChangeHelper.typeId);
          subject.refreshChanges('gid');

          subject.groups[0].selectedFilter = 'code';
          subject.selectItems([{id: cm.objectId, label: "test"}, {id: cm.objectId, label: "test1"}], MyChangeHelper.typeId);
          subject.refreshChanges('gid');
      });
    });

});
describe('HistoryFieldChange', () => {
  describe('formatValue', () => {
    it('should format value', () => { // COVERAGE_ONLY
      const oc = new HistoryFieldChange({
        fieldName: 'name',
        fieldDisplayName: 'display',
        dataType: DataType.Object,
        valueToTextMap: [],
        format: ''
      }, undefined, {});
      expect(oc.formatValue({})).toBeDefined();
      oc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => 'obj';
      expect(oc.formatValue({})).toBeDefined();

      const ac = new HistoryFieldChange({
        fieldName: 'name',
        fieldDisplayName: 'display',
        dataType: DataType.Array,
        valueToTextMap: [new ValueToText(1, 'one')],
        format: ''
      }, undefined, {});
      expect(ac.formatValue([{}])).toBeDefined();
      ac.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => 'obj';
      expect(ac.formatValue([{}, 1])).toBeDefined();
      ac.emptyArrayHandler = (fc) => 'empty';
      expect(ac.formatValue([])).toBeDefined();

      const nc = new HistoryFieldChange({
        fieldName: 'name',
        fieldDisplayName: 'display',
        dataType: DataType.Number,
        valueToTextMap: undefined,
        format: ''
      }, undefined, {});
      expect(nc.formatValue(1)).toBeDefined();
      nc.valueToTextMap = [new ValueToText(1, 'one')];
      nc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => 'obj';
      expect(nc.formatValue(1)).toBeDefined();

      const bc = new HistoryFieldChange({
        fieldName: 'name',
        fieldDisplayName: 'display',
        dataType: DataType.Boolean,
        valueToTextMap: undefined,
        format: ''
      }, undefined, {});
      //expect(bc.formatValue(true)).toBeDefined();
      bc.valueToTextMap = [new ValueToText(true, 'yes')];
      bc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => 'obj';
      expect(bc.formatValue(true)).toBeDefined();

      const dc = new HistoryFieldChange({
        fieldName: 'name',
        fieldDisplayName: 'display',
        dataType: DataType.Date,
        valueToTextMap: undefined,
        format: ''
      }, undefined, {});
      //expect(bc.formatValue(true)).toBeDefined();
      dc.valueToTextMap = undefined;
      dc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => 'obj';
      expect(dc.formatValue('')).toBeDefined();
    });
  });
});
