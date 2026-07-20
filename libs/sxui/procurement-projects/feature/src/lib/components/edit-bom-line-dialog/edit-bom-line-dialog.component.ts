import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { UpdateBomLineRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-edit-bom-line-dialog',
  templateUrl: './edit-bom-line-dialog.component.html',
  styleUrls: ['./edit-bom-line-dialog.component.scss'],
  standalone: false,
})
export class EditBomLineDialogComponent implements OnInit, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Input() selectedItems: number;
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @Output() editCompleted: EventEmitter<boolean> = new EventEmitter();

  private unsubscribe$ = new Subject<void>();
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
    private toastService: MepToastService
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
    let updateBomLineCount = 0;
    let selectedItemCount = 0;
    this.showSpinner = true;

    this.projectsFacade.selectedBomLines$.pipe(take(1)).subscribe((selectedBomLines) => {
      selectedItemCount = selectedBomLines.length;
      selectedBomLines.forEach((selectedBomLine) => {
        const costCodeOp = this.addOperation(this.costCodeControl.value, '/costCode');
        const quantityOp = this.addOperation(this.quantityControl.value, '/requiredQuantity');

        let operations: UpdateBomLineRequest[] = [...costCodeOp, ...quantityOp];

        this.projectsFacade.updateBomLine(selectedBomLine.id, operations);
      });
    });

    this.projectsFacade.isUpdatedBomLineSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      updateBomLineCount++;

      if (updateBomLineCount === selectedItemCount) {
        this.showSpinner = false;
        this.closePopUp();
        this.editCompleted.emit();
        this.toastService.success(
          this.translocoService.translateObject(
            selectedItemCount > 1
              ? 'procurementProjects.updateBomLinesSuccess'
              : 'procurementProjects.updateBomLineSuccess'
          ),
          null,
          1200
        );
      }
    });

    this.projectsFacade.isUpdatedBomLineFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.showSpinner = false;
      this.toastService.error(
        this.translocoService.translateObject(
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
    this.projectsFacade.selectedBomLines([]);
  }

  clearForm() {
    this.editBomLineForm?.reset();
  }

  decimalValidator(event: any) {
    let [integerPart, decimalPart] = event.target.value.split('.');

    integerPart = integerPart?.substr(0, 6);
    decimalPart = decimalPart?.substr(0, 2);

    const value = decimalPart ? `${integerPart}.${decimalPart}` : integerPart;

    this.quantityControl.setValue(value === '0' ? undefined : value);
  }

  ngOnDestroy() {
    this.close.emit(false);
    this.unsubscribe$.next();
  }
}
