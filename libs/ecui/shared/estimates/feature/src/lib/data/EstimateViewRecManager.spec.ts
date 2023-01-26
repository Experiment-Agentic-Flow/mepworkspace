import { Estimate } from './Estimate';
import { EstimateItem } from './EstimateItem';
import { EstimateViewRecManager } from "./EstimateViewRecManager"
import { EstimateDataSource } from './EstimateDataSource';
import { ChangeMethod, ChangeType, TrackableChangeUpdate, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { EstimatingEntity } from './TwineRec';
import { TotalsPageRowItem, TotalsPageRowItemType } from './totalspagerowitem';
import { TotalsPageItem } from './totalspageitem';
import { DataType } from '@hcworkspace/ecui/utils-common';
import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { KeyQuantityType } from 'libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/viewmodel/keyquantitytype';

describe('estimateViewRecManager', () => {
  let estimateViewRecManager: EstimateViewRecManager;
  let estimate: Estimate;

  // beforeEach(async(() => {
  //     TestBed.configureTestingModule({
  //         imports: [TranslocoTestingModule],
  //         providers: [TranslocoHelper.getServiceStub()]
  //     }).compileComponents();
  // }));

  beforeEach(() => {
        estimate = new Estimate("", "");//TranslocoHelper.setup();
    EstimateDataSource.buildMockEstimate(estimate, 10);

    estimateViewRecManager = new EstimateViewRecManager(undefined, EstimateItem.typeId, undefined, new UndoRedoStack());
    estimateViewRecManager.viewRecParent = estimate;
    estimateViewRecManager.estimate = estimate;
  });

  it('should be created', () => {
    expect(estimateViewRecManager).toBeTruthy();
  });

  it('should createBlankItem', () => {
    let blank = estimateViewRecManager.createBlankItem(EstimateItem.typeId);
    expect(blank).toBeTruthy();

        blank = estimateViewRecManager.createBlankItem("junk");
    expect(blank).toBeFalsy();
  });

  it('should resolveToRecsAndField', () => {
    const recs = estimate.estimateItems.getAll();
    const item = recs[0];

        let resolved = estimateViewRecManager.resolveToRecsAndField(item, "anything", EstimateItem.typeId);
    expect(resolved.viewRecs.length).toBeGreaterThan(0);

        resolved = estimateViewRecManager.resolveToRecsAndField(item, "anything", "some-other-typeId");
    expect(resolved.viewRecs.length).toBe(0);
  });

  it('should getViewRecs', () => {
    const recs = estimate.estimateItems.getAll();

    let gotten = estimateViewRecManager.getViewRecs();

    expect(gotten).toBeTruthy();

    if (gotten) {
      expect(gotten.length).toBeGreaterThan(0);
    }

    estimateViewRecManager.viewRecParent = undefined;
    gotten = estimateViewRecManager.getViewRecs();
    if (gotten) {
      expect(gotten.length).toBe(0);
    }

    //estimateViewRecManager.setViewRecs([]);
    estimateViewRecManager.fieldValueCopier(recs[1], recs[0], EstimateItem.nameof('description'));
  });

  it('should fieldWasChanged', () => {
    const recs = estimate.estimateItems.getAll();
    let item = recs[0];
    estimateViewRecManager.estimateDataAccess = <any>{
      updateItem: (
        typeId: string,
        entity: EstimatingEntity,
        changedFieldName: string,
        trackableChangeUpdate: TrackableChangeUpdate,
        changeMethod: ChangeMethod
      ) => {},
    };
    //estimateViewRecManager.estimateDataAccess.trackableChangeUpdate = new TrackableChangeUpdate('', '', '');
    let resolved = estimateViewRecManager.fieldWasChanged(
      item,
      EstimateItem.nameof('takeoffQuantity'),
      20,
      ChangeMethod.CellEdit
    );
    expect(resolved).toBeTruthy();

    resolved = estimateViewRecManager.fieldWasChanged(
      item,
      EstimateItem.nameof('takeoffQuantity'),
      20,
      ChangeMethod.CellEdit
    );
    expect(resolved).toBeTruthy();

    resolved = estimateViewRecManager.fieldWasChanged(
      item,
      EstimateItem.nameof('takeoffQuantity'),
      20,
      ChangeMethod.CellEdit
    );
    expect(resolved).toBeTruthy();

    resolved = estimateViewRecManager.fieldWasChanged(
      item,
      EstimateItem.nameof('formulaName'),
      'formula',
      ChangeMethod.CellEdit
    );
    expect(resolved).toBeTruthy();

    item = recs.firstOrDefault((i) => i.getCostItemsAsArray().length > 0);
    const wbsType = estimate.wbsTypes.getAll()[0];
    // TODO: Right setup
    if (!wbsType.wbsHierarchy) {
      wbsType.wbsHierarchy = <any>{ wbsTypes: [wbsType] };
    }

    estimateViewRecManager.estimateDataAccess = <any>{
      updateItem: (
        typeId: string,
        entity: EstimatingEntity,
        changedFieldName: string,
        trackableChangeUpdate: TrackableChangeUpdate,
        changeMethod: ChangeMethod
      ) => {},
    };

    let fieldName = EstimateItem.nameof('wbsItemsByCode') + '.' + wbsType.code + '.code';
    estimateViewRecManager.fieldWasChanged(item, fieldName, undefined, ChangeMethod.CellEdit);
    //estimateViewRecManager.fieldWasChanged(item, fieldName, 'changed', ChangeMethod.CellEdit);

    fieldName = EstimateItem.nameof('wbsItemsByCode') + '.' + wbsType.code + '.name';
    estimateViewRecManager.fieldWasChanged(item, fieldName, undefined, ChangeMethod.CellEdit);
        
    fieldName = EstimateItem.nameof("keyQuantityType");
    item.estimate = new Estimate('1','est');

    const keyQuantityType = new KeyQuantityType();
    keyQuantityType.id = "123";
    keyQuantityType.name = "hello";
    item.estimate.keyQuantityTypes.add(keyQuantityType);

    expect(estimateViewRecManager.fieldWasChanged(item, fieldName, 'changed', ChangeMethod.CellEdit)).toBeTruthy();
  });

  it('batchChange', () => {
    // else path
    [ChangeType.Add, ChangeType.Update, ChangeType.Delete].forEach((ct) => {
      estimateViewRecManager.batchChangeBegin(ct, ChangeMethod.Unknown);
      estimateViewRecManager.batchChangeEnd(ct, () => {});
    });

    estimateViewRecManager.estimateDataAccess = <any>{
      batchUpdateBegin: () => {},
      batchDeleteBegin: () => {},
      batchAddBegin: () => {},
      batchEnd(completed?: (count: number) => void) {
        if (completed) completed(1);
      },
      batchUpdateEnd(completed?: (count: number) => void) {
        this.batchEnd(completed);
      },
      batchDeleteEnd(completed?: (count: number) => void) {
        this.batchEnd(completed);
      },
      batchAddEnd(completed?: (count: number) => void) {
        this.batchEnd(completed);
      },
    };
    expect(estimateViewRecManager.estimateDataAccess).toBeDefined();

    [ChangeType.Add, ChangeType.Update, ChangeType.Delete].forEach(ct => {
      estimateViewRecManager.batchChangeBegin(ct, ChangeMethod.RowDelete);
      estimateViewRecManager.batchChangeEnd(ct, () => {});
    });
  });

  it('Coverage', () => {
    const recs = estimate.estimateItems.getAll();
    const ei = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);
    expect(
      estimateViewRecManager.fieldValueFormatter(
        ei,
        'Q/T',
        'costItemsByCode.Labor.conversionUnit',
        DataType.String,
        undefined
      )
    ).toBeDefined();

    // else path
    estimateViewRecManager.fieldValueFormatter(ei, 'Q/T', 'any', DataType.Number, undefined);
    //const costCenter = new CostCenter();
    //estimateViewRecManager.fieldValueFormatter(costCenter, 'Q/T', 'any', DataType.String, undefined);

    const tpi = new TotalsPageItem(estimate, '1');
    expect(estimateViewRecManager.rowWasDeleted(tpi, ChangeMethod.RowDelete)).toBeTruthy();

    const tpri = new TotalsPageRowItem(estimate, '2');
    tpri.totalsPageItem = tpi;
    expect(estimateViewRecManager.rowWasDeleted(tpri, ChangeMethod.RowDelete)).toBeTruthy();

    // else path
    tpri.totalsPageItem = undefined;
    estimateViewRecManager.rowWasDeleted(tpri, ChangeMethod.RowDelete);
    //estimateViewRecManager.rowWasDeleted(costCenter, ChangeMethod.RowDelete);
  });
});
