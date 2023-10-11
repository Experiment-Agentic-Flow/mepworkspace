import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { UpdateBomLineRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-edit-bom-line-dialog',
  templateUrl: './edit-bom-line-dialog.component.html',
  styleUrls: ['./edit-bom-line-dialog.component.scss'],
})
export class EditBomLineDialogComponent implements OnInit, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Input() selectedItems: number;
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @Output() editCompleted = new EventEmitter<{ isSuccess: boolean }>();

  private unsubscribe$ = new Subject();
  COST_CODE_MAX_LENGTH = 128;
  editBomLineForm: FormGroup;
  showSpinner = false;
  isDisabled = true;

  get costCodeControl() {
    return this.editBomLineForm?.get('costCode');
  }

  get quantityControl() {
    return this.editBomLineForm?.get('quantity');
  }

  constructor(
    private formBuilder: FormBuilder,
    private projectsFacade: SxuiProjectsFacade,
    private translocoService: TranslocoService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.createEditBomLineForm();
    this.formValueChanges();
  }

  createEditBomLineForm() {
    this.editBomLineForm = this.formBuilder.group({ costCode: [], quantity: [null] });
  }

  formValueChanges() {
    this.editBomLineForm.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.isDisabled = this.costCodeControl.value || this.quantityControl.value ? false : true;
    });
  }

  onUpdateEvent() {
    var updateBomLineCount = 0;
    var selectedItemCount = 0;
    this.showSpinner = true;

    this.projectsFacade.selectedBomLines$.pipe(take(1)).subscribe((selectedBomLines) => {
      selectedItemCount = selectedBomLines.length;
      selectedBomLines.forEach((selectedBomLine) => {
        const costCodeOp = this.addOperation(this.costCodeControl.value, '/costCode');
        const quantityOp = this.addOperation(this.quantityControl.value, '/requiredQuantity');

        let operations: UpdateBomLineRequest[] = [...costCodeOp, ...quantityOp];

        this.projectsFacade.updateBomLines(selectedBomLine, operations);
      });
    });

    this.projectsFacade.isUpdatedBomLinesSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      updateBomLineCount++;

      if (updateBomLineCount === selectedItemCount) {
        this.showSpinner = false;
        this.closePopUp();
        this.editCompleted.emit();
        this.toastService.success(
          this.translocoService.translate(
            selectedItemCount > 1
              ? 'procurementProjects.updateBomLinesSuccess'
              : 'procurementProjects.updateBomLineSuccess'
          ),
          null,
          1200
        );
      }
    });

    this.projectsFacade.isUpdatedBomLinesFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.showSpinner = false;
      this.toastService.error(
        this.translocoService.translate(
          selectedItemCount > 1
            ? 'procurementProjects.updateBomLinesFailure'
            : 'procurementProjects.updateBomLineFailure'
        ),
        null,
        1200
      );
    });
  }

  addOperation(controlValue: any, path: string): UpdateBomLineRequest[] {
    return controlValue ? [{ op: 'add', path, value: controlValue }] : [];
  }

  closePopUp() {
    this.close.emit();
    this.clearForm();
  }

  clearForm() {
    this.editBomLineForm?.reset();
  }

  decimalValidator(event: any) {
    let value = event.target.value;

    const parts = value.split('.');
    const maxBefore = 6;
    const maxAfter = 2;

    if (parts[0] && parts[0].length > maxBefore) {
      parts[0] = parts[0].substr(0, maxBefore);
    }

    if (parts[1] && parts[1].length > maxAfter) {
      parts[1] = parts[1].substr(0, maxAfter);
    }

    value = parts.join('.');

    if (value === '0') {
      this.quantityControl.setValue(undefined);
    } else {
      this.quantityControl.setValue(value);
    }
  }

  ngOnDestroy() {
    this.close.emit(false);
    this.unsubscribe$.next();
  }
}
