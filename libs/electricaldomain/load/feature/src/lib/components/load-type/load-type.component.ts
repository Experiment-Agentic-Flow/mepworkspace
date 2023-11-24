import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { LoadEntity, LoadFacade, LoadType, LoadTypeOptions, setLoadTypeId, setLoadTypeIsDomesticLighting } from '@hcworkspace/electricaldomain/load/data-access';
import { Store } from '@ngrx/store';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

@Component({
  selector: 'mep-load-type',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSelectModule,
  ],
  templateUrl: './load-type.component.html',
  styleUrls: ['./load-type.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadTypeComponent implements OnInit {
  loadType: LoadType | undefined;
  loadTypeOptions: LoadTypeOptions | undefined;
  isLengthtoFirstFitting: boolean;

  get lengthtoFirstFitting(): number {
    return this.loadType!.lengthToFirstFitting;
  }
  set lengthtoFirstFitting(value: number) {
    this.loadType!.lengthToFirstFitting = value;
  }

  //
  // Strings
  //
  getStringType(): string {
    // en string
    return "Type"

    // nl string
    //return "Type"
  }

  getStringDomesticLightingCircuit(): string {
    // en string
    return "Domestic Lighting Circuit"

    // nl string
    //return "Domestic Lighting Circuit"
  }

  getStringLengthtoFirstFittingCircuit(): string {
    // en string
    return "Length to First Fitting (m)"

    // nl string
    //return "Domestic Lighting Circuit"
  }

  constructor(private loadFacade: LoadFacade, private readonly store: Store<LoadEntity>) {
    this.isLengthtoFirstFitting = true;
    this.initialize();
  }

  ngOnInit(): void { }

  initialize(): void {
    //console.log('initialize in mep-load-type');
    this.loadFacade.fetchedLoad$.pipe().subscribe((load => {
      //console.log('%cIn fetchedLoad$.pipe() in mep-load-type', 'background: black; color: LightGreen');
      if (load !== null && load !== undefined) {
        this.loadType = load.loadType;
      }
    }));

    this.loadFacade.fetchedLoadTypeOptions$.pipe().subscribe(loadTypeOpts => {
      //console.log('%cIn fetchedLoadTypeOptions$.pipe()', 'background: black; color: LightGreen');
      if (loadTypeOpts !== null && loadTypeOpts !== undefined) {
        this.loadTypeOptions = loadTypeOpts;
        this.isLengthtoFirstFitting = isNumberValid(this.lengthtoFirstFitting, this.loadTypeOptions.lengthToFirstFitting);
      }
    });
  }

  showLoadTypeForm(): boolean {
    return this.loadType !== undefined &&
      this.loadTypeOptions !== undefined && this.loadTypeOptions.id !== undefined && this.loadTypeOptions.id.availableOptions !== undefined;
  }

  showLoadTypeDomesticLighting(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined && this.loadTypeOptions.isDomesticLighting !== undefined && this.loadTypeOptions.isDomesticLighting.available !== undefined && this.loadTypeOptions.isDomesticLighting.available;
  }

  showLoadTypeLengthToFirstFittingForm(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined && this.loadTypeOptions.lengthToFirstFitting !== undefined && this.loadTypeOptions.lengthToFirstFitting.available !== undefined && this.loadTypeOptions.lengthToFirstFitting.available;
  }

  onUpdateLoadTypeId(): void {
    //console.log("Entered the \"onUpdateLoadType\" function");
    //console.log("Called the \"setLoadType\" action");
    this.store.dispatch(setLoadTypeId({ Id: this.loadType!.id }));
  }

  onUpdateLengthtoFirstFitting() {
    this.isLengthtoFirstFitting = isNumberValid(this.loadType!.lengthToFirstFitting, this.loadTypeOptions!.lengthToFirstFitting);
  }

  onUpdateDomesticLighting() {
    //console.log("Called the \"setLoadType\" action" + this.loadType!.isDomesticLighting);
    this.store.dispatch(setLoadTypeIsDomesticLighting({ isDomesticLighting: this.loadType!.isDomesticLighting }));
  }
}