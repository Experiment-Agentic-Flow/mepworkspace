import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssemblyDetailsGridComponent } from '../assembly-details-grid/assembly-details-grid.component';
import { AssemblyPriceLaborComponent } from '../assembly-price-labor/assembly-price-labor.component';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
  standalone: true,
  imports: [
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    AssemblyDetailsGridComponent,
    AssemblyPriceLaborComponent
  ]
})
export class AssemblyDetailsComponent implements OnInit {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @Output() changeAssemblyName = new EventEmitter<string>();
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

  onChangeAssemblyName(assemblyName: string) {
    this.changeAssemblyName.emit(assemblyName);
  }
}
