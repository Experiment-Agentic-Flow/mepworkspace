import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssemblyDetailsGridComponent } from '../assembly-details-grid/assembly-details-grid.component';
import { AssemblyDetailsGridNewComponent } from '../assembly-details-grid/assembly-details-grid-new/assembly-details-grid-new.component';
import { AssemblyPriceLaborComponent } from '../assembly-price-labor/assembly-price-labor.component';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { take } from 'rxjs';
import { CommonModule } from '@angular/common';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies-new/api';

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
    AssemblyDetailsGridNewComponent,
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
  @ViewChild(AssemblyDetailsGridComponent, { static: false }) public assemblyDetailsGrid: AssemblyDetailsGridComponent; 
  @ViewChild(AssemblyDetailsGridNewComponent, { static: false }) public assemblyDetailsGridNew: AssemblyDetailsGridNewComponent; 
  assemblyNameForm: FormGroup;
  maxDescriptionLenght: number = 256;
  assemblyItemsEnhancements: boolean = false;

  constructor(private formBuilder: FormBuilder,
    private customAssembliesService: CustomAssembliesApi
  ) { 
    this.customAssembliesService.assemblyItemsEnhancements$
    .pipe(take(1))
    .subscribe((assemblyItemsEnhancements) => {
      this.assemblyItemsEnhancements = assemblyItemsEnhancements;
    });
  }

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
