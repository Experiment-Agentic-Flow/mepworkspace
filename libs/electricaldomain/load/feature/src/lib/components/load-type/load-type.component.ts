import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import {
  LoadEntity, LoadFacade, LoadType, LoadTypeOptions,
  setLoadTypeId,
  setLoadTypeInstalledInLocationWhichRequiresAfdd,
  setLoadTypeIsDomesticLighting, setLoadTypeLengthToFirstFitting,
  setLoadTypeSocketIsForSpecificEquipment,
  setLoadTypeSocketNotInDwelling,
  setLoadTypeSocketUsedByInstructedOrSkilledPerson, setLoadTypeSocketUsedUnderSupervision
} from '@hcworkspace/electricaldomain/load/data-access';
import { Store } from '@ngrx/store';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { Regulation } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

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
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class LoadTypeComponent implements OnInit {
  loadType: LoadType | undefined;
  loadTypeOptions: LoadTypeOptions | undefined;
  regulation: Regulation | undefined;
  is30mARcdRequired: boolean | null | undefined;
  isAfddRequired: boolean | null | undefined;
  isValidLengthToFirstFitting: boolean;

  constructor(private loadFacade: LoadFacade, private readonly store: Store<LoadEntity>) {
    this.isValidLengthToFirstFitting = true;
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
        this.isValidLengthToFirstFitting = isNumberValid(this.lengthToFirstFitting, this.loadTypeOptions.lengthToFirstFitting);
      }
    });
    
    this.loadFacade.fetchedRegulation$.pipe().subscribe(regulation => {
      //console.log('%cIn fetchedRegulation$.pipe()', 'background: black; color: LightGreen');
      if (regulation !== null && regulation !== undefined) {
        this.regulation = regulation;
      }
    });

    this.loadFacade.fetchedIs30mARcdRequired$.pipe().subscribe(is30mARcdRequired => {
      //console.log('%cIn fetchedIs30mARcdRequired$.pipe()', 'background: black; color: LightGreen');
      this.is30mARcdRequired = is30mARcdRequired;
    });
    
    this.loadFacade.fetchedIsAfddRequired$.pipe().subscribe(isAfddRequired => {
      //console.log('%cIn fetchedIsAfddRequired$.pipe()', 'background: black; color: LightGreen');
      this.isAfddRequired = isAfddRequired;
    });
  }

  //
  // Id of the load type
  //

  showLoadTypeForm(): boolean {
    return this.loadType !== undefined &&
      this.loadTypeOptions !== undefined && this.loadTypeOptions.id !== undefined && this.loadTypeOptions.id.availableOptions !== undefined;
  }

  onUpdateLoadTypeId(): void {
    //console.log("Entered the \"onUpdateLoadType\" function");
    //console.log("Called the \"setLoadType\" action");
    this.store.dispatch(setLoadTypeId({ id: this.loadType!.id }));
  }

  getStringType(): string {
    // en string
    return "Type";

    // nl string
    //return "Type";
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

  getStringIsDomesticLighting(): string {
    // en string
    return "Domestic Lighting Circuit";

    // nl string
    //return "Stroomkring voor huishoudelijke verlichting";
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

  onUpdateLengthToFirstFitting() {
    //console.log("Entered the \"onUpdateLengthToFirstFitting\" function");
    this.isValidLengthToFirstFitting = isNumberValid(this.loadType!.lengthToFirstFitting, this.loadTypeOptions!.lengthToFirstFitting);

    if (this.isValidLengthToFirstFitting) {
      //console.log("Called the \"setLoadTypeLengthToFirstFitting\" action";
      this.store.dispatch(setLoadTypeLengthToFirstFitting({ lengthToFirstFitting: this.loadType!.lengthToFirstFitting }));
    }
  }

  getStringLengthToFirstFittingCircuit(): string {
    // en string
    return "Length to First Fitting (m)";

    // nl string
    //return "Lengte tot aan eerste aansluiting (m)";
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

  getStringInstalledInLocationWhichDoesNotRequireAfdd(): string {
    // en string
    return "Not in" +
      "\n- Higher Risk Residential Buildings (HRRB)" +
      "\n- House in Multiple Occupation (HMO)" +
      "\n- Purpose-built student accomodation" +
      "\n- Care homes";

    // nl string
    // return "Niet in" + 
    // "\n- Hoog risico woongebouw" +
    // "\n- Meergezinswoning" +
    // "\n- Studenten woongebouw" +
    // "\n- Verzorgingshuis";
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

  getStringSocketIsForSpecificEquipment(): string {
    // en string
    return this.regulation == Regulation.Nen || this.regulation == Regulation.Nen2020
      ? "The socket is only intended for the connection of a certain electrical appliance."
      : "Identified for use with a particular item of equipment.";

    // nl string
    // return this.regulation == Regulation.Nen || this.regulation == Regulation.Nen2020
    //   ? "De contactdoos wordt uitsluitend gebruikt voor het aansluiten van een specifiek elektrisch apparaat."
    //   : "Aangewezen voor gebruik met een specifiek element of apparaat.";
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

  getStringSocketUsedByInstructedOrSkilledPerson(): string {
    // en string
    return "Used by instructed (BA4) or skilled (BA5) person and documented risk assessment.";

    // nl string
    //return "Gebruikt door voldoende onderrichte personen (BA4) of vakbekwame personen (BA5)  met een gedocumenteerde risico analyse.";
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

  getStringSocketUsedUnderSupervision(): string {
    // en string
    return "The socket is in use under the supervision of qualified or adequately instructed persons.";

    // nl string
    //return "De contactdoos wordt gebruikt onder toezicht van of door adequaat opgeleide personen.";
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

  getStringSocketNotInDwelling(): string {
    // en string
    return "Not in a dwelling and documented risk assessment.";

    // nl string
    //return "Niet in een woning en met gedocumenteerde risicoanalyse.";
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

  getString30mARcdIsRequiredMessage(): string {
    // en string
    let is30mARcdRequiredString = this.is30mARcdRequired ? "Required" : "May not be required";
    return "30mA RCD: " + is30mARcdRequiredString;

    // nl string
    //let is30mARcdRequiredString = this.is30mARcdRequired ? "Vereist" : "Mogelijk niet vereist";
    //return "30 mA-aardlekschakelaar: " + is30mARcdRequiredString;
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

  getStringAfddIsRequiredMessage(): string {
    // en string
    let isAfddRequiredString = this.isAfddRequired ? "Required" : "May not be required";
    return "AFDD: " + isAfddRequiredString;

    // nl string
    //let isAfddRequiredString = this.isAfddRequired ? "Vereist" : "Mogelijk niet vereist";
    //return "AFDD: " + isAfddRequiredString;
  }
}