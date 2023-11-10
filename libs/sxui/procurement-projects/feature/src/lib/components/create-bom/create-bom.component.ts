import { DialogRef } from '@ngneat/dialog';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CreateBomSignalRReceiverService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { take, takeUntil } from 'rxjs/operators';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CreateBomConstants } from '../../assets/constants/create-bom-constants';
import { Subject, combineLatest } from 'rxjs';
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

  costCodes = [];
  bomFormatList = [];
  bomDisplayList = [];
  projectList = [];
  projectDisplayList = [];
  costCodeRequired = false;

  DESCRIPTION_MAX_LENGTH = 256;

  get bomNameControl() {
    return this.createBomForm?.get('bomName');
  }

  get assignToProjectControl() {
    return this.createBomForm?.get('assignToProject');
  }

  get bomFormatControl() {
    return this.createBomForm?.get('bomFormat');
  }

  get costCodeControl() {
    return this.createBomForm?.get('costCode');
  }

  get bomDescriptionControl() {
    return this.createBomForm?.get('bomDescription');
  }

  get bomFileControl() {
    return this.createBomForm?.get('bomFile');
  }

  constructor(
    public projectsFacade: SxuiProjectsFacade,
    private mepAuthFacade: MepAuthenticateFacade,
    private formBuilder: FormBuilder,
    private dialogRef: DialogRef,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private router: Router,
    private signalRService: CreateBomSignalRReceiverService
    ) {
   }

  ngOnInit(): void {
    this.setupBomForm();
    this.bomFormatList = CreateBomConstants.bomFormatList;
    this.bomDisplayList = this.bomFormatList.map(x => x.displayName);

    this.projectsFacade.allUserProjects$.pipe(take(1)).subscribe(
      (projects) => {
        this.projectList = projects;
        this.projectDisplayList = projects.map(x => x.name);
      });

      this.createBomForm.get('bomFormat').valueChanges.subscribe(val => {
        this.costCodeRequired = val === 'Accubid Classic';
        if (this.costCodeRequired) {
          this.costCodes = CreateBomConstants.costCodes;
          this.createBomForm.controls['costCode'].enable();
        } else {
          this.costCodes = [];
          this.createBomForm.controls['costCode'].setValue(null);
          this.createBomForm.controls['costCode'].disable();
        }
      });

    this.mepAuthFacade.userName$.pipe(take(1)).subscribe((result) => (this.userName = result));

    this.projectsFacade.selectedProject$.subscribe((project) =>
      this.assignToProjectControl.setValue(project.name)
    );

    this.handleCreateBomSignalREvents();
  }

  setupBomForm(){
    this.createBomForm = this.formBuilder.group({
      bomName: [null, Validators.required],
      assignToProject: [null, Validators.required],
      bomFormat:  [null, Validators.required],
      costCode:  [{ value: null, disabled: !(this.costCodeRequired) },Validators.required],
      bomDescription:  [null],
      bomFile: [null, Validators.required]
    });
  }

  submit(){
  	this.showSpinner = true;
    const format = this.bomFormatList.find(x => x.displayName === this.bomFormatControl.value);
    const projectId = this.projectList.find(x => x.name === this.assignToProjectControl.value).id;

    this.projectsFacade.createBomDefinition({
      applicationName: format.applicationName,
      projectId: projectId,
      name: this.bomNameControl.value,
      createdByName: this.userName,
      sourceId: '',
      description: this.bomDescriptionControl.value,
      costCode: this.costCodeControl.value,
    }, this.file, format.source)

    let previousRoute = { route: this.router.url };
    sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));

    this.projectsFacade.isCreatedBomDefinitionFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      const bomName = this.bomNameControl.value;

      this.showSpinner = false;
      this.toastService.error(this.translocoService.translateObject(`${this.translationBaseSelector}.createBomFailure`, { bomName }), null, 4000);
    });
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

  private handleCreateBomSignalREvents(): void {
    combineLatest([this.signalRService.createBomSuccess$, this.signalRService.bomResultReceived$])
     .pipe(takeUntil(this.unsubscribe$)).subscribe(([bomId, bomResultReceived]) => {
      if (bomId && bomResultReceived === true) {
        this.signalRService.createBomRequest.next(undefined);
        this.showSpinner = false;

        this.closeDialog();
        this.toastService.success(
          `${this.translocoService.translate('procurementProjects.createBomDialog.uploadComplete')}`
        );
        this.navigateToBOM(bomId);
      }
    });

    combineLatest([this.signalRService.createBomFailed$, this.signalRService.bomResultReceived$])
      .pipe(takeUntil(this.unsubscribe$)).subscribe(([reason, bomResultReceived]) => {
       if (reason && bomResultReceived === true) {
        this.signalRService.createBomRequest.next(undefined);
        this.showSpinner = false;

          this.toastService.error(
            `${this.translocoService.translate('procurementProjects.createBomDialog.processError')}`
          );
        }
    });
  }

  private closeDialog() {
    this.dialogRef?.close();
  }

  private navigateToBOM(id: string) {
    this.router.navigate([`/bom/${id}`]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
