import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-views-panel',
  templateUrl: './views-panel.component.html',
  styleUrls: ['./views-panel.component.scss'],
})
export class ViewsPanelComponent implements OnInit {

  saveViewForm: FormGroup;

  constructor(private _fb: FormBuilder) {}

  viewsList = [
    {
      "id": "1",
      "ViewPort": "",
      "estimateJobId": "",
      "comapnyId": "",
      "creationDate": "",
      "drawingId": "",
      "name": "name1",
      "userId": "",
      "userName": "",
      "linkedViewId": "",
      "annotationGroupId": ""
    },
    {
      "id": "1",
      "ViewPort": "",
      "estimateJobId": "",
      "comapnyId": "",
      "creationDate": "",
      "drawingId": "",
      "name": "name2",
      "userId": "",
      "userName": "",
      "linkedViewId": "",
      "annotationGroupId": ""
    },
    {
      "id": "1",
      "ViewPort": "",
      "estimateJobId": "",
      "comapnyId": "",
      "creationDate": "",
      "drawingId": "",
      "name": "NAME3",
      "userId": "",
      "userName": "",
      "linkedViewId": "",
      "annotationGroupId": ""
    }
  ];

  ngOnInit(): void {
    this.saveViewForm = this._fb.group({
      saveViewInput: ['']
    });
  }

  onSubmit(control: FormControl) {
    /* if(this.isViewNameUnique(control)) {
      console.log('save views');
    } */
    this.isViewNameUnique(control);
  }

  isViewNameUnique(control: FormControl) {
    if (this.viewsList.some(viewName => viewName.name === control.value)) {
      control.setErrors({duplicate: true});
      return false;
    }
    
    control.setErrors(null);
    return true;
  }

}
