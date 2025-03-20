import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssemblyDetailsGridComponent } from '../assembly-details-grid/assembly-details-grid.component';
import { AssemblyPriceLaborComponent } from '../assembly-price-labor/assembly-price-labor.component';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
  standalone: true,
  imports: [
    TranslocoDirective,
    FormsModule,
    CommonModule,
    ReactiveFormsModule,
    SharedLegacyUiModule,
    AssemblyDetailsGridComponent,
    AssemblyPriceLaborComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class AssemblyDetailsComponent implements OnInit {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @Output() changeAssemblyName = new EventEmitter<string>();
  @Input() assemblyName: string;
  @Input() assemblyCategory: string;
  @ViewChild(AssemblyDetailsGridComponent, { static: false }) public assemblyDetailsGrid: AssemblyDetailsGridComponent;
  assemblyNameForm: FormGroup;
  maxDescriptionLenght: number = 256;

  constructor(private formBuilder: FormBuilder) { }

  ngOnInit() {
    this.assemblyNameForm = this.formBuilder.group({
      assemblyName: this.assemblyName,
    });

    this.assemblyNameForm.valueChanges.subscribe(control => {
      this.changeAssemblyName.emit(control.assemblyName);
    });

  }

  onValidateAssembly(e) {
    this.validateAssembly.emit(e);
  }

  onChangeAssemblyName(assemblyName: string) {
    this.changeAssemblyName.emit(assemblyName);
  }
}
