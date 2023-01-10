import { DialogRef } from '@ngneat/dialog';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-app-create-bom',
  templateUrl: './create-bom.component.html',
  styleUrls: ['./create-bom.component.scss']
})
export class CreateBomComponent implements OnInit {

  textVisible = true;
  isDropZoneActive = false;
  createBomForm: FormGroup;
  fileName: string;
  mockDropdownList = [
    "test1",
    "test1"
  ]

  private unsubscribe$ = new Subject();

  constructor(private formBuilder: FormBuilder, private dialogRef: DialogRef) {

    this.uploadFile = this.uploadFile.bind(this);
    this.onDropZoneEnter = this.onDropZoneEnter.bind(this);
    this.onDropZoneLeave = this.onDropZoneLeave.bind(this);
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
      bomName: null,
      assignToProject: null,
      bomFormat: null,
      costCode: null,
      bomDescription: null
    });

    this.createBomForm.valueChanges.pipe(
      filter(() => !this.createBomForm.pristine),
      takeUntil(this.unsubscribe$)
    ).subscribe(() => {
      //to be implemented
    })
  }

  uploadFile(e): void{
    this.fileName = e.value[0].name
    this.textVisible = false;
  }

  onDropZoneEnter(e): void{
    if (e.dropZoneElement.id === 'dropzone')
    { this.isDropZoneActive = true; }
  }

  onDropZoneLeave(e): void{
    if (e.dropZoneElement.id === 'dropzone')
    { this.isDropZoneActive = false; }
  }

  onCancelClick(): void {
    this.dialogRef.close(undefined);
  }

}
