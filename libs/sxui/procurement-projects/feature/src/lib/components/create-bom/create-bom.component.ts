import { DialogRef } from '@ngneat/dialog';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {  CreateBomSignalRReceiverService, SxuiProjectsActions, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ToastService } from '@hcworkspace/ecui/utils-common';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { catchError, map, mapTo, switchMap, take, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, ofType } from '@ngrx/effects';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-app-create-bom',
  templateUrl: './create-bom.component.html',
  styleUrls: ['./create-bom.component.scss']
})
export class CreateBomComponent implements OnInit {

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

  costCodes = [
    'Sort Code 1',
    'Sort Code 2',
    'Sort Code 3',
    'Sort Code 4',
    'Sort Code 5',
    'Sort Code 6',
    'Sort Code 7',
    'Sort Code 8',
    'Sort Code 9',
  ];

  bomFormatList = [
    {displayName: 'Accubid Anywhere', applicationName: 'AccubidAnywhere'},
    {displayName: 'Accubid Classic', applicationName: 'AccubidClassic'},
    {displayName: 'Autobid', applicationName: 'Autobid'},
    {displayName: 'Excel Estimating Download Template', applicationName: 'ExcelEstimatingDownloadTemplate'},
    {displayName: 'Contract Master', applicationName: 'ContractMaster'},
    {displayName: 'Conest', applicationName: 'Conest'},
    {displayName: 'McCormick', applicationName: 'McCormick'},
    {displayName: 'Sysque/Fabrication', applicationName: 'Sysque'},
    {displayName: 'Excel Model Template', applicationName: 'ExcelModelTemplate'},
  ];
  bomDisplayList = [];
  projectList = [];
  projectDisplayList = [];
  costCodeRequired = false;

  constructor(
    private formBuilder: FormBuilder, 
    private dialogRef: DialogRef, 
    public signalRService: CreateBomSignalRReceiverService,
    public projectsFacade: SxuiProjectsFacade,
    private mepAuthFacade: MepAuthenticateFacade
    ) {
   }

  ngOnInit(): void {
    this.setupBomForm();
    this.bomDisplayList = this.bomFormatList.map(x => x.displayName);
    this.projectsFacade.allUserProjects$.pipe(take(1)).subscribe(
      (projects) => {
        this.projectList = projects;
        this.projectDisplayList = projects.map(x => x.name);
      });
      this.createBomForm.get('bomFormat').valueChanges.subscribe(val => {
        console.log(val);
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
    var applicationName = this.bomFormatList.find(x => x.displayName === this.createBomForm.get('bomFormat').value).applicationName;
    var projectId = this.projectList.find(x => x.name === this.createBomForm.get('assignToProject').value).id;
    this.projectsFacade.createBomDefinition({
      applicationName: applicationName,
      projectId: projectId,
      name: this.createBomForm.get('bomName').value,
      createdByName: this.userName,
      sourceId: '',
      description: this.createBomForm.get('bomDescription').value
    }, this.file)
  }


  uploadFile(e): void {
    this.fileName = e.value[0].name;
    this.file = e.value[0];
    this.createBomForm.patchValue({bomFile: this.file});
    console.log(this.file)
    this.textVisible = false;
  }

  onCancelClick(): void {
    this.dialogRef.close(undefined);
  }

}
