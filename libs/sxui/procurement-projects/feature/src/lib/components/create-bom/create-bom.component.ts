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
  createBomForm: FormGroup;
  mockDropdownList = [
    "test1",
    "test1"
  ]

  private unsubscribe$ = new Subject();

  constructor(private formBuilder: FormBuilder) { }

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



  setupBomForm(){
    this.createBomForm = this.formBuilder.group({
      bomName: null,
      assignToProject: null,
      bomFormat: null,
      costCode: null
    });

    this.createBomForm.valueChanges.pipe(
      filter(() => !this.createBomForm.pristine),
      takeUntil(this.unsubscribe$)
    ).subscribe(() => {
      //to be implemented
    })
  }

}
