import { DialogRef } from '@ngneat/dialog';
import { Subject } from 'rxjs';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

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

  constructor(private formBuilder: FormBuilder, private dialogRef: DialogRef) {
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
    
  }
}
