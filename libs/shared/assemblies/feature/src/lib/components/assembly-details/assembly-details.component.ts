import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AssembliesGridComponent } from '../assemblies/assemblies-grid.component';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
})
export class AssemblyDetailsComponent implements OnInit {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @Output() addAssemblyName = new EventEmitter<string>();
  @Output() rowInserted = new EventEmitter<boolean>();
  @Input() assemblyName: string;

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

  onClearButtonClicked() {
    this.validateAssembly.emit(false);
  }

  onAddAssemblyName(assemblyName: string) {
    this.addAssemblyName.emit(assemblyName);
    if (assemblyName.length === 0) {
      this.validateAssembly.emit(false);
    }
  }
}
