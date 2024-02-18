import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-manage-content-list',
  templateUrl: './manage-content-list.component.html',
  styleUrls: ['./manage-content-list.component.scss'],
})
export class ManageContentListComponent implements OnInit {
  @Input() isEditModeEnabled: boolean;
  @Input() isPopupVisible: boolean;
  @Input() selectedList: ContentList;
  @Input() categories: string[]; // will be removed once HON-24982 (Update Manage List Forms Component) is completed
  @Output() closePopup: EventEmitter<boolean> = new EventEmitter();
  @Output() addList: EventEmitter<any> = new EventEmitter();
  @Output() editList: EventEmitter<any> = new EventEmitter();

  manageListForm: FormGroup;
  isSubmitted = false;

  constructor(private formBuilder: FormBuilder, private contentListManagementService: ContentListManagementService) {}

  ngOnInit(): void {
    this.manageListForm = this.formBuilder.group({
      listDescription: ['', { validators: [Validators.required, this.emptyNameValidator] }],
      addTopLevelList: [''],
    });
  }

  private emptyNameValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');

    if (isEmpty) {
      return { isEmpty: true };
    }
    return null;
  }

  private getEditModeSelectedListParentId(): string | undefined {
    return this.selectedList?.parentId;
  }

  private getAddModeSelectedListId(): string | undefined {
    return this.manageListForm.get('addTopLevelList').value ? undefined : this.selectedList?.id;
  }

  private checkListExists() {
    const listId = this.isEditModeEnabled ? this.getEditModeSelectedListParentId() : this.getAddModeSelectedListId();
    const listDescriptionValue = this.manageListForm.get('listDescription').value;
    
    this.contentListManagementService
      .checkListExists(listDescriptionValue, this.categories, listId)
      .pipe(take(1))
      .subscribe((exists) => {
        const listDescriptionControl = this.manageListForm.get('listDescription');

        exists ? listDescriptionControl.setErrors({ listExits: true }) : this.submitRequest();
      });
  }

  private addNewList() {
    const newListData = {
      parentId: this.manageListForm.get('addTopLevelList').value ? null : this.selectedList?.id,
      description: this.manageListForm.get('listDescription').value.trim(),
    } as ContentList;

    this.addList.emit(newListData);
    this.onClosedPopup();
  }

  private editSelectedList() {
    const editListData = {
      id: this.selectedList.id,
      description: this.manageListForm.get('listDescription').value.trim(),
    } as ContentList;

    this.editList.emit(editListData);
    this.onClosedPopup();
  }

  onSubmit(): void {
    this.isSubmitted = true;
    if (this.manageListForm.valid) {
      this.checkListExists();
    }
  }

  private submitRequest() {
    this.isEditModeEnabled ? this.editSelectedList() : this.addNewList();
  }

  onClosedPopup() {
    this.isSubmitted = false;
    this.manageListForm.reset();
    this.closePopup.emit();
  }

  onPopupShown() {
    if (this.isEditModeEnabled) {
      this.manageListForm.get('listDescription').setValue(this.selectedList?.description);
    }
  }
}
