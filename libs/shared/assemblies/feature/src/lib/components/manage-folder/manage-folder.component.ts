import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';

@Component({
  selector: 'mep-manage-folder',
  templateUrl: './manage-folder.component.html',
  styleUrls: ['./manage-folder.component.scss'],
})
export class ManageFolderComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Input() parentFolder: AssemblyFolder;
  @Output() closeManageFolderPopUp: EventEmitter<boolean> = new EventEmitter();
  @Output() folderAdded: EventEmitter<any> = new EventEmitter();

  manageFolderForm: FormGroup;
  isOnSubmit = false;
  isAddTopLevelFolderChecked = false;

  constructor(
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    this.manageFolderForm = this.formBuilder.group({
      folderName: ['', [this.whitespaceValidator]],
      addTopLevelFolder: [''],
    });
  }
  public get showWarningForInvalidFolderName() {
    return this.manageFolderForm.get('folderName').invalid && this.isOnSubmit;
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  onSubmit(): void {
    this.isOnSubmit = true;
    if (this.manageFolderForm.invalid) {
      return;
    }
    this.addNewFolder();
    this.closePopUp();
  }

  addNewFolder() {
    let newFolderData = {
      topLevelFolder: this.manageFolderForm.get('addTopLevelFolder').value || !this.parentFolder,
      folderName: this.manageFolderForm.get('folderName').value,
    }
    this.folderAdded.emit(newFolderData);
  }

  closePopUp() {
    this.closeManageFolderPopUp.emit(false);
    this.manageFolderForm.reset();
    this.isOnSubmit = false;
    this.manageFolderForm.get('addTopLevelFolder').setValue(false);
  }
}
