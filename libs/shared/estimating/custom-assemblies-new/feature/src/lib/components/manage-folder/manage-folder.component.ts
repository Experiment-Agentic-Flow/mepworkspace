import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';

import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { AssemblyFolder, FolderStatusMode } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

import { featureScopeFactory } from '../../transloco.scope';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

@Component({
  selector: 'mep-manage-folder',
  templateUrl: './manage-folder.component.html',
  styleUrls: ['./manage-folder.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    DxPopupModule,
    TranslocoDirective,
    DxTooltipModule,
    FormsModule,
    ReactiveFormsModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedEstimatingUserInterfaceIndustryToolbarModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class ManageFolderComponent implements OnInit, OnDestroy, OnChanges {
  private readonly unsubscribe$ = new Subject<void>();

  @Input() isPopUpVisible: boolean;
  @Input() isEditFolder: boolean;
  @Output() closeManageFolderPopUp: EventEmitter<boolean> = new EventEmitter();
  @Output() folderAdded: EventEmitter<any> = new EventEmitter();
  @Output() folderEdited: EventEmitter<any> = new EventEmitter();

  manageFolderForm: FormGroup;
  isOnSubmit = false;
  parentFolder: AssemblyFolder;
  errorKey: string = null;
  isSpinnerVisible$: Observable<boolean>;
  isDisabledSaveButton = false;

  constructor(private formBuilder: FormBuilder, private assembliesFacade: AssembliesFacade) { }

  ngOnInit(): void {
    this.assembliesFacade.selectedFolder$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((folder) => (this.parentFolder = folder));

    this.manageFolderForm = this.formBuilder.group({
      folderName: ['', [this.whitespaceValidator]],
      addTopLevelFolder: [''],
    });

    this.assembliesFacade.saveFolderStatus$.pipe(takeUntil(this.unsubscribe$)).subscribe((status) => {
      if (status == FolderStatusMode.Done) {
        this.closePopUp();
      }
    });

    this.assembliesFacade.error$.pipe(takeUntil(this.unsubscribe$)).subscribe((serverError) => {
      if (serverError) {
        const folderNameError = serverError.error?.errors?.FolderName;
        this.errorKey = folderNameError?.length ? `assemblies.manageFolder.${folderNameError[0]}` : null;
      }
    });

    this.isSpinnerVisible$ = this.assembliesFacade.isSpinnerVisible$;

    this.folderNameValue.valueChanges
      .pipe(takeUntil(this.unsubscribe$), distinctUntilChanged(), debounceTime(500))
      .subscribe((folderName: string) => {
        if (this.isEditFolder) {
          this.isDisabledSaveButton = folderName === this.parentFolder.folderName;
        }
      });
  }

  ngOnChanges(): void {
    this.isDisabledSaveButton = false;
    if (this.isEditFolder) {
      this.manageFolderForm.get('folderName').setValue(this.parentFolder.folderName);
      this.isDisabledSaveButton = true;
    }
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

    if (this.isEditFolder) {
      this.editFolder();
    } else {
      this.addNewFolder();
    }
  }

  addNewFolder() {
    let newFolderData = {
      topLevelFolder: this.manageFolderForm.get('addTopLevelFolder').value || !this.parentFolder,
      folderName: this.manageFolderForm.get('folderName').value.trim(),
    };
    this.folderAdded.emit(newFolderData);
  }

  editFolder() {
    let newfolderName = this.manageFolderForm.get('folderName').value.trim();
    this.folderEdited.emit(newfolderName);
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

  onPopupHiding() {
    this.closePopUp();
    this.assembliesFacade.resetError();
    this.errorKey = null;
  }

  onFolderNameKeyPress() {
    this.onResetError();
  }

  onResetError() {
    this.assembliesFacade.resetError();
    this.errorKey = null;
  }

  get folderNameValue() {
    return this.manageFolderForm.get('folderName');
  }
}
