import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { Formula, Variable} from '@hcworkspace/ecui/shared/formulas/model';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { BsSimpleModalComponent, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { BreadcrumbItem, SortingColumnHeadersLogic } from '@hcworkspace/ecui/ui-common';
import { DataType, FieldPath, FieldUtils, FormatParse, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import * as cloneDeep from 'lodash/cloneDeep';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'twineworkspace-formulas',
  templateUrl: './formulas.component.html',
  styleUrls: ['./formulas.component.scss']
})
export class FormulasComponent implements OnInit, OnDestroy {
  @ViewChild('formulaCantDeleteModal') formulaCantDeleteModal: BsSimpleModalComponent;
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  allFormulas: Formula[] = [];
  formulasLoaded = false;
  unsubscribe = new Subject<void>();
  getElementText = this.translation.translate;
  customTypeString = 'custom';
  columnHeadersLogic: SortingColumnHeadersLogic<Formula>;
  showTitleInTitleBar = true;
  private translationLanguageChanged: TranslationLanguageChanged;

  constructor(
    //private formulaService: FormulaService,
    private formulaRepository: FormulaRepository,
    private readonly _snackbarService: SnackbarService,
    private titleBarService: TitleBarService,
    private translation: TranslocoService,
    private readonly router: Router
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.languageChanged();
    
    this.columnHeadersLogic = new SortingColumnHeadersLogic<Formula>();
    this.columnHeadersLogic.addSort(FieldPath.nameof<Formula>('name'), DataType.String);
  }

