import { DialogRef } from '@ngneat/dialog';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CreateBomSignalRReceiverService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { take, takeUntil } from 'rxjs/operators';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CreateBomConstants } from '../../assets/constants/create-bom-constants';
import { Subject } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';
@Component({
  selector: 'mep-app-create-bom',
  templateUrl: './create-bom.component.html',
  styleUrls: ['./create-bom.component.scss']
})
export class CreateBomComponent implements OnInit, OnDestroy {

  readonly translationBaseSelector = 'procurementProjects';
  private unsubscribe$ = new Subject();

  showSpinner = false;
  textVisible = true;
  isDropZoneActive = true;
  createBomForm: FormGroup;
  fileName: string;
  file: File;
  bomName: string;
  assignToProject: string;
  bomFormat: string;
  costCode: string;
  bomDescription: string;
  userName: string;

  searchModeOption = 'contains'

  costCodes = [];
  bomFormatList = [];
  bomDisplayList = [];
  projectList = [];
  projectDisplayList = [];
  costCodeRequired = false;

  constructor(
    public projectsFacade: SxuiProjectsFacade,
    private mepAuthFacade: MepAuthenticateFacade,
    private formBuilder: FormBuilder,
    private dialogRef: DialogRef,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private router: Router,
    private signalRService: CreateBomSignalRReceiverService,
    ) {
   }

  ngOnInit(): void {
    this.setupBomForm();
    this.bomFormatList = CreateBomConstants.bomFormatList;
    this.costCodes = CreateBomConstants.costCodes;
    this.bomDisplayList = this.bomFormatList.map(x => x.displayName);
    this.projectsFacade.allUserProjects$.pipe(take(1)).subscribe(
      (projects) => {
        this.projectList = projects;
        this.projectDisplayList = projects.map(x => x.name);
      });
      this.createBomForm.get('bomFormat').valueChanges.subscribe(val => {
        this.costCodeRequired = val === 'Accubid Classic';
        if (this.costCodeRequired) {
          this.createBomForm.controls['costCode'].setValidators([Validators.required]);
        } else {
          this.createBomForm.patchValue({costCode: null});
          this.createBomForm.controls['costCode'].clearValidators();
        }
        this.createBomForm.controls['costCode'].updateValueAndValidity();
      });
    this.mepAuthFacade.userName$.pipe(take(1)).subscribe((result) => (this.userName = result));
  }

  setupBomForm(){
    this.createBomForm = this.formBuilder.group({
      bomName: [null, Validators.required],
      assignToProject: [null, Validators.required],
      bomFormat:  [null, Validators.required],
      costCode:  [null],
      bomDescription:  [null, Validators.required],
      bomFile: [null, Validators.required]
    });
  }

  submit(){
  	this.showSpinner = true;
    const format = this.bomFormatList.find(x => x.displayName === this.createBomForm.get('bomFormat').value);
    const projectId = this.projectList.find(x => x.name === this.createBomForm.get('assignToProject').value).id;
    this.projectsFacade.createBomDefinition({
      applicationName: format.applicationName,
      projectId: projectId,
      name: this.createBomForm.get('bomName').value,
      createdByName: this.userName,
      sourceId: '',
      description: this.createBomForm.get('bomDescription').value,
      costCode: this.createBomForm.get('costCode').value,
    }, this.file, format.source)

    this.projectsFacade.isCreatedBomDefinitionSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
      const bomId = result.bomDefinitionId;

      if(bomId) {
        this.signalRService.createBomSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
          this.showSpinner = false;
          this.dialogRef.close();
          this.navigateToBOM(bomId);
        });
      }
    });

    this.projectsFacade.isCreatedBomDefinitionFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.signalRService.createBomFailed$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
        const bomName = this.createBomForm.get('bomName').value;

        this.showSpinner = false;
        this.toastService.error(this.translocoService.translateObject(`${this.translationBaseSelector}.createBomFailure`, { bomName }), null, 4000);
      });
    });
  }

  navigateToBOM(id: string) {
    this.router.navigate([`/bom/${id}`]);
  }

  uploadFile(e): void {
    this.fileName = e.value[0].name;
    this.file = e.value[0];
    this.createBomForm.patchValue({bomFile: this.file});
    this.textVisible = false;
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
