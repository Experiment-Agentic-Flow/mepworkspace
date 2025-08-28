import { TestBed } from '@angular/core/testing';
import { ModifyCellsCommand } from './modify-cells-command';
import { CommandState, ModalAdapter, SelectionCellRange, SnackbarService, ViewInfo, ViewInfoKeys, ViewSelection, ViewState } from '@hcworkspace/ecui/ui-common';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Estimate } from '../../../data/Estimate';
import { EstimateItem } from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { ModalAdapterIds } from '../modal-adapter-ids';

describe('ModifyCellsCommand', () => {
    let subject: ModifyCellsCommand;
    let viewState = new ViewState();
    let modal = { show: () => {}, hide: () => {}, init: (data: any) => {} };
    let modal2 = { show: () => {}, hide: () => {}, init: (data: any) => {} };
    let undoRedoStack = new UndoRedoStack();
    let snackbarService: SnackbarService;
    let translation: TranslocoService;
    let modifyCellsModalAdapter = new ModalAdapter(ModalAdapterIds.ModifyCells, modal);
    let errorMessageModalAdapter = new ModalAdapter(ModalAdapterIds.SimpleModal, modal2);
    let estimate = new Estimate("1", "1");
    const ei = new EstimateItem('eid', '1');
    ei.code = 'code';
    ei.takeoffUnit = 'sqft';
    estimate.estimateItems.add(ei);

    let estimateViewRecManager = new EstimateViewRecManager(undefined, EstimateItem.typeId, undefined, undefined, new UndoRedoStack());
    estimateViewRecManager.viewRecParent = estimate;
    estimateViewRecManager.estimate = estimate;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
              TranslocoLocaleModule
            ],
        }).compileComponents();
      });

    beforeEach(() => {
      snackbarService = TestBed.inject(SnackbarService);
      translation = TestBed.inject(TranslocoService);
      subject = new ModifyCellsCommand(viewState, undoRedoStack, snackbarService, translation, [modifyCellsModalAdapter, errorMessageModalAdapter]);
      subject.viewState.viewRecManager = estimateViewRecManager;
    });    

    it ("should query and execute", () => {
      let selection = new ViewSelection();
      let viewInfo = new ViewInfo();
      spyOn(viewState, "getViewInfo").and.returnValue(viewInfo);
      spyOn(viewState, "getSelection").and.returnValue(selection);

      let state = new CommandState();

      selection.ranges = [SelectionCellRange.createRowSelection(1, 1)];
      expect(subject.queryCommand(state)).toBeFalse();
      expect(state.isDisabled).toBeTrue();
      expect(subject.executeCommand()).toBeFalse();

      selection.ranges = [SelectionCellRange.createCellSelection(1, 1)];
      expect(subject.queryCommand(state)).toBeTrue();
      expect(state.isDisabled).toBeFalse();
      expect(subject.executeCommand()).toBeTrue();

      state = new CommandState();
      state.isDisabled = false;
      viewInfo.key = ViewInfoKeys.TotalsPage;
      subject.queryCommand(state);
      expect(state.isDisabled).toBeTrue();
      expect(state.isHidden).toBeTrue();
    });    
});
