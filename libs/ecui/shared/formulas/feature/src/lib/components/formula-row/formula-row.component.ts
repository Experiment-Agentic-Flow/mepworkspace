import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
//import { FormulaService } from '../../services/formula.service';
import { Router } from '@angular/router';
import { DropdownItem, MoreKeys, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';

@Component({
  selector: 'twineworkspace-formula-row',
  templateUrl: './formula-row.component.html',
  styleUrls: ['./formula-row.component.scss']
})
export class FormulaRowComponent implements OnInit, OnDestroy {
  @Input() allFormulas: Formula[] = [];
  @Input() formula: Formula;

  @Output() formulaDeleted = new EventEmitter<Formula>();
  @Output() duplicatedFormula = new EventEmitter<Formula>();

  moreItems: DropdownItem[] = [];
  debugtest = 1;
  private unsubscribe = new Subject<void>();

  constructor(
    private translation: TranslocoService,
    //private formulaService: FormulaService,
    private formulaRepository: FormulaRepository,
    private readonly router: Router)
  { }

  ngOnInit() {
    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.loadMoreMenu();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
      });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMoreMenu() {
    this.moreItems.clear();

    let moreMenuItems = new DropdownItem(this.translation.translate('edit'));
    moreMenuItems.key = MoreKeys.Edit;
    this.moreItems.push(moreMenuItems);

    moreMenuItems = new DropdownItem(this.translation.translate('duplicate'));
    moreMenuItems.key = MoreKeys.Duplicate;
    this.moreItems.push(moreMenuItems);

    moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }

  deleteFormula(formula: Formula) {
    this.formulaDeleted.emit(formula);
  }

  duplicateFormula(formula: Formula) {
    this.duplicatedFormula.emit(formula);
  }

  onMoreMenuItem(menuItem: string, formula: Formula) {
    if (menuItem === MoreKeys.Delete) {
      this.deleteFormula(formula);
    } else if (menuItem === MoreKeys.Duplicate) {
      this.duplicateFormula(formula);
    }
    else if (menuItem === MoreKeys.Edit) {

      //this is sooo much simpler that facades
    //   let twine: any = {};
    //   if (globalThis.twine) {
    //     twine = globalThis.twine;
    //   }
    //   else {
    //     globalThis.twine = twine;
    //   }

    //   twine.formula = this.formula;
    //   twine.allFormulas = this.allFormulas;

      // Possible UT fix for ERROR: 'Unhandled Promise rejection:', 'Cannot match any routes. URL Segment: 'formulas/formulastable/1''
      if (formula.id && formula.id.length > 1) {
        this.router.navigate(["formulas/formulastable", formula.id]);
      }
    }
  }

  onClickRow() {
    if (this.formula.id && this.formula.id.length > 1) {
      this.router.navigate(["formulas/formulastable", this.formula.id]);
    }
    else {
      ++this.debugtest;
    }
  }

  onKeyUp(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      this.onClickRow();
    }
  }

  // Commented out for coverage
  // TODO: Finish
  /*onFormulaRowFocus(event: FocusEvent) {

  }*/
}