  ngOnInit() {
    this.setBreadcrumbs(this.translation.translate('formulas.breadcrumbTableName'));
    this.formulaRepository.reset();
    //load all the system formulas
    this.formulaRepository.getFormulas().subscribe(
      (data) => {
        this.allFormulas = data;        
        this.sortRows();
        this.columnHeadersLogic.rows = this.allFormulas;
      }
      // ,(error) => {
      //   console.log("Error getting formulas", error);
      // }
    );

    this.formulasLoaded = true;

    // this.translation.events$
    //   .pipe(filter(e => e.type === 'translationLoadSuccess'))
    //   .pipe(takeUntil(this.unsubscribe))
    //   .subscribe(() => {
    //     this.setBreadcrumbs(this.translation.translate('formulas.breadcrumbTableName'));
    //   });
  }

  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const title = this.translation.translate("formulas.title");
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({name: title, id: ""});
    }
  }

  languageChanged() {
    this.setBreadcrumbs(this.translation.translate('formulas.breadcrumbTableName'));
    this.setupTitleBarItem();
  }

  ngOnDestroy(): void {
    this.titleBarService.clear();
    this.translationLanguageChanged.destroy();
  }

  resortedRows(fieldName: string) {
    this.allFormulas = [...this.columnHeadersLogic.rows];
  }

  sortRows() {
    this.allFormulas.sort((a,b) => FieldUtils.compareStrings(a.name, b.name));
  }

  // ngOnDestroy() {
  //   this._snackbarService.clearEntry();
  //   this.unsubscribe.next();
  //   this.unsubscribe.complete();
  // }

  get hasFormulaError(): boolean {
    //TODO
    return false;
  }

  duplicatedFormula(formulaToDuplicate: Formula) {
    const duplicateFormula = FormulasComponent.clone(formulaToDuplicate);
    duplicateFormula.name = this.getDuplicateFormulaDescription(formulaToDuplicate.name);
    const localizationMessage = this.translation.translate('formulas.duplicateSuccess');
      this.formulaRepository.add(duplicateFormula).subscribe(
        (result) => {         
          const formula = Formula.fromDto(result);
          this.formulaRepository.add(result).subscribe(() => {
            this.allFormulas.push(formula);
            this.sortRows();
            this.showSnackbar(
              localizationMessage,
              SnackbarEntryMessageType.Success,
              SnackbarEntryActionType.None
            );
          });
        }
      );
  }

  private uniqueFormulaName() {
    let n = this.allFormulas && this.allFormulas.length ? this.allFormulas.length + 1 : 1;
    let name: string;
    let formula: Formula;
    const replacement = "[[index]]";
    const key = "defaultNameFormat";
    const defaultNameFormat = this.translation.translate('formulas.' + key) ?? "Formula " + replacement;

    do {
      const indexText = FormatParse.getFormattedNumberText(n, '');
      if (defaultNameFormat.indexOf(replacement) < 0)
        name = defaultNameFormat + indexText;
      else
        name = defaultNameFormat.replace(replacement, indexText);

      formula = this.allFormulas.find(f => f.name === name);
      ++n;
    } while (formula);

    return name;
  }

  deleteFormula(formula: Formula) {
    this.formulaRepository.delete(formula.id).subscribe(
      () => {
        const localizationMessage = this.translation.translate('formulas.deleteSuccess');
        this.showSnackbar(
          localizationMessage,
          SnackbarEntryMessageType.Success,
          SnackbarEntryActionType.Undo,
          formula,
          this.onUndoDelete.bind(this)
        );
        this.allFormulas.remove(formula);
      }
    );
  }

  addFormula() {
    //add a blank formula
    const formula = new Formula();
    formula.name = this.uniqueFormulaName();
    this.formulaRepository.add(formula).subscribe(
      (result) => {

        if (result.id && result.id.length > 1) {
          this.router.navigate(["formulas/formulastable", result.id]);
        }
      }
      // Commented out for coverage
      //, error => console.log("Error adding formula", error)
    );
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push(BreadcrumbItem.createRouteItem(this.translation.translate('formulas.breadcrumbTitle'), '/libraries/formulas'));
    this.breadcrumbItems.push(BreadcrumbItem.createLabelItem(this.translation.translate('formulas.breadcrumbTableName')));
  }

  onUndoDelete(formula: Formula) {
    if (formula) {
      this.formulaRepository.restore(formula.id).subscribe(res => {
        let data = res;
        if (data) {
          this.formulaRepository.add(data).subscribe(() => {
            this.allFormulas.push(formula);
            this.sortRows();
          });
        }
      });
    }
  }  

  showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show('formulas', messageType, message, actionType, data => action(data), data);
    } else {
      this._snackbarService.show('formulas', messageType, message, actionType);
    }
  }

  // showCantDeleteModal() {
  //   if (this.formulaCantDeleteModal) {
  //     const data = new BaseModalData();
  //     data.modalClass = 'modal-lg';
  //     data.width = '560px';

  //     data.title = this.translation.translate('formulas.modalPopup.cantDeleteFormula');
  //     data.paragraphs = [this.translation.translate('formulas.modalPopup.cantDeleteFormulaParagraph')];

  //     data.okText = this.translation.translate('ok');

  //     this.formulaCantDeleteModal.init(data);
  //     this.formulaCantDeleteModal.show();
  //   }
  // }

  // formulaCantDeleteOkClick() {
  //   //TODO
  //   //let formula = this.allFormulas.find(au => au.formulaHasError);

  //   //if (formula) {
  //   //  formula.setFocusOnErrorElement();
  //   //}
  // }

  // onNewRowDelete(formula: FormulaDto) {
  //   this.allFormulas.remove(formula);
  //   this.allFormulas = [...this.allFormulas];
  // }

  get snackBarIsOpen(): boolean {
    return (
      this._snackbarService.entry !== undefined
      /*&& this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo*/
    );
  }

  getDuplicateFormulaDescription(duplicateFormulaDescription: string): string {
    let formulaName =
      duplicateFormulaDescription.indexOf('Copy') === -1
        ? 'Copy of ' + duplicateFormulaDescription
        : duplicateFormulaDescription;
    if (formulaName.indexOf('Copy') > -1) {
      let number = 1;
      let isFormulaAlreadyAvailable = this.allFormulas.findIndex(formula => formula.name === formulaName);
      if (isFormulaAlreadyAvailable > -1) {
        formulaName = formulaName.replace('Copy of', 'Copy ' + number.toString() + ' of');
        const descArray = formulaName.split(' ');

        if (formulaName.indexOf('Copy of') === -1) number = +descArray[1];
        while (number) {
          isFormulaAlreadyAvailable = this.allFormulas.findIndex(formula => formula.name === formulaName);
          if (isFormulaAlreadyAvailable > -1) {
            number++;
          } else {
            break;
          }
          descArray[1] = FormatParse.getFormattedNumberText(number, '');
          formulaName = descArray.join(' ');
        }
      }
    }

    return formulaName;
  }

  static clone(formula: Formula): Formula {
    let newFormula = new Formula();
    newFormula = cloneDeep(formula);
    newFormula.id = undefined;

    if (newFormula.variables) {
      newFormula.variables = formula.variables.map(v => {
        const newAssemblyVariable = new Variable();
        Object.assign(newAssemblyVariable, v);
        newAssemblyVariable.id = Guid.create().toString();
        return newAssemblyVariable;
      });
    }

    return newFormula;
  }
}
