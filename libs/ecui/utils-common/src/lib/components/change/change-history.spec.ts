import { EMPTY } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ChangeHelper } from './change-helper';
import { ChangeModel } from './change-model';
import { HistoryFieldChange } from './history-field-change';
import {
  ChangeType,
  ChangeHistoryGroup,
  ChangeHistoryRow,
  DataType,
  ValueToText,
} from '@hcworkspace/ecui/utils-common-model';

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
    return new HistoryFieldChange(
      {
        fieldName: name,
        fieldDisplayName: display,
        dataType: DataType.String,
        valueToTextMap: [],
        format: '',
      },
      v1,
      v2
    );
  }
}

describe('ChangeHelper', () => {
  let translocoServiceStub: TranslocoService;

  beforeEach(async () => {
    jest.resetAllMocks();

    translocoServiceStub = {
      translate: jest.fn().mockReturnValue(''),
      getActiveLang: jest.fn().mockReturnValue({
        availableLangs: ['en'],
        defaultLang: 'en',
        reRenderOnLangChange: false,
      }),
      langChanges$: EMPTY,
      events$: EMPTY,
    } as any;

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
      providers: [{ provide: TranslocoService, useFactory: () => translocoServiceStub }],
    }).compileComponents();
  });

  describe('receiveChanges', () => {
    it('should store all changes and filter rows by selected item when receiveChanges is called', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
      expect(subject.groups.length).toBe(1);

      const cm1 = MyChangeHelper.createChangeModel(ChangeType.Add);
      cm1.baseFieldName = 'code';
      cm1.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));

      const cm2 = MyChangeHelper.createChangeModel(ChangeType.Update);
      cm2.objectId = '2';
      cm2.values.push(MyChangeHelper.createStringChange('code', 'Code', 'XYZ', '123'));

      subject.receiveChanges([cm1, cm2]);

      expect(subject['changes'].length).toBe(2);

      subject.selectItems([{ id: '1', label: 'test' }], MyChangeHelper.typeId);
      const rows = subject.groups[0].changeHistoryRows;
      expect(rows.length).toBe(1);
      expect(rows[0].objectId).toBe('1');
    });

    it('should add changes to non-filterable groups regardless of selection when canFilterByItem is false', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));

      const nonFilterByItemGroup = new ChangeHistoryGroup('somegroupid', 'otherTypeId');
      nonFilterByItemGroup.canFilterByItem = false;
      subject.groups.push(nonFilterByItemGroup);

      const cm1 = MyChangeHelper.createChangeModel(ChangeType.Add);
      cm1.baseFieldName = 'code';
      cm1.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));

      const cm2 = MyChangeHelper.createChangeModel(ChangeType.Update);
      cm2.objectTypeId = 'otherTypeId';
      cm2.values.push(MyChangeHelper.createStringChange('code', 'Code', 'XYZ', '123'));

      subject.selectItems([], MyChangeHelper.typeId);
      subject.receiveChanges([cm1, cm2]);

      expect(subject.groups[0].changeHistoryRows.length).toBe(0);
      expect(subject.groups[1].changeHistoryRows.length).toBe(1);
      expect(subject.groups[1].changeHistoryRows[0].objectId).toBe(cm2.objectId);
    });
  });

  describe('load', () => {
    it('should copy id from ChangeModel to ChangeHistoryRow when id is provided', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
      const cm = MyChangeHelper.createChangeModel(ChangeType.Add);
      cm.id = 'test-id-123';
      cm.baseFieldName = 'code';
      cm.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));

      const changeHistoryRow = new ChangeHistoryRow();
      subject['load'](changeHistoryRow, cm);

      expect(changeHistoryRow.id).toBe('test-id-123');
      expect(changeHistoryRow.userName).toBe('userName');
      expect(changeHistoryRow.userId).toBe('userId');
      expect(changeHistoryRow.objectTypeId).toBe(MyChangeHelper.typeId);
      expect(changeHistoryRow.objectId).toBe(cm.objectId);
      expect(changeHistoryRow.dateOfChange).toBe(cm.dateOfChange);
      expect(changeHistoryRow.changeType).toBe(ChangeType.Add);
      expect(changeHistoryRow.baseEntry).toBeDefined();
      expect(changeHistoryRow.baseEntry.labelText).toBe('Code');
      expect(changeHistoryRow.baseEntry.fromValueText).toBe('""');
      expect(changeHistoryRow.baseEntry.toValueText).toBe('"ABC"');
      expect(changeHistoryRow.expandedSections.length).toBe(0);
    });

    it('should generate a non-empty id when ChangeModel id is not provided', () => {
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

  describe('languageChanged', () => {
    it('should update waitingTextLogic base message when languageChanged is called', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
      (translocoServiceStub.translate as jest.Mock).mockClear();
      (translocoServiceStub.translate as jest.Mock).mockReturnValue('Loading...');

      subject.languageChanged();

      expect(translocoServiceStub.translate).toHaveBeenCalledWith('loadingProgressText');
      expect(subject.waitingTextLogic['_messageBase']).toBe('Loading');
    });
  });

  describe('isLoading', () => {
    it('should return false when isLoading is set to false after being set to true', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
      expect(subject.isLoading).toBe(false);
      subject.isLoading = true;
      subject.isLoading = false;
      expect(subject.isLoading).toBe(false);
      expect(subject.waitingTextLogic.waiting).toBe(false);
    });
  });

  describe('receiveChange', () => {
    it('should populate baseEntry and expandedSections when Add change type is received', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
      const cm = MyChangeHelper.createChangeModel(ChangeType.Add);
      cm.baseFieldName = 'code';
      cm.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));
      cm.values.push(MyChangeHelper.createStringChange('description', 'Description', undefined, 'Desc'));

      subject.receiveChange(cm);
      subject.selectItems([{ id: cm.objectId, label: 'test' }], MyChangeHelper.typeId);

      const rows = subject.groups[0].changeHistoryRows;
      expect(rows.length).toBe(1);
      expect(rows[0].changeType).toBe(ChangeType.Add);
      expect(rows[0].objectId).toBe(cm.objectId);
      expect(rows[0].baseEntry.labelText).toBe('Code');
      expect(rows[0].baseEntry.fromValueText).toBe('""');
      expect(rows[0].baseEntry.toValueText).toBe('"ABC"');
      expect(rows[0].expandedSections.length).toBe(1);
      expect(rows[0].expandedSections[0].entries.length).toBe(1);
      expect(rows[0].expandedSections[0].entries[0].labelText).toBe('Description');
    });

    it('should hide changeTypeText and set expandedSections when Update change type is received', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
      const cm = MyChangeHelper.createChangeModel(ChangeType.Update);
      cm.changeTypeText = 'Updated';
      cm.values.push(MyChangeHelper.createStringChange('code', 'Code', 'ABC', '123'));
      cm.values.push(MyChangeHelper.createStringChange('description', 'Description', 'Desc', 'Description'));

      subject.receiveChange(cm);
      subject.selectItems([{ id: cm.objectId, label: 'test' }], MyChangeHelper.typeId);

      const rows = subject.groups[0].changeHistoryRows;
      expect(rows.length).toBe(1);
      expect(rows[0].changeType).toBe(ChangeType.Update);
      expect(rows[0].changeTypeText).toBeUndefined();
      expect(rows[0].baseEntry).toBeUndefined();
      expect(rows[0].expandedSections.length).toBe(1);
      const entries = rows[0].expandedSections[0].entries;
      expect(entries.length).toBe(2);
      expect(entries[0].labelText).toBe('Code');
      expect(entries[0].fromValueText).toBe('"ABC"');
      expect(entries[0].toValueText).toBe('"123"');
      expect(entries[1].labelText).toBe('Description');
      expect(entries[1].fromValueText).toBe('"Desc"');
      expect(entries[1].toValueText).toBe('"Description"');
    });

    it('should populate changeHistoryRow with user and date info when Delete change type is received', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
      const cm = MyChangeHelper.createChangeModel(ChangeType.Delete);
      cm.values.push(MyChangeHelper.createStringChange('code', 'Code', '123', undefined));

      subject.receiveChange(cm);
      subject.selectItems([{ id: cm.objectId, label: 'test' }], MyChangeHelper.typeId);

      const rows = subject.groups[0].changeHistoryRows;
      expect(rows.length).toBe(1);
      expect(rows[0].changeType).toBe(ChangeType.Delete);
      expect(rows[0].objectId).toBe(cm.objectId);
      expect(rows[0].dateOfChange).toBeDefined();
      expect(rows[0].userName).toBe('userName');
      expect(rows[0].userId).toBe('userId');
      expect(rows[0].expandedSections.length).toBe(1);
      expect(rows[0].expandedSections[0].entries.length).toBe(1);
      expect(rows[0].expandedSections[0].entries[0].labelText).toBe('Code');
      expect(rows[0].expandedSections[0].entries[0].fromValueText).toBe('"123"');
    });
  });

  describe('selectItems and refreshChanges', () => {
    it('should filter change rows to matching item only when selectItems is called with a single item', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));

      const cm1 = MyChangeHelper.createChangeModel(ChangeType.Add);
      cm1.objectId = '1';
      cm1.baseFieldName = 'code';
      cm1.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));

      const cm2 = MyChangeHelper.createChangeModel(ChangeType.Update);
      cm2.objectId = '2';
      cm2.values.push(MyChangeHelper.createStringChange('code', 'Code', 'XYZ', '123'));

      subject.receiveChanges([cm1, cm2]);
      subject.selectItems([{ id: '1', label: 'test' }], MyChangeHelper.typeId);

      const rows = subject.groups[0].changeHistoryRows;
      expect(rows.length).toBe(1);
      expect(rows[0].objectId).toBe('1');
    });

    it('should filter changes by field name when selectedFilter is set and refreshChanges is called', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));
      const cm = MyChangeHelper.createChangeModel(ChangeType.Delete);
      cm.objectId = '1';
      cm.values.push(MyChangeHelper.createStringChange('code', 'Code', '123', undefined));

      subject.receiveChange(cm);
      subject.selectItems([{ id: '1', label: 'test' }], MyChangeHelper.typeId);

      subject.groups[0].selectedFilter = 'code';
      subject.refreshChanges('gid');
      expect(subject.groups[0].changeHistoryRows.length).toBe(1);

      subject.groups[0].selectedFilter = 'nonexistentField';
      subject.refreshChanges('gid');
      expect(subject.groups[0].changeHistoryRows.length).toBe(0);
    });

    it('should include all matching items and set rowTitle from label when selectItems is called with multiple items', () => {
      const subject = new MyChangeHelper(TestBed.inject(TranslocoService));

      const cm1 = MyChangeHelper.createChangeModel(ChangeType.Delete);
      cm1.objectId = '1';
      cm1.values.push(MyChangeHelper.createStringChange('code', 'Code', '123', undefined));

      const cm2 = MyChangeHelper.createChangeModel(ChangeType.Delete);
      cm2.objectId = '2';
      cm2.values.push(MyChangeHelper.createStringChange('code', 'Code', '456', undefined));

      subject.receiveChanges([cm1, cm2]);
      subject.selectItems(
        [
          { id: '1', label: 'item1' },
          { id: '2', label: 'item2' },
        ],
        MyChangeHelper.typeId
      );

      const rows = subject.groups[0].changeHistoryRows;
      expect(rows.length).toBe(2);
      expect(rows.some((r) => r.rowTitle === 'item1')).toBe(true);
      expect(rows.some((r) => r.rowTitle === 'item2')).toBe(true);
    });
  });
});

