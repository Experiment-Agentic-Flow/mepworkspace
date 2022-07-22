import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { AssembliesFacade } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-manage-folder',
  templateUrl: './manage-folder.component.html',
  styleUrls: ['./manage-folder.component.scss'],
})
export class ManageFolderComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  @Input() isPopUpVisible: boolean;
  @Output() closeManageFolderPopUp: EventEmitter<boolean> = new EventEmitter();
  @Output() folderAdded: EventEmitter<any> = new EventEmitter();

  manageFolderForm: FormGroup;
  isOnSubmit = false;
  parentFolder: AssemblyFolder;

  constructor(
    private formBuilder: FormBuilder,
    private assembliesFacade: AssembliesFacade
  ) { }

  ngOnInit(): void {
    this.assembliesFacade.selectedFolder$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(folder => this.parentFolder = folder);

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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
