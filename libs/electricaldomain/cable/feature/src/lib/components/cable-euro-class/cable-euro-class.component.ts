import { Component, OnInit, Input, ViewEncapsulation } from '@angular/core';
import { CableEntity, CableEuroClassification, CableEuroClassificationOptions,
  EuroClass, SmokeProduction, Acidity, FlamingDroplets } from "../../../../../data-access/src/lib/+state/cable.models";
import { getCableEuroClassificationOptions, setCableEuroClassification } from "../../../../../data-access/src/lib/+state/cable.actions";
import { Store } from '@ngrx/store';

@Component({
  selector: 'mep-cable-euro-class',
  templateUrl: './cable-euro-class.component.html',
  styleUrls: ['./cable-euro-class.component.scss', '../cable/cable.component.scss'],
  // This is needed in order to use the "custom-tooltip" from '../supply/supply.component.scss'.
  encapsulation: ViewEncapsulation.None
})
export class CableEuroClassComponent implements OnInit {
  constructor(private readonly store: Store<CableEntity>) {}

  expandEuroClassInformation: boolean = false;
  cableEuroClassification!: CableEuroClassification;

  @Input() inputCableEuroClassification: CableEuroClassification | undefined
  @Input() inputCableEuroClassificationOptions: CableEuroClassificationOptions | undefined

  ngOnInit(): void {
    this.cableEuroClassification = {
      euroClass: this.inputCableEuroClassification!.euroClass,
      smokeProduction: this.inputCableEuroClassification!.smokeProduction,
      acidity: this.inputCableEuroClassification!.acidity,
      flamingDroplets: this.inputCableEuroClassification!.flamingDroplets,
    }
  }

  toogleEuroClassInformationForm(): void {
    this.expandEuroClassInformation = !this.expandEuroClassInformation;

    if(!this.expandEuroClassInformation){
      // If the user closes or cancels the Euro Class Information Form, then we get the Cable Euro Classification Options for the current Euro Class,
      // so that the CableEuroClassification and CableEuroClassificationOptions are in sync in the state.
      console.log("Called the \"getCableEuroClassificationOptions\" action");
      this.store.dispatch(getCableEuroClassificationOptions({euroClass: this.inputCableEuroClassification!.euroClass}));
    }
  }
  
  apply(): void {
    this.expandEuroClassInformation = !this.expandEuroClassInformation;

    console.log("Called the \"setPhase\" action");
    this.store.dispatch(setCableEuroClassification({cableEuroClassification: this.cableEuroClassification}));

    console.log("Called the \"getCableEuroClassificationOptions\" action");
    this.store.dispatch(getCableEuroClassificationOptions({euroClass: this.cableEuroClassification.euroClass}));
  }

  onUpdateEuroClass(): void {
    console.log("Entered the \"onUpdateEuroClass\" function");

    console.log("Called the \"getCableEuroClassificationOptions\" action");
    this.store.dispatch(getCableEuroClassificationOptions({euroClass: this.cableEuroClassification.euroClass}));
  }

  //
  // Toogle Euro Class Information Form Button Name region.
  //

  toogleEuroClassInformationFormButtonName(cableEuroClassification: CableEuroClassification): string {
    //TODO this must be modified to show the display values from the CableEuroClassificationOptions.
    return this.getEuroClassOptionDisplayValue(cableEuroClassification.euroClass) + this.getSmokeProductionOptionDisplayValue(cableEuroClassification.smokeProduction) +
      this.getAcidityOptionDisplayValue(cableEuroClassification.acidity) + this.getFlamingDropletsOptionDisplayValue(cableEuroClassification.flamingDroplets) + " 	↓";
  }

  getEuroClassOptionDisplayValue(euroClass: EuroClass): string{
    var foundEuroClass = this.inputCableEuroClassificationOptions?.euroClass.availableOptions.find(euroClassOption => euroClassOption.value === euroClass);
    
    if(foundEuroClass === undefined || foundEuroClass.displayValue === null){
      return "";
    }
    
    return foundEuroClass.displayValue;
  }

  getSmokeProductionOptionDisplayValue(smokeProduction: SmokeProduction): string{
    var foundSmokeProduction = this.inputCableEuroClassificationOptions?.smokeProduction.availableOptions.find(smokeProductionOption => smokeProductionOption.value === smokeProduction);
    
    if(foundSmokeProduction === undefined || foundSmokeProduction.displayValue === null){
      return "";
    }
    
    return foundSmokeProduction.displayValue;
  }

  getAcidityOptionDisplayValue(acidity: Acidity): string{
    var foundAcidity = this.inputCableEuroClassificationOptions?.acidity.availableOptions.find(acidityOption => acidityOption.value === acidity);
    
    if(foundAcidity === undefined || foundAcidity.displayValue === null){
      return "";
    }
    
    return foundAcidity.displayValue;
  }

  getFlamingDropletsOptionDisplayValue(flamingDroplets: FlamingDroplets): string{
    var foundFlamingDroplets = this.inputCableEuroClassificationOptions?.flamingDroplets.availableOptions.find(flamingDropletsOption => flamingDropletsOption.value === flamingDroplets);
    
    if(foundFlamingDroplets === undefined || foundFlamingDroplets.displayValue === null){
      return "";
    }
    
    return foundFlamingDroplets.displayValue;
  }

  //
  // Get strings region.
  //

  // TODO: we might need to make this description dependent on the regulatory authority.
  get description(): string {
    //return "Select an Euro Classification for the cable that complies with BS7671:2018+A2:2022, Section 422.3.4.";
    return "Select an Euro Classification for the cable:";
  }

  // TODO: we might need to make this description dependent on the regulatory authority.
  get euroClassTooltipText(): string {
    return "Class Aca = A product applying for class Aca shall be tested in accordance with EN ISO 1716."
    + "\n\nClass B1ca = A product applying for class B1ca shall be tested in accordance with EN 60332-1-2. Products satisfying the EN 60332-1-2 criteria, shall additionally be tested in accordance with EN 50399 (30 kW flame source)."
    + "\n\nClasses B2ca, Cca, Dca = A product applying for class Dca, Cca or B2ca shall be tested in accordance  with EN 60332-1-2. Products satisfying the EN 60332-1-2 criteria, shall additionally be tested in accordance with EN 50399 (20,5 kW flame source)."
    + "\n\nClass Eca = A product applying for class Eca shall be tested in accordance with EN 60332-1-2."
    
    // TODO replace {1} with app and {0} with regulation
    //"\n\nClass Fca =	Has not been included in {1} as it is not a valid cable option under {0}";

    + "\n\nClass Fca =	Has not been included as it is not a valid cable option.";
  }

  get smokeProductionTooltipText(): string {
    return "s1a = Weak smoke production"
    + "\ns1b = Weak smoke production"
    + "\ns1 = Weak smoke production"
    + "\ns2 = Moderate smoke production"
    + "\ns3 = Potentially strong smoke production";
  }

  get acidityTooltipText(): string {
    return "a1 = Slightly corrosive fumes"
    + "\na2 = Moderately corrosive fumes"
    + "\na3 = Potentially highly corrosive fumes";
  }

  get flamingDropletsTooltipText(): string {
    return "d0 = No flaming droplets"
    + "\nd1 = Flaming droplets for a short time"
    + "\nd2 = Potentially long-lasting flaming droplets";
  }
}