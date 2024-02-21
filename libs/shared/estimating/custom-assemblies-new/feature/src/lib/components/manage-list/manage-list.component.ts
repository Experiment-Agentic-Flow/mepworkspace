import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';

import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { ListStatusMode } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

import { featureScopeFactory } from '../../transloco.scope';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ContentList } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

@Component({
  selector: 'mep-manage-list',
  templateUrl: './manage-list.component.html',
  styleUrls: ['./manage-list.component.scss'],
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
export class ManageListComponent implements OnInit, OnDestroy, OnChanges {
  private readonly unsubscribe$ = new Subject<void>();

  @Input() isPopUpVisible: boolean;
  @Input() isEditList: boolean;
  @Output() closeManageListPopUp: EventEmitter<boolean> = new EventEmitter();
  @Output() listAdded: EventEmitter<any> = new EventEmitter();
  @Output() listEdited: EventEmitter<any> = new EventEmitter();

  manageListForm: FormGroup;
  isOnSubmit = false;
  parentList: ContentList;
  errorKey: string = null;
  isSpinnerVisible$: Observable<boolean>;
  isDisabledSaveButton = false;

  constructor(private formBuilder: FormBuilder, private assembliesFacade: AssembliesFacade) { }

  ngOnInit(): void {
    this.assembliesFacade.selectedList$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((list) => (this.parentList = list));

    this.manageListForm = this.formBuilder.group({
      listName: ['', [this.whitespaceValidator]],
      addTopLevelList: [''],
    });

    this.assembliesFacade.saveListStatus$.pipe(takeUntil(this.unsubscribe$)).subscribe((status) => {
      if (status == ListStatusMode.Done) {
        this.closePopUp();
      }
    });

    this.assembliesFacade.error$.pipe(takeUntil(this.unsubscribe$)).subscribe((serverError) => {
      if (serverError) {
        // TODO It is not clear when the 'invalidListName' message is shown (if ever), since the new service doesn't have restrictions on the list name
        if (serverError === 'uniqueListNameRequired') {
          // Specific behavior in the effects
          this.errorKey = 'assemblies.manageList.uniqueListNameRequired';
        } else {
          // Generic behavior, handled by the catchError workflow
          this.errorKey = serverError.message ? serverError.message : null;
        }
      }
    });

    this.isSpinnerVisible$ = this.assembliesFacade.isSpinnerVisible$;

    this.listNameValue.valueChanges
      .pipe(takeUntil(this.unsubscribe$), distinctUntilChanged(), debounceTime(500))
      .subscribe((listName: string) => {
        if (this.isEditList) {
          this.isDisabledSaveButton = listName === this.parentList.description;
        }
      });
  }

  ngOnChanges(): void {
    this.isDisabledSaveButton = false;
    if (this.isEditList) {
      this.manageListForm.get('listName').setValue(this.parentList.description);
      this.isDisabledSaveButton = true;
    }
  }

  public get showWarningForInvalidListName() {
    return this.manageListForm.get('listName').invalid && this.isOnSubmit;
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  onSubmit(): void {
    this.isOnSubmit = true;
    if (this.manageListForm.invalid) {
      return;
    }

    if (this.isEditList) {
      this.editList();
    } else {
      this.addNewList();
    }
  }

  addNewList() {
    let newListData = {
      topLevelList: this.manageListForm.get('addTopLevelList').value || !this.parentList,
      listName: this.manageListForm.get('listName').value.trim(),
    };
    this.listAdded.emit(newListData);
  }

  editList() {
    let newlistName = this.manageListForm.get('listName').value.trim();
    this.listEdited.emit(newlistName);
  }

  closePopUp() {
    this.closeManageListPopUp.emit(false);
    this.manageListForm.reset();
    this.isOnSubmit = false;
    this.manageListForm.get('addTopLevelList').setValue(false);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onPopupHiding() {
    this.closePopUp();
    this.assembliesFacade.resetError();
    this.errorKey = null;
  }

  onListNameKeyPress() {
    this.onResetError();
  }

  onResetError() {
    this.assembliesFacade.resetError();
    this.errorKey = null;
  }

  get listNameValue() {
    return this.manageListForm.get('listName');
  }
}
