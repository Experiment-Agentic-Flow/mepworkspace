import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';
import { TranslocoDirective } from '@ngneat/transloco';

import {
  LoadEntity, LoadFacade, LoadType, LoadTypeOptions,
  setLoadTypeId,
  setLoadTypeInstalledInLocationWhichRequiresAfdd,
  setLoadTypeIsDomesticLighting,
  setLoadTypeSocketIsForSpecificEquipment,
  setLoadTypeSocketNotInDwelling,
  setLoadTypeSocketUsedByInstructedOrSkilledPerson, setLoadTypeSocketUsedUnderSupervision
} from '@hcworkspace/electricaldomain/load/data-access';

import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { MAX_DECIMAL_PLACES_FOR_DISPLAY, Regulation } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-load-type',
  standalone: true,
  templateUrl: './load-type.component.html',
  styleUrls: ['./load-type.component.scss', '../../../../../../common/styles/common.styles.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    CommonModule,
    FormsModule,
    MatSelectModule,
    TranslocoDirective
  ],
})
export class LoadTypeComponent implements OnInit {
  static validationGroup = 'Type';

  readonly lengthToFirstFittingInputName: string = 'lengthToFirstFitting';

  loadType: LoadType | undefined;
  loadTypeOptions: LoadTypeOptions | undefined;
  regulation: Regulation | undefined;
  is30mARcdRequired: boolean | null | undefined;
  isAfddRequired: boolean | null | undefined;
  isValidLengthToFirstFitting: boolean;

  maxDecimalPlaces: number = MAX_DECIMAL_PLACES_FOR_DISPLAY;
  REGULATION = Regulation;

  constructor(
    public loadFacade: LoadFacade, private readonly store: Store<LoadEntity>) {

    this.isValidLengthToFirstFitting = true;
    this.initialize();
  }

  ngOnInit(): void { }

  initialize(): void {
    //console.log('initialize in mep-load-type');
    this.loadFacade.fetchedLoad$.subscribe((load => {
      //console.log('%cIn fetchedLoad$ in mep-load-type', 'background: black; color: LightGreen');
      if (load) {
        this.loadType = load.loadType;
      }
    }));

    this.loadFacade.fetchedLoadTypeOptions$.subscribe(loadTypeOpts => {
      //console.log('%cIn fetchedLoadTypeOptions$', 'background: black; color: LightGreen');
      this.loadTypeOptions = loadTypeOpts;
      
      if (this.loadType?.lengthToFirstFitting && this.loadTypeOptions?.lengthToFirstFitting) {
        this.isValidLengthToFirstFitting = 
          isNumberValid(this.loadType.lengthToFirstFitting, this.loadTypeOptions.lengthToFirstFitting);
      }

      this.loadFacade.updateDetailsValidationErrors(
        this.isValidLengthToFirstFitting,
        LoadTypeComponent.validationGroup,
        this.lengthToFirstFittingInputName
      );
    });
    
    this.loadFacade.fetchedRegulation$.subscribe(regulation => {
      //console.log('%cIn fetchedRegulation$', 'background: black; color: LightGreen');
      if (regulation) {
        this.regulation = regulation;
      }
    });

    this.loadFacade.is30mARcdRequired$.subscribe(is30mARcdRequired => {
      //console.log('%cIn is30mARcdRequired$', 'background: black; color: LightGreen');
      this.is30mARcdRequired = is30mARcdRequired;
    });
    
    this.loadFacade.isAfddRequired$.subscribe(isAfddRequired => {
      //console.log('%cIn isAfddRequired$', 'background: black; color: LightGreen');
      this.isAfddRequired = isAfddRequired;
    });
  }

  //
  // Id of the load type
  //

  showLoadTypeForm(): boolean {
    let showLoadTypeForm =
      this.loadType !== undefined &&
      this.loadTypeOptions !== undefined &&
      this.loadTypeOptions.id !== undefined &&
      this.loadTypeOptions.id.availableOptions !== undefined;
    // console.log('%cshowLoadTypeForm = %s', 'background: black; color: LightGreen', showLoadTypeForm);
    return showLoadTypeForm;
  }

  onUpdateLoadTypeId(): void {
    //console.log("Entered the \"onUpdateLoadType\" function");
    //console.log("Called the \"setLoadType\" action");
    this.store.dispatch(setLoadTypeId({ id: this.loadType!.id }));
  }

  // 
  // IsDomesticLighting
  // Identifies whether the load type is domestic lighting
  // Only applicable for certain load type ids
  //

  showIsDomesticLighting(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined &&
      this.loadTypeOptions.isDomesticLighting !== undefined && this.loadTypeOptions.isDomesticLighting.available !== undefined &&
      this.loadTypeOptions.isDomesticLighting.available;
  }

