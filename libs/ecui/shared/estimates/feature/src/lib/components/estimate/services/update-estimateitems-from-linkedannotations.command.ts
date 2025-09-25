import {
  ViewState,
  ModalAdapter,
  CommandState,
  ViewInfoKeys,
  SnackbarService,
} from '@hcworkspace/ecui/ui-common';
import {
  UndoRedoStack,
} from '@hcworkspace/ecui/utils-common';
import { ViewRow } from '@hcworkspace/ecui/ui-common';
import {
EstimateItem,
  EstimateItemGroupRow,
EstimateItemParentFooter,
} from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { TranslocoService } from '@jsverse/transloco';
import { ModalAdapterIds } from '../modal-adapter-ids';
import { UpdateEstimateItemsFromLinkedAnnotationsService } from './update-estimateitems-from-linkedannotations.service';
import { inject, Injector, runInInjectionContext } from '@angular/core';
import { LinkUnlinkStateService, TakeoffQuantityChange } from '../takeoff-quantity-change';
import { TakeoffCalculatorResult, TakeoffCalculatorService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { EstimateDataAccess } from '../../../services/EstimateDataAccess';
import { take } from 'rxjs';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { FormulaResult, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';

export class UpdateEstimateItemsFromLinkedAnnotationsCommand {
  private readonly errorMessageModalAdapter: ModalAdapter;

  constructor (
    private viewState: ViewState,
    private undoRedoStack: UndoRedoStack,
    private translation: TranslocoService,
    private linkUnlinkStateService: LinkUnlinkStateService,
    private snackbarService: SnackbarService,   
    private estimateDataAccess: EstimateDataAccess,
    private uiContext: { components: { component: any; data: any }[]},
    private modalAdapters: ModalAdapter[],
    private injector: Injector
  ) {
      //this.modifyCellsModalAdapter = modalAdapters.firstOrDefault((ma) => ma.id === ModalAdapterIds.ModifyCells); TODOSS
      this.errorMessageModalAdapter = modalAdapters.find((ma) => ma.id === ModalAdapterIds.SimpleModal);
  }

  public queryCommand(state: CommandState, arg?: any): boolean {
      // TODOSS implementation
      let canUpdate = false;
      const selection = this.viewState.getSelection();
      if (selection.isRowSelection) {
        const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
        if (selection.isSingleRowSelection) {
          canUpdate =
            rows.filter(
              (row) =>
                !(row.dataItem instanceof EstimateItemParentFooter) && !(row.dataItem instanceof EstimateItemGroupRow)
            ).length > 0;
        } else {
          let selectedGroupRow = rows.filter((row) => row.dataItem instanceof EstimateItemGroupRow).length > 0;

          if (selectedGroupRow) {
            canUpdate = false;
          } else {
            canUpdate = true;
          }
        }
      }

      if (state) 
        state.isDisabled = !canUpdate;

        const viewInfo = this.viewState.getViewInfo();
        if (viewInfo.key === ViewInfoKeys.TotalsPage || viewInfo.key === ViewInfoKeys.WbsItems) {
          state.isHidden = canUpdate;
          canUpdate = false;
        }

      return canUpdate;
  }

  public executeCommand(arg?: any): boolean {
    if (!this.queryCommand(undefined, arg)) {
      return false;
    }

    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
    let selectedEstimateItems: EstimateItem[] = [];

    const selectedRows = this.viewState.getSelectedRows();

    //libs/ecui/shared/takeoff-calculator/feature/src/lib/components/takeoff-calculator/takeoff-calculator-state.ts calculateQuantity
    
    // TODOSS - handle assemblies, grouped rows, combined rows
    for (let ix = 0; ix < selectedRows.length; ix++) {
      let rowData = selectedRows[ix].dataItem as EstimateItem;
      if (rowData) {
        selectedEstimateItems.push(rowData);
      }
    }

    runInInjectionContext(this.injector, () => {
      const updateEstimateItemsFromLinkedAnnotationsService = inject(UpdateEstimateItemsFromLinkedAnnotationsService);
      const takeoffCalculatorService = inject(TakeoffCalculatorService);
      const unitRepository = inject(UnitRepository);

      updateEstimateItemsFromLinkedAnnotationsService.updateFromLinkedAnnotations(selectedEstimateItems).subscribe((result) => {
        console.log(`[${new Date().toLocaleTimeString()}] Update from linked annotations completed.`, result);

        const takeoffQuantityChange = new TakeoffQuantityChange(
          this.viewState,
          this.translation,
          this.linkUnlinkStateService,
          takeoffCalculatorService,
          unitRepository,
          this.snackbarService,   
          this.estimateDataAccess,
          this.undoRedoStack,
          this.uiContext // TODOSS - what is the purpose for it
        );

        const takeoffCalculatorResults = [];

        for (const updatedItem of result.updatedEstimateItems) {
          for (const passWithUpdatedAnnotations of updatedItem.updatedPasses.values()) {
            const formulaResults : FormulaResult[] = [
              new FormulaResult(
                passWithUpdatedAnnotations.originalPass.formulaId, 
                passWithUpdatedAnnotations.formula.name,
                passWithUpdatedAnnotations.updatedPassResult?.value ?? 0,
                passWithUpdatedAnnotations.updatedPassResult.unit)
            ];

            const takeoffCalculatorResult: TakeoffCalculatorResult = {
              passNumber: passWithUpdatedAnnotations.originalPass.passNumber,
              passRemark: passWithUpdatedAnnotations.originalPass.remark,
              formulaId: passWithUpdatedAnnotations.originalPass.formulaId,
              values: passWithUpdatedAnnotations.usedVariableValues,
              results: formulaResults,
            };

            takeoffCalculatorResults.push({
              estimateItem: updatedItem.selectedEstimateItem,
              takeoffCalculatorResult: takeoffCalculatorResult
            });
          }
        }

        takeoffQuantityChange.applyTakeoffCalculatorResults(takeoffCalculatorResults, ChangeMethod.ReplacePass);
      });
    });

    return true;
  }
}