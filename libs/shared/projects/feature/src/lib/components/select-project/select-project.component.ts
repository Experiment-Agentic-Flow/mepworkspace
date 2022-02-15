import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';

@Component({
  selector: 'mep-select-project',
  templateUrl: './select-project.component.html',
  styleUrls: ['./select-project.component.scss'],
})
export class SelectProjectComponent implements OnInit {
  private unsubscribe$ = new Subject();
  selectProjectForm: FormGroup;
  activeAccountOptions: { key: string; value: any }[];
  currentActiveAccountOption: string;
  showBusy = false;

  // public get selectProjectControl() {
  //   return this.selectProjectForm?.get('selectProjectInput');
  // }

  constructor(private formBuilder: FormBuilder, private dialogRef: DialogRef) {}

  ngOnInit() {
    this.setupSelectProjectForm();
  }

  setupSelectProjectForm() {
    this.selectProjectForm = this.formBuilder.group({
      selectProjectInput: '',
    });
  }

  onSubmitForm() {}

  onCancelForm() {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
