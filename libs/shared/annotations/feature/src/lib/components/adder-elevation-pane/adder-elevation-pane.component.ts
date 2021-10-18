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
  @Input() defaultValue: number = 0;
  @Output() valueSubmitted = new EventEmitter();

  adderElevationForm!: FormGroup;
  adderElevationValue: number;
  //numberRegEx = /\-?\d*\.?\d{1,2}/;
  
  constructor() { }

  ngOnInit(): void {
    this.adderElevationForm = new FormGroup({
      adderElevationValue: new FormControl(this.defaultValue, [
        Validators.required,
        Validators.minLength(1),
        //Validators.pattern(this.numberRegEx)
      ])    
    }); 
  }

  onSubmit(){
    this.paneOpen = false;
    this.valueSubmitted.emit(this.adderElevationForm.get('adderElevationValue'));
  }

}