  onUpdateIsDomesticLighting(isDomesticLighting: boolean) {
    //console.log("Entered the \"onUpdateIsDomesticLighting\" function");

    this.loadType!.isDomesticLighting = isDomesticLighting;

    //console.log("Called the \"setLoadTypeIsDomesticLighting\" action");
    this.store.dispatch(setLoadTypeIsDomesticLighting({ isDomesticLighting: this.loadType!.isDomesticLighting }));
  }

  // 
  // LengthToFirstFitting
  // Identifies the length to the first fitting in the circuit
  // Only applicable for certain load type ids
  //

  showLengthToFirstFitting(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined &&
      this.loadTypeOptions.lengthToFirstFitting !== undefined && this.loadTypeOptions.lengthToFirstFitting.available !== undefined &&
      this.loadTypeOptions.lengthToFirstFitting.available;
  }

  get lengthToFirstFitting(): number {
    return this.loadType!.lengthToFirstFitting;
  }
  set lengthToFirstFitting(value: number) {
    this.loadType!.lengthToFirstFitting = value;
  }


  onLengthToFirstFittingEditing(model: NgModel): void {
    
    if (!this.loadTypeOptions?.lengthToFirstFitting) { return; }

    this.isValidLengthToFirstFitting = isNumberValid(model.value, this.loadTypeOptions.lengthToFirstFitting);

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidLengthToFirstFitting,
      LoadTypeComponent.validationGroup,
      model.name
    );
  }

  onLengthToFirstFittingEditComplete(lengthToFirstFitting: number | null): void {
    
    if (!this.loadTypeOptions?.lengthToFirstFitting) { return; }

    this.isValidLengthToFirstFitting = isNumberValid(lengthToFirstFitting, this.loadTypeOptions.lengthToFirstFitting);

    if (this.isValidLengthToFirstFitting) {
      this.loadFacade.updateLengthToFirstFitting(lengthToFirstFitting!);
    }
  }

  // 
  // InstalledInLocationWhichRequiresAfdd
  // Identifies whether the load type is installed in a location which requires an AFDD
  //  - Higher Risk Residential Buildings
  //  - Houses in Multiple Occupation
  //  - Purpose built accommodation
  //  - Care Homes
  // Only applicable for certain load type ids
  //

  showInstalledInLocationWhichRequiresAfdd(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined &&
      this.loadTypeOptions.installedInLocationWhichRequiresAfdd !== undefined && this.loadTypeOptions.installedInLocationWhichRequiresAfdd.available !== undefined &&
      this.loadTypeOptions.installedInLocationWhichRequiresAfdd.available;
  }

  onUpdateInstalledInLocationWhichRequiresAfdd(installedInLocationWhichDoesNotRequireAfdd: boolean) {
    //console.log("Entered the \"onUpdateInstalledInLocationWhichRequiresAfdd\" function");

    // The reason why we supply "installedInLocationWhichRequiresAfdd" with the reverse value of "installedInLocationWhichDoesNotRequireAfdd"
    // is because of the "getStringInstalledInLocationWhichDoesNotRequireAfdd()" string that is used for this checkbox,
    // that specifies that the checkbox is true when the load type is installed in a location which does NOT require an AFDD.
    this.loadType!.installedInLocationWhichRequiresAfdd = !installedInLocationWhichDoesNotRequireAfdd;

    //console.log("Called the \"setLoadTypeInstalledInLocationWhichRequiresAfdd\" action");
    this.store.dispatch(setLoadTypeInstalledInLocationWhichRequiresAfdd({ installedInLocationWhichRequiresAfdd: this.loadType!.installedInLocationWhichRequiresAfdd }));
  }

  // 
  // SocketIsForSpecificEquipment
  // Identifies whether the socket is identified for use with a particular item of equipment.
  // Sometimes this property is named "SocketIdentified"
  // Only applicable in non-UK regulations
  // Only applicable for certain load type ids
  //

  showSocketIsForSpecificEquipment(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined &&
      this.loadTypeOptions.socketIsForSpecificEquipment !== undefined && this.loadTypeOptions.socketIsForSpecificEquipment.available !== undefined &&
      this.loadTypeOptions.socketIsForSpecificEquipment.available;
  }

  onUpdateSocketIsForSpecificEquipment(socketIsForSpecificEquipment: boolean) {
    //console.log("Entered the \"onUpdateSocketIsForSpecificEquipment\" function");

    this.loadType!.socketIsForSpecificEquipment = socketIsForSpecificEquipment;

    //console.log("Called the \"setLoadTypeSocketIsForSpecificEquipment\" action");
    this.store.dispatch(setLoadTypeSocketIsForSpecificEquipment({ socketIsForSpecificEquipment: this.loadType!.socketIsForSpecificEquipment }));
  }

  // 
  // SocketUsedByInstructedOrSkilledPerson
  // Identifies whether the socket will be used by an instructed (BA4) or skilled (BA5) and has a documented risk assessment
  // person and a documented risk assessment is provided.
  // Sometimes this property is named "SocketSupervised"
  // Only applicable in UK Amendment 2
  // Only applicable for certain load type ids
  //

  showSocketUsedByInstructedOrSkilledPerson(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined &&
      this.loadTypeOptions.socketUsedByInstructedOrSkilledPerson !== undefined && this.loadTypeOptions.socketUsedByInstructedOrSkilledPerson.available !== undefined &&
      this.loadTypeOptions.socketUsedByInstructedOrSkilledPerson.available;
  }

  onUpdateSocketUsedByInstructedOrSkilledPerson(socketUsedByInstructedOrSkilledPerson: boolean) {
    //console.log("Entered the \"onUpdateSocketUsedByInstructedOrSkilledPerson\" function");

    this.loadType!.socketUsedByInstructedOrSkilledPerson = socketUsedByInstructedOrSkilledPerson;

    //console.log("Called the \"setLoadTypeSocketUsedByInstructedOrSkilledPerson\" action");
    this.store.dispatch(setLoadTypeSocketUsedByInstructedOrSkilledPerson({ socketUsedByInstructedOrSkilledPerson: this.loadType!.socketUsedByInstructedOrSkilledPerson }));
  }

  // 
  // SocketUsedUnderSupervision
  // Identifies whether the socket is in use under the supervision of qualified or adequately instructed persons
  // Sometimes this property is named "SocketInstructed"
  // Only applicable in European regulations
  // Only applicable for certain load type ids
  //

  showSocketUsedUnderSupervision(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined &&
      this.loadTypeOptions.socketUsedUnderSupervision !== undefined && this.loadTypeOptions.socketUsedUnderSupervision.available !== undefined &&
      this.loadTypeOptions.socketUsedUnderSupervision.available;
  }

  onUpdateSocketUsedUnderSupervision(socketUsedUnderSupervision: boolean) {
    //console.log("Entered the \"onUpdateSocketUsedUnderSupervision\" function");

    this.loadType!.socketUsedUnderSupervision = socketUsedUnderSupervision;

    //console.log("Called the \"setLoadTypeSocketUsedUnderSupervision\" action");
    this.store.dispatch(setLoadTypeSocketUsedUnderSupervision({ socketUsedUnderSupervision: this.loadType!.socketUsedUnderSupervision }));
  }

  // 
  // SocketNotInDwelling
  // Identifies whether the socket is not in a dwelling and has a documented risk assessment
  // person and a documented risk assessment is provided.
  // Sometimes this property is named "SocketSupervised"
  // Only applicable in UK (not Amendment 2), ADDC and DEWA.
  // Only applicable for certain load type ids
  //

  showSocketNotInDwelling(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined &&
      this.loadTypeOptions.socketNotInDwelling !== undefined && this.loadTypeOptions.socketNotInDwelling.available !== undefined &&
      this.loadTypeOptions.socketNotInDwelling.available;
  }

  onUpdateSocketNotInDwelling(socketNotInDwelling: boolean) {
    //console.log("Entered the \"onUpdateSocketNotInDwelling\" function");

    this.loadType!.socketNotInDwelling = socketNotInDwelling;

    //console.log("Called the \"setLoadTypeSocketNotInDwelling\" action");
    this.store.dispatch(setLoadTypeSocketNotInDwelling({ socketNotInDwelling: this.loadType!.socketNotInDwelling }));
  }

  // 
  // 30mARcdIsRequiredMessage
  // Specify whether the "30mA RCD: Required/May not be required" message should be shown.
  //

  show30mARcdIsRequiredMessage(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined &&
      this.loadTypeOptions.show30mARcdIsRequiredMessage !== undefined && this.is30mARcdRequired !== undefined &&
      this.loadTypeOptions.show30mARcdIsRequiredMessage && this.is30mARcdRequired !== null;
  }

  // 
  // AfddIsRequiredMessage
  // Specify whether the "AFDD: Required/May not be required" message should be shown.
  //

  showAfddIsRequiredMessage(): boolean {
    return this.loadType !== undefined && this.loadTypeOptions !== undefined &&
      this.loadTypeOptions.showAfddIsRequiredMessage !== undefined && this.isAfddRequired !== undefined &&
      this.loadTypeOptions.showAfddIsRequiredMessage && this.isAfddRequired !== null;
  }
}