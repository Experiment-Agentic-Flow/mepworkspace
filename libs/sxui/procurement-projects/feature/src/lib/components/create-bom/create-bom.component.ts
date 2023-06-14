import { DialogRef } from '@ngneat/dialog';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {  CreateBomSignalRReceiverService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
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
    public signalRService: CreateBomSignalRReceiverService,
    private projectsFacade: SxuiProjectsFacade
    ) {
   }

  ngOnInit(): void {
    this.setupBomForm();
    this.signalRService.createBomRequest.next('7e8d1ffe-3e72-4ccc-8fd0-11edf6a3d0ee');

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

  submit(){
    
  }


  uploadFile(e): void{
    this.fileName = e.value[0].name
    this.textVisible = false;
  }

  onCancelClick(): void {
    this.dialogRef.close(undefined);
  }

}
