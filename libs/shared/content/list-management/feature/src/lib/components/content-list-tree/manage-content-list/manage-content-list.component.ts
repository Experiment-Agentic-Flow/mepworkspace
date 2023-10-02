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
  @Input() isPopupVisible: boolean;
  @Input() parentList: ContentList;
  @Output() closePopup: EventEmitter<boolean> = new EventEmitter();
  @Output() addList: EventEmitter<any> = new EventEmitter();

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

  private checkListExists() {
    const parentId = this.manageListForm.get('addTopLevelList').value ? undefined : this.parentList?.id;

    this.contentListManagementService
      .checkListExists(this.manageListForm.get('listDescription').value, parentId)
      .pipe(take(1))
      .subscribe((exists) => {
        if (exists) {
          this.manageListForm.get('listDescription').setErrors({ listExits: true });
        } else {
          this.addNewList(parentId, this.manageListForm.get('listDescription').value.trim());
        }
      });
  }

  private addNewList(parentId: string, description: string) {
    const newListData = {
      parentId: parentId,
      description: description,
    } as ContentList;

    this.addList.emit(newListData);
    this.closePopUp();
  }

  onSubmit(): void {
    this.isSubmitted = true;
    if (this.manageListForm.valid) {
      this.checkListExists();
    }
  }

  closePopUp() {
    this.isSubmitted = false;
    this.manageListForm.reset();
    this.closePopup.emit();
  }
}
