import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
})
export class AssemblyDetailsComponent implements OnInit {
  @Output() validateAssembly = new EventEmitter<boolean>();

  constructor() {}

  ngOnInit() {}
  
  onValidateAssembly(e) {
    this.validateAssembly.emit(e);
  }
}
