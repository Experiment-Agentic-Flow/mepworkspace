import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { SelectDialogComponent } from '././select-dialog.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { selectionInfo } from './selection-info';
import { SourceInfo } from './source-info';
import { de } from 'date-fns/locale';

describe('SelectDialogComponent', () => {
  let component: SelectDialogComponent;
  let fixture: ComponentFixture<SelectDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        SelectDialogComponent,
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(SelectDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('init', () => {
    it('should initialize modal info and dropdownSelectionInfo when source data is provided with valid dropdownList', () => {
      const costCenter = { id: '1', libraryId: '1', name: 'south' };
      const sourceInfo: SourceInfo = {
        sourceId: '1',
        sourceName: 'new',
        itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: [costCenter] }],
        sourceItemCode: 'CODE1',
        sourceItemDescription: 'desc1'
      };
      const data = {
        sourceInfo,
        translationKeyPath: 'translate',
        popupMessage: 'msg'
      };

      component.init(data);

      expect(component.modalInfo).toEqual(sourceInfo);
      expect(component.modalInfo.sourceItemCode).toEqual('CODE1');
      expect(component.modalInfo.sourceItemDescription).toEqual('desc1');
      expect(component.popupMessage).toEqual('msg');
      expect(component.translationKeyPath).toEqual('translate');
      expect(component.dropdownSelectionInfo).toHaveLength(1);
      expect(component.dropdownSelectionInfo[0].selectedId).toEqual(costCenter.id);
      expect(component.dropdownSelectionInfo[0].sourceId).toEqual(sourceInfo.sourceId);
    });

    it('should preserve empty sourceItemCode and sourceItemDescription when they are blank strings', () => {
      const costCenter = { id: '42', libraryId: '1', name: 'north' };
      const sourceInfo: SourceInfo = {
        sourceId: '2',
        sourceName: 'new',
        itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: [costCenter] }],
        sourceItemCode: '',
        sourceItemDescription: ''
      };
      const data = { sourceInfo, translationKeyPath: 'translate', popupMessage: 'popup' };

      component.init(data);

      expect(component.modalInfo).toEqual(sourceInfo);
      expect(component.modalInfo.sourceItemCode).toEqual('');
      expect(component.modalInfo.sourceItemDescription).toEqual('');
    });

    it('should not update modalInfo when sourceInfo has an empty itemsSourceList', () => {
      const sourceInfo: SourceInfo = {
        sourceId: '3',
        sourceName: 'empty',
        itemsSourceList: [],
        sourceItemCode: 'CODE',
        sourceItemDescription: 'desc'
      };

      component.init({ sourceInfo, popupMessage: 'msg' });

      expect(component.modalInfo).toEqual(new SourceInfo());
      expect(component.dropdownSelectionInfo).toHaveLength(0);
    });

    it('should not populate dropdownSelectionInfo entry when dropdownList is empty for an item', () => {
      const sourceInfo: SourceInfo = {
        sourceId: '4',
        sourceName: 'nodropdown',
        itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: [] }],
        sourceItemCode: 'C',
        sourceItemDescription: 'D'
      };

      component.init({ sourceInfo, translationKeyPath: 'some.path', popupMessage: 'msg' });

      expect(component.modalInfo).toEqual(sourceInfo);
      expect(component.dropdownSelectionInfo).toHaveLength(0);
    });

    it('should keep default translationKeyPath when translationKeyPath is not provided', () => {
      const costCenter = { id: '5', libraryId: '1', name: 'west' };
      const sourceInfo: SourceInfo = {
        sourceId: '5',
        sourceName: 'nopath',
        itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: [costCenter] }],
        sourceItemCode: 'X',
        sourceItemDescription: 'Y'
      };

      component.init({ sourceInfo, popupMessage: 'msg' });

      expect(component.translationKeyPath).toEqual('estimates.estimate.chooseCostCenterPopup.');
    });
  });

  describe('onCancel', () => {
    it('should emit close with no arguments when cancel is called', () => {
      const closeEmit = jest.spyOn(component.close, 'emit');
      component.onCancel();
      expect(closeEmit).toHaveBeenCalledTimes(1);
      expect(closeEmit).toHaveBeenCalledWith();
    });
  });

  describe('onApply', () => {
    it('should emit applyClicked with current dropdownSelectionInfo when apply is called', () => {
      const selection = new selectionInfo();
      selection.selectedId = '1';
      selection.sourceId = 'src1';
      component.dropdownSelectionInfo = [selection];

      const spy = jest.spyOn(component.applyClicked, 'emit');
      component.onApply();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(component.dropdownSelectionInfo);
    });
  });

  describe('selectionChange', () => {
    it('should update selectedId at the given index when selection changes', () => {
      const info0 = new selectionInfo();
      const info1 = new selectionInfo();
      component.dropdownSelectionInfo = [info0, info1];

      component.selectionChange(0, 'first');
      component.selectionChange(1, 'second');

      expect(component.dropdownSelectionInfo[0].selectedId).toEqual('first');
      expect(component.dropdownSelectionInfo[1].selectedId).toEqual('second');
    });
  });
});
