import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectDialogComponent } from '././select-dialog.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService, TRANSLOCO_TRANSPILER } from '@ngneat/transloco';
import { CostCenterDto, CostLibraryDto, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { selectionInfo, SourceInfo } from './selection-model';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';

describe('CostcenterDialogueBoxComponent', () => {
  let component: SelectDialogComponent;
  let fixture: ComponentFixture<SelectDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectDialogComponent],
      imports: [TranslocoTestingModule, MatIconModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("should init data", () => {
    const costCenter = new CostCenterDto();
    costCenter.id = '1';
    costCenter.libraryId = "1";
    costCenter.name = "south";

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
    sourceInfo = { sourceId: '1', sourceName: "new", itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary.costCenter }], sourceItemCode: '1', sourceItemDescription: 'des'  };
    data = {
      sourceInfo: sourceInfo,
      translationKeyPath: 'translate',
      popupMessage: 'msg'
    };
    component.init(data);

    const item = new ItemDto();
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

  it("should emit onCancel", () => {
    const closeEmit = spyOn(component.close, "emit");
    component.onCancel();
    expect(closeEmit).toHaveBeenCalled();
  });

  it("onApply", () => {
    const costLibrary = { id: '1', name: "cL", costCenters: [] } as any;
    const item = new ItemDto();
    item.code = "1";
    item.description = "des";
    component.modalInfo = { sourceId: '1', sourceName: "new", itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary.costCenter }], sourceItemCode: item.code, sourceItemDescription: item.description }

    const spy = spyOn(component.applyClicked, "emit");
    component.onApply();
    expect(spy).toHaveBeenCalled();
  });

  it("should update cost center Id on select", () => {
    component.dropdownSelectionInfo = [new selectionInfo()];
    expect(component.dropdownSelectionInfo[0].selectedId).toBeUndefined();

    component.selectionChange(0, '1');
    expect(component.dropdownSelectionInfo[0].selectedId).toEqual('1');
  })
});
