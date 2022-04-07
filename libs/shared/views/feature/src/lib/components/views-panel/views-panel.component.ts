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

  viewsList = ['name1', 'name2', 'NAME3'];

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
    if (this.viewsList.some(viewName => viewName === control.value)) {
      control.setErrors({duplicate: true});
      return false;
    }
    
    control.setErrors(null);
    return true;
  }

}
