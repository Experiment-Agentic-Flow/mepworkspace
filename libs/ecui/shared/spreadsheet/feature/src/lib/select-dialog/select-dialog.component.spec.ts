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
    it('should initialize modal info when source data is provided', () => {
      const costCenter = {
        id : '1',
        libraryId : "1",
        name : "south",
      }

      const costLibrary = { id: '1', name: 'CL1' } as any;
      let sourceInfo = new SourceInfo();
      sourceInfo = { sourceId: '1', sourceName: "new", itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary.costCenter }], sourceItemCode: '1', sourceItemDescription: 'des' };
      let data = {
        sourceInfo: sourceInfo,
        translationKeyPath: 'translate',
        popupMessage: 'msg'
      };
      component.ngOnInit();
      component.init(data);

      costLibrary.costCenter = [costCenter];
      sourceInfo = { sourceId: '1', sourceName: "new", itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary.costCenter }], sourceItemCode: '1', sourceItemDescription: 'des' };
      data = {
        sourceInfo: sourceInfo,
        translationKeyPath: 'translate',
        popupMessage: 'msg'
      };
      component.init(data);

      const item = {
        code: '',
        description: ''
      };
      sourceInfo = { sourceId: '1', sourceName: "new", itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary.costCenter }], sourceItemCode: item.code, sourceItemDescription: item.description }
      data = {
        sourceInfo: sourceInfo,
        translationKeyPath: 'translate',
        popupMessage: 'msg'
      };

      component.ngOnInit();
      component.init(data);
      expect(component.modalInfo).toEqual(sourceInfo);
      expect(component.modalInfo.sourceItemCode).toEqual(item.code);
    });
  });

  describe('onCancel', () => {
    it('should emit close when cancel is called', () => {
      const closeEmit = jest.spyOn(component.close, "emit");
      component.onCancel();
      expect(closeEmit).toHaveBeenCalled();
    });
  });

  describe('onApply', () => {
    it('should emit applyClicked when apply is called', () => {
      const costLibrary = { id: '1', name: "cL", costCenters: [] } as any;
      const item = {
        code: '1',
        description: 'des'
      };
      component.modalInfo = { sourceId: '1', sourceName: "new", itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary.costCenter }], sourceItemCode: item.code, sourceItemDescription: item.description }

      const spy = jest.spyOn(component.applyClicked, "emit");
      component.onApply();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('selectionChange', () => {
    it('should update selectedId when selection changes', () => {
      component.dropdownSelectionInfo = [new selectionInfo()];
      expect(component.dropdownSelectionInfo[0].selectedId).toBeUndefined();

      component.selectionChange(0, '1');
      expect(component.dropdownSelectionInfo[0].selectedId).toEqual('1');
    });
  });
});
