import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-adder-elevation-pane',
  templateUrl: './adder-elevation-pane.component.html',
  styleUrls: ['./adder-elevation-pane.component.scss']
})
export class AdderElevationPaneComponent implements OnInit, OnChanges {

  @Input() paneOpen: boolean;
  @Input() inAdderMode: boolean = true;
  @Input() adderOrElevationValue: number = 0;
  @Output() valueSubmitted = new EventEmitter();

  adderElevationForm!: FormGroup;
  
  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes.adderOrElevationValue?.currentValue) {
      this.adderElevationForm?.patchValue({adderElevationValue: changes.adderOrElevationValue.currentValue});
      this.disableCommitButton();
    }
  } 

  ngOnInit(): void {
   this.createAdderElevationForm();
  }

  createAdderElevationForm(): void {
    this.adderElevationForm = new FormGroup({
      adderElevationValue: new FormControl(this.adderOrElevationValue, [
        Validators.required,
        Validators.minLength(1),
        Validators.min(0.01)      
      ])    
    });
    // On Load disable the commit button with default value. Once the formcontrol is changed then the form will be valid
    setTimeout(() => {
      this.disableCommitButton();
    }, 10);
  }

  onSubmit(){
    // Form value is a string, but we need a number
    const numeric = Number(this.adderElevationForm.get('adderElevationValue').value);
    this.valueSubmitted.emit(numeric);
  }

  disableCommitButton(): void { 
    //To disable the commit button after a value is submitted
    this.adderElevationForm?.setErrors({'incorrect': true});
  }
}
