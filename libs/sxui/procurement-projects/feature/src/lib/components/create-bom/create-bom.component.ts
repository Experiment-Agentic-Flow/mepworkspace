import { DialogRef } from '@ngneat/dialog';
import { Subject } from 'rxjs';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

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
  mockDropdownList = [
    "test1",
    "test1"
  ]

  private unsubscribe$ = new Subject();

  constructor(private formBuilder: FormBuilder, private dialogRef: DialogRef) {
   }

  ngOnInit(): void {
    this.setupBomForm();
  }

  get bomNameControl(){
    return this.createBomForm?.get('bomName');
  }

  get assignToProjectControl(){
    return this.createBomForm?.get('assignToProject');
  }

  get bomFormatControl(){
    return this.createBomForm?.get('bomFormat');
  }

  get costCodeControl(){
    return this.bomFormatControl?.get('costCode');
  }

  get bomDescriptionControl(){
    return this.bomFormatControl?.get('bomDescription');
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

}
