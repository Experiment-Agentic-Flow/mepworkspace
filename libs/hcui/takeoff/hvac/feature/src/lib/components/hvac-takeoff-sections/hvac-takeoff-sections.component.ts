import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HvacTakeoffToolbarOptions } from '../../models/HvacTakeoffToolbarOptions';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-hvac-takeoff-sections',
  templateUrl: './hvac-takeoff-sections.component.html',
  styleUrls: ['./hvac-takeoff-sections.component.scss']
})
export class HvacTakeoffSectionsComponent implements OnInit {
  @Input() activeToolbarOption: HvacTakeoffToolbarOptions
  @Input() takeoffForm: FormGroup;


  constructor() { }

  ngOnInit(): void {
  }

  get toolbarOptions() {
    return HvacTakeoffToolbarOptions;
  }

}
