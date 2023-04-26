import { DialogRef } from '@ngneat/dialog';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SignalRService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ToastService } from '@hcworkspace/ecui/utils-common';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { take, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-app-create-bom',
  templateUrl: './create-bom.component.html',
  styleUrls: ['./create-bom.component.scss']
})
export class CreateBomComponent implements OnInit {

  private readonly unsubscribe$ = new Subject<void>();

  textVisible = true;
  isDropZoneActive = true;
  createBomForm: FormGroup;
  fileName: string;
  bomName: string;
  assignToProject: string;
  bomFormat: string;
  costCode: string;
  bomDescription: string;

  searchModeOption = 'contains'

  //TODO: delete this when the dropdowns are populated with real data
  mockDropdownList = [
    "test1",
    "test2"
  ]

  constructor(
    private formBuilder: FormBuilder, 
    private dialogRef: DialogRef, 
    private projectFacade: SxuiProjectsFacade, 
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private signalRService: SignalRService
    ) {
   }

  ngOnInit(): void {
    this.setupBomForm();
  }

  setupBomForm(){
    this.createBomForm = this.formBuilder.group({
      bomName: [null, Validators.required],
      assignToProject: [null, Validators.required],
      bomFormat:  [null, Validators.required],
      costCode:  [null, Validators.required],
      bomDescription:  [null, Validators.required]
    });
  }

  uploadFile(e): void{
    this.fileName = e.value[0].name
    this.textVisible = false;
  }

  onCancelClick(): void {
    this.dialogRef.close(undefined);
  }

  submit(){
    
    this.projectFacade.createBom(
      {
        applicationName: '', 
        sourceId: '', 
        costCode: this.createBomForm.get('costCode').value, 
        createdByName: '', 
        description: this.createBomForm.get('bomDescription').value,
        projectId: '',
        name: this.createBomForm.get('bomName').value
      }
    );

    this.projectFacade.isCreateBomSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.signalRService.submitBomFileToSignalR('');
    });

    this.projectFacade.isCreateBomFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastService
        .error(this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.createNewBom.createNewBomFailure'));
    });

    this.projectFacade.isSubmitFileSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastService
        .error(this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.createNewBom.createNewBomSuccess'));
    });

    this.projectFacade.isSubmitFileFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastService
        .error(this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.createNewBom.submitToSignalRSuccess'));
    });
  }
}
