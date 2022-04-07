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

  collection = ['name1', 'name2', 'NAME 3'];

  ngOnInit(): void {
    this.saveViewForm = this._fb.group({
      saveViewInput: ['']
    });
  }

  onSubmit(control: FormControl) {
    if(this.checkIsNameUnique(control)) {
      console.log('save views');
    }
  }


  private checkIsNameUnique(control: FormControl) {

    if (this.collection.some(viewName => viewName === control.value)) {
      control.setErrors({duplicate: true});
      return false;
    }
    
    control.setErrors(null);
    return true;
  }

}
