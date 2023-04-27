import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AssemblyDetailsGridComponent } from '../assembly-details-grid/assembly-details-grid.component';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
})
export class AssemblyDetailsComponent implements OnInit {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @Output() changeAssemblyName = new EventEmitter<string>();
  @Input() assemblyName: string;
  @ViewChild('assemblyGrid') assemblyDetailsGrid: AssemblyDetailsGridComponent;

  assemblyNameForm: FormGroup;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.assemblyNameForm = this.formBuilder.group({
      assemblyName: this.assemblyName,
    });
  }

  onValidateAssembly(e) {
    this.validateAssembly.emit(e);
  }

  onChangeAssemblyName(assemblyName: string) {
    this.changeAssemblyName.emit(assemblyName);
  }
}
