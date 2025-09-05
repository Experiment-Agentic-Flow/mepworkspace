import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { DrawingsRenameReviewGridExtensionMethods } from '../../configuration/drawing-rename-review-grid-extension-methods';

@Component({
  selector: 'mep-auto-rename-edit-cell-template',
  templateUrl: 'auto-rename-result-edit-cell-template.component.html',
  styleUrls: ['./auto-rename-result-edit-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class AutoRenameResultEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  extensionMethods: DrawingsRenameReviewGridExtensionMethods;
  isGroupingApplied: boolean;
  renameDrawingForm: FormGroup<{
    numberText: FormControl<string>;
    drawingName: FormControl<string>;
  }>;

  private readonly unsubscribe$ = new Subject<void>();

  constructor(private cd: ChangeDetectorRef) {
    super();
  }

  ngOnInit(): void {
    this.renameDrawingForm = new FormGroup({
      numberText: new FormControl(''),
      drawingName: new FormControl('', {
        validators: [Validators.required, this.emptyNameValidator],
      }),
    });
    this.renameDrawingForm.statusChanges.pipe(takeUntil(this.unsubscribe$)).subscribe(() => this.cd.markForCheck());
  }

  onSaveButtonClicked(cell: any) {
    const drawingNameControl = this.renameDrawingForm.controls.drawingName;
    const numberTextControl = this.renameDrawingForm.controls.numberText;
    const currentEditedRow = cell;
    const drawingName = drawingNameControl.value?.trim();
    const numberText = numberTextControl.value?.trim();

    if (this.renameDrawingForm.valid) {
      this.extensionMethods
        .checkIfNameAndNumberIsUnique(drawingNameControl, numberTextControl)
        .pipe(take(1), takeUntil(this.unsubscribe$))
        .subscribe((result) => {
          if (result) {
            drawingNameControl.setErrors(result);
          } else {
            drawingNameControl.setErrors(null);
            this.extensionMethods.saveNewDrawingNameAndNumber(currentEditedRow, drawingName, numberText);
            currentEditedRow.component.closeEditCell();
          }
        });
    }
  }

  onCancelButtonClicked(cell: any) {
    const currentEditedCell = cell;
    currentEditedCell.component.closeEditCell();
  }

  private emptyNameValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');

    if (isEmpty) {
      return { isEmpty: true };
    }
    return null;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
