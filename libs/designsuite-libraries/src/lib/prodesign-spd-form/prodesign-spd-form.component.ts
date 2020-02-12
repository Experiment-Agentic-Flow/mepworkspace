import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'mep-prodesign-spd-form',
  templateUrl: './prodesign-spd-form.component.html',
  styleUrls: ['./prodesign-spd-form.component.scss']
})
export class ProdesignSpdFormComponent implements OnInit {
  profileForm = this.fb.group({
    type: ['Type 1'],
    MaxBackupRating: [0,[Validators.pattern("^[0-9]*$"),Validators.required,Validators.min(1)]],        //MaxBackupRating: ['', Validators.required],
    FaultRating: [0,[Validators.pattern("^[0-9]*$"),Validators.required,Validators.min(0.1)]],
    LenthtoPEConductor: [0],
    BuiltinProtection: [],
    Manufacturer: [''],
    Model: [''],
    Part: ['']
  });
  
  constructor(private fb: FormBuilder) { }

  ngOnInit() {
  }

  onSubmit() {
    console.log(this.profileForm.value);
  }
  onChanges() {
    this.profileForm.get('BuiltinProtection').valueChanges
    .subscribe(BuiltinProtection => {
        if (BuiltinProtection == true) {
            //this.profileForm.get('MaxBackupRating').reset();
            this.profileForm.get('MaxBackupRating').disable();
        }
        else {
            this.profileForm.get('MaxBackupRating').enable();
        }
    });

}
}