import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AnySoaRecord } from 'dns';

@Component({
  selector: 'mep-adder-elevation-pane',
  templateUrl: './adder-elevation-pane.component.html',
  styleUrls: ['./adder-elevation-pane.component.scss']
})
export class AdderElevationPaneComponent implements OnInit {

  @Input() paneOpen: boolean;
  @Input() inAdderMode: boolean = true;
  @Input() adderOrElevationValue: number = 0;
  @Output() valueSubmitted = new EventEmitter();

  adderElevationForm!: FormGroup;
  
  constructor() { }

  ngOnInit(): void {
    this.adderElevationForm = new FormGroup({
      adderElevationValue: new FormControl(this.adderOrElevationValue, [
        Validators.required,
        Validators.minLength(1),
        Validators.min(0.01)      
      ])    
    }); 
  }

  onSubmit(){
    // Form value is a string, but we need a number
    const numeric = Number(this.adderElevationForm.get('adderElevationValue').value);
    this.valueSubmitted.emit(numeric);
    
    //To disable the commit button after a value is submitted
    this.adderElevationForm.setErrors({'incorrect': true});
  }
}
