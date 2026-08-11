import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, Validators } from '@angular/forms';
import { ContentListFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList, listAddedEvent, listEditedEvent } from '@hcworkspace/shared/content/list-management/model';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-manage-content-list',
  templateUrl: './manage-content-list.component.html',
  styleUrls: ['./manage-content-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManageContentListComponent implements OnInit {
  @Input() isEditModeEnabled: boolean;
  @Input() selectedList: ContentList;
  @Output() closePopup: EventEmitter<boolean> = new EventEmitter();
  @Output() listAdded: EventEmitter<listAddedEvent> = new EventEmitter();
  @Output() listEdited: EventEmitter<listEditedEvent> = new EventEmitter();
  @ViewChild('listDescription') listDescriptionInput: ElementRef;

  manageListForm = this.formBuilder.group({
    listDescription: ['', { validators: [Validators.required, this.emptyNameValidator] }],
    addTopLevelList: [false],
  });
  isSubmitted = false;
  isSubmitting = false;
  selectedListName = '';
  constructor(
    private formBuilder: FormBuilder,
    private contentListFacade: ContentListFacade,
    private translocoService: TranslocoService
  ) {
    this.contentListFacade.isListNotUnique$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.manageListForm.controls.listDescription.setErrors({ listExists: true });
      this.isSubmitting = false;
    });
  }

  ngOnInit(): void {
    const description = this.isEditModeEnabled ? this.selectedList.description : '';
    this.manageListForm.controls.listDescription.setValue(description);
    this.setAddTopLevelListValue();
    this.selectedListName = this.selectedList?.description;
  }

  onShown() {
    this.listDescriptionInput.nativeElement.focus();
  }

  onSubmit(): void {
    if (this.isSubmitting) {
      return;
    }

    this.isSubmitted = true;

    if (this.manageListForm.invalid) {
      return;
    }

    this.isSubmitting = true;

    if (this.isEditModeEnabled) {
      this.editSelectedList();
    } else {
      this.addNewList();
    }
  }

  onAddTopLevelListChange(): void {
    this.clearListDescriptionError();
  }

  onAddTopLevelListLabelClicked() {
    this.manageListForm.controls.addTopLevelList.setValue(!this.manageListForm.controls.addTopLevelList.value);
    this.clearListDescriptionError();
  }

  onClosedPopup() {
    this.isSubmitted = false;
    this.isSubmitting = false;
    this.manageListForm.reset();
    this.closePopup.emit();
  }

  private clearListDescriptionError() {
    this.manageListForm.controls.listDescription.setErrors(null);
  }

  private emptyNameValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');

    if (isEmpty) {
      return { isEmpty: true };
    }
    return null;
  }

  private addNewList() {
    const newListData = {
      isRootList: this.manageListForm.controls.addTopLevelList.value,
      description: this.manageListForm.controls.listDescription.value.trim(),
    } as listAddedEvent;

    this.listAdded.emit(newListData);
  }

  private editSelectedList() {
    const editListData = {
      description: this.manageListForm.controls.listDescription.value.trim(),
    } as listEditedEvent;

    this.listEdited.emit(editListData);
  }

  private setAddTopLevelListValue() {
    if (this.selectedList?.isSeeded) {
      this.manageListForm.controls.addTopLevelList.setValue(true);
      this.manageListForm.controls.addTopLevelList.disable();
    }
  }

  getListLocation(): string {
    const isTopLevel = !this.selectedListName || this.manageListForm.controls.addTopLevelList.value;

    if (isTopLevel) {
      return this.translocoService.translate('listManagement.contentListManagement.topLevel');
    }
    if (this.selectedListName && this.selectedList?.parentId === null) {
      return `${this.selectedListName}/`;
    }

    return `../${this.selectedListName}/`;
  }
}
