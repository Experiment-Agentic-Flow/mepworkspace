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
  constructor(private readonly store: Store<CableEntity>) {
    //console.log("constructor");
    this.expandEuroClassInformation = false;
    this.toogleEuroClassInformationFormButtonName = "";
  }

  expandEuroClassInformation: boolean;
  toogleEuroClassInformationFormButtonName: string;
  initialCableEuroClassification: CableEuroClassification | undefined;

  @Input() cableEuroClassification: CableEuroClassification | undefined;
  @Input() cableEuroClassificationOptions: CableEuroClassificationOptions | undefined;

  ngOnInit(): void {
    //console.log("ngOnInit");
    this.toogleEuroClassInformationFormButtonName = this.getToogleEuroClassInformationFormButtonName(this.cableEuroClassification!);
  }

  toogleEuroClassInformationForm(): void {
    this.expandEuroClassInformation = !this.expandEuroClassInformation;

    if(this.expandEuroClassInformation) {
      // If the user opens the Euro Class Information Form, then we save the initial values of the CableEuroClassification.
      this.initialCableEuroClassification = {
        euroClass: this.cableEuroClassification!.euroClass,
        smokeProduction: this.cableEuroClassification!.smokeProduction,
        acidity: this.cableEuroClassification!.acidity,
        flamingDroplets: this.cableEuroClassification!.flamingDroplets,
      };
    }
    else {
      // If the user closes or cancels the Euro Class Information Form, then:

      // Step 1: we get the initial values of the CableEuroClassification.
      this.cableEuroClassification = {
        euroClass: this.initialCableEuroClassification!.euroClass,
        smokeProduction: this.initialCableEuroClassification!.smokeProduction,
        acidity: this.initialCableEuroClassification!.acidity,
        flamingDroplets: this.initialCableEuroClassification!.flamingDroplets,
      };

      // Step 2: we get the Cable Euro Classification Options for the current Euro Class, so that the CableEuroClassification and CableEuroClassificationOptions are in sync in the state.
      console.log("Called the \"getCableEuroClassificationOptions\" action");
      this.store.dispatch(getCableEuroClassificationOptions({euroClass: this.cableEuroClassification!.euroClass}));
    }
  }
  
  apply(): void {
    this.expandEuroClassInformation = !this.expandEuroClassInformation;

    this.toogleEuroClassInformationFormButtonName = this.getToogleEuroClassInformationFormButtonName(this.cableEuroClassification!);

    console.log("Called the \"setPhase\" action");
    this.store.dispatch(setCableEuroClassification({cableEuroClassification: this.cableEuroClassification!}));

    console.log("Called the \"getCableEuroClassificationOptions\" action");
    this.store.dispatch(getCableEuroClassificationOptions({euroClass: this.cableEuroClassification!.euroClass}));
  }

  onUpdateEuroClass(): void {
    console.log("Entered the \"onUpdateEuroClass\" function");

    console.log("this.cableEuroClassification!.euroClass: " + this.cableEuroClassification!.euroClass);
    // console.log("this.initialCableEuroClassification!.euroClass: " + this.initialCableEuroClassification!.euroClass);
    // console.log("this.cableEuroClassification!.smokeProduction: " + this.cableEuroClassification!.smokeProduction);
    // console.log("this.cableEuroClassification!.acidity: " + this.cableEuroClassification!.acidity);
    // console.log("this.cableEuroClassification!.flamingDroplets: " + this.cableEuroClassification!.flamingDroplets);

    console.log("Called the \"getCableEuroClassificationOptions\" action");
    this.store.dispatch(getCableEuroClassificationOptions({euroClass: this.cableEuroClassification!.euroClass}));
  }

  //
  // Toogle Euro Class Information Form Button Name region.
  //

  getToogleEuroClassInformationFormButtonName(cableEuroClassification: CableEuroClassification): string {
    if(cableEuroClassification === undefined) {
      return "";
    }

    return this.getEuroClassOptionDisplayValue(cableEuroClassification.euroClass) + this.getSmokeProductionOptionDisplayValue(cableEuroClassification.smokeProduction) +
      this.getAcidityOptionDisplayValue(cableEuroClassification.acidity) + this.getFlamingDropletsOptionDisplayValue(cableEuroClassification.flamingDroplets) + " ↓";
  }

  getEuroClassOptionDisplayValue(euroClass: EuroClass): string {
    var foundEuroClass = this.cableEuroClassificationOptions?.euroClass.availableOptions.find(euroClassOption => euroClassOption.value === euroClass);
    
    if(foundEuroClass === undefined || foundEuroClass.displayValue === null) {
      return "";
    }
    
    return foundEuroClass.displayValue;
  }

  getSmokeProductionOptionDisplayValue(smokeProduction: SmokeProduction): string {
    var foundSmokeProduction = this.cableEuroClassificationOptions?.smokeProduction.availableOptions.find(smokeProductionOption => smokeProductionOption.value === smokeProduction);
    
    if(foundSmokeProduction === undefined || foundSmokeProduction.value === SmokeProduction.Undefined || foundSmokeProduction.displayValue === null) {
      return "";
    }
    
    return "," + foundSmokeProduction.displayValue;
  }

  getAcidityOptionDisplayValue(acidity: Acidity): string {
    var foundAcidity = this.cableEuroClassificationOptions?.acidity.availableOptions.find(acidityOption => acidityOption.value === acidity);
    
    if(foundAcidity === undefined || foundAcidity.value === Acidity.Undefined || foundAcidity.displayValue === null) {
      return "";
    }
    
    return "," + foundAcidity.displayValue;
  }

  getFlamingDropletsOptionDisplayValue(flamingDroplets: FlamingDroplets): string {
    var foundFlamingDroplets = this.cableEuroClassificationOptions?.flamingDroplets.availableOptions.find(flamingDropletsOption => flamingDropletsOption.value === flamingDroplets);
    
    if(foundFlamingDroplets === undefined || foundFlamingDroplets.value === FlamingDroplets.Undefined || foundFlamingDroplets.displayValue === null) {
      return "";
    }
    
    return "," + foundFlamingDroplets.displayValue;
  }

  //
  // Get strings region.
  //

  get euroClassInformationFormDescription(): string {
    return "Select an Euro Classification for the cable that complies with " + this.euroClassInformationFormDescriptionRegulationPart();
  }

  euroClassInformationFormDescriptionRegulationPart(): string {
    // Below is the text for UKAmd2:
    return "BS7671:2018+A2:2022, Section 422.3.4.";
  }

  get euroClassTooltipText(): string {
    return "Class Aca = A product applying for class Aca shall be tested in accordance with EN ISO 1716."
    + "\n\nClass B1ca = A product applying for class B1ca shall be tested in accordance with EN 60332-1-2. Products satisfying the EN 60332-1-2 criteria, shall additionally be tested in accordance with EN 50399 (30 kW flame source)."
    + "\n\nClasses B2ca, Cca, Dca = A product applying for class Dca, Cca or B2ca shall be tested in accordance with EN 60332-1-2. Products satisfying the EN 60332-1-2 criteria, shall additionally be tested in accordance with EN 50399 (20,5 kW flame source)."
    + "\n\nClass Eca = A product applying for class Eca shall be tested in accordance with EN 60332-1-2."
    
    + "\n\nClass Fca = Has not been included in " + this.euroClassTooltipTextApplicationPart() + " as it is not a valid cable option under " + this.euroClassTooltipTextRegulationPart();
  }

  euroClassTooltipTextApplicationPart(): string {
    return "electricaldomain";
  }

  euroClassTooltipTextRegulationPart(): string {
    // Below is the text for UKAmd2:
    return "BS 7671:2018+A2:2022, Regulation 527.1.3.";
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