describe('HistoryFieldChange', () => {
  describe('formatValue', () => {
    it('should wrap value in double quotes when DataType is String', () => {
      const fc = new HistoryFieldChange(
        {
          fieldName: 'name',
          fieldDisplayName: 'display',
          dataType: DataType.String,
          valueToTextMap: [],
          format: '',
        },
        'from',
        'to'
      );
      expect(fc.formatValue('ABC')).toBe('"ABC"');
      expect(fc.formatValue(undefined)).toBe('""');
    });

    it('should return empty string for Object type when no objectHandler is set', () => {
      const fc = new HistoryFieldChange(
        {
          fieldName: 'name',
          fieldDisplayName: 'display',
          dataType: DataType.Object,
          valueToTextMap: [],
          format: '',
        },
        undefined,
        {}
      );
      expect(fc.formatValue({})).toBe('');
    });

    it('should call objectHandler and return its result for Object type when objectHandler is set', () => {
      const fc = new HistoryFieldChange(
        {
          fieldName: 'name',
          fieldDisplayName: 'display',
          dataType: DataType.Object,
          valueToTextMap: [],
          format: '',
        },
        undefined,
        {}
      );
      fc.objectHandler = jest.fn().mockReturnValue('obj');
      expect(fc.formatValue({})).toBe('obj');
      expect(fc.objectHandler).toHaveBeenCalledWith(fc, {});
    });

    it('should format Array elements using objectHandler and valueToTextMap when set', () => {
      const fc = new HistoryFieldChange(
        {
          fieldName: 'name',
          fieldDisplayName: 'display',
          dataType: DataType.Array,
          valueToTextMap: [new ValueToText(1, 'one')],
          format: '',
        },
        undefined,
        []
      );
      fc.objectHandler = jest.fn().mockReturnValue('obj');
      expect(fc.formatValue([{}, 1])).toBe('obj, one');
    });

    it('should call emptyArrayHandler and return its result when Array value is empty', () => {
      const fc = new HistoryFieldChange(
        {
          fieldName: 'name',
          fieldDisplayName: 'display',
          dataType: DataType.Array,
          valueToTextMap: [new ValueToText(1, 'one')],
          format: '',
        },
        undefined,
        []
      );
      fc.emptyArrayHandler = jest.fn().mockReturnValue('empty');
      expect(fc.formatValue([])).toBe('empty');
      expect(fc.emptyArrayHandler).toHaveBeenCalledWith(fc);
    });

    it('should look up text from valueToTextMap when DataType is Number and valueToTextMap is set', () => {
      const fc = new HistoryFieldChange(
        {
          fieldName: 'name',
          fieldDisplayName: 'display',
          dataType: DataType.Number,
          valueToTextMap: [new ValueToText(1, 'one')],
          format: '',
        },
        undefined,
        {}
      );
      expect(fc.formatValue(1)).toBe('one');
    });

    it('should format Number using FormatParse when no valueToTextMap is set', () => {
      const fc = new HistoryFieldChange(
        {
          fieldName: 'name',
          fieldDisplayName: 'display',
          dataType: DataType.Number,
          valueToTextMap: undefined,
          format: '',
        },
        undefined,
        {}
      );
      const result = fc.formatValue(1);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should look up text from valueToTextMap when DataType is Boolean and valueToTextMap is set', () => {
      const fc = new HistoryFieldChange(
        {
          fieldName: 'name',
          fieldDisplayName: 'display',
          dataType: DataType.Boolean,
          valueToTextMap: [new ValueToText(true, 'yes')],
          format: '',
        },
        undefined,
        {}
      );
      expect(fc.formatValue(true)).toBe('yes');
    });

    it('should return a string when DataType is Date', () => {
      const fc = new HistoryFieldChange(
        {
          fieldName: 'name',
          fieldDisplayName: 'display',
          dataType: DataType.Date,
          valueToTextMap: undefined,
          format: '',
        },
        undefined,
        {}
      );
      expect(typeof fc.formatValue('')).toBe('string');
    });
  });
});
