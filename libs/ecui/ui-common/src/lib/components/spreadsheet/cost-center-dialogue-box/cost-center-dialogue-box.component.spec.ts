import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostCenterDialogueBoxComponent } from './cost-center-dialogue-box.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService, TRANSLOCO_TRANSPILER } from '@ngneat/transloco';
import { CostCenterDto, CostLibraryDto, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { selectionInfo, SourceInfo } from './cost-center-selection-model';

describe('CostcenterDialogueBoxComponent', () => {
  let component: CostCenterDialogueBoxComponent;
  let fixture: ComponentFixture<CostCenterDialogueBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CostCenterDialogueBoxComponent],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CostCenterDialogueBoxComponent);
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
    sourceInfo = { sourceId: '1', sourceName: "new", itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary.costCenter }], estimateItemDetails: { code: '1', description: 'des' } };
    let data = {
      sourceInfo: sourceInfo,
      translationString: 'translate',
      popupMessage: 'msg'
    };
    component.ngOnInit();
    component.init(data);

    costLibrary.costCenter = [costCenter];
    sourceInfo = { sourceId: '1', sourceName: "new", itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary.costCenter }], estimateItemDetails: { code: '1', description: 'des' } };
    data = {
      sourceInfo: sourceInfo,
      translationString: 'translate',
      popupMessage: 'msg'
    };
    component.init(data);

    const item = new ItemDto();
    sourceInfo = { sourceId: '1', sourceName: "new", itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary.costCenter }], estimateItemDetails: { code: item.code, description: item.description } }
    data = {
      sourceInfo: sourceInfo,
      translationString: 'translate',
      popupMessage: 'msg'
    };

    component.ngOnInit();
    component.init(data);
    expect(component.modalInfo).toEqual(sourceInfo);
    expect(component.modalInfo.estimateItemDetails.code).toEqual(item.code);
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
    component.modalInfo = { sourceId: '1', sourceName: "new", itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary.costCenter }], estimateItemDetails: { code: item.code, description: item.description } }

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
