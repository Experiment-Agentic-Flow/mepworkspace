import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { TooltipPosition, MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { MatSelect, MatSelectChange, MatSelectModule } from '@angular/material/select';
import { Observable, of } from 'rxjs';
import { CableEuroClassification, CableEuroClassificationOptions, CableFacade, EuroClass } from '@hcworkspace/electricaldomain/cable/data-access';

defineCustomElements();
@Component({
  selector: 'mep-cable-euro-class-ui',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatTooltipModule, MatSelectModule],
  templateUrl: './cable-euro-class.ui.html',
  styleUrls: ['./cable-euro-class.ui.scss'],
})
export class CableEuroClassUi implements OnInit {


  euroClass$: Observable<CableEuroClassification|undefined>;
  euroClassOpts$: Observable<CableEuroClassificationOptions|undefined>;

  /**
   *
   */
  constructor(private cableFacade: CableFacade) {
    this.euroClassOpts$ = this.cableFacade.fetchedEuroClassificationOptions$;
    this.euroClass$ = this.cableFacade.cableEuroClass$;
  }

  ngOnInit(): void {
    this.euroClassOpts$ = this.cableFacade.fetchedEuroClassificationOptions$;
    this.euroClass$ = this.cableFacade.cableEuroClass$;
  }


  get euroClassTooltipText(): string {
    return "Class Aca = A product applying for class Aca shall be tested in accordance with EN ISO 1716."
    + "\n\nClass B1ca = A product applying for class B1ca shall be tested in accordance with EN 60332-1-2. Products satisfying the EN 60332-1-2 criteria, shall additionally be tested in accordance with EN 50399 (30 kW flame source)."
    + "\n\nClasses B2ca, Cca, Dca = A product applying for class Dca, Cca or B2ca shall be tested in accordance with EN 60332-1-2. Products satisfying the EN 60332-1-2 criteria, shall additionally be tested in accordance with EN 50399 (20,5 kW flame source)."
    + "\n\nClass Eca = A product applying for class Eca shall be tested in accordance with EN 60332-1-2."
    + "\n\nClass Fca = Has not been included in " + "electricaldomain" + " as it is not a valid cable option under " + "electricaldomain";
  }

  openSelection(sel: MatSelect): void{
    console.log("Opening matselection");
    console.log(sel);
    sel.open();
  }

  onUpdateEuroClass(event: MatSelectChange, euroClass: CableEuroClassification): void {
    console.log(event);
    let varEuroClass = euroClass;
    varEuroClass.euroClass = event.value;
    this.cableFacade.euroClassChanged(varEuroClass, true);
  }

  onUpdateSmokeProduction(event: MatSelectChange, euroClass: CableEuroClassification): void {
    console.log(event);
    let varEuroClass = euroClass;
    varEuroClass.smokeProduction = event.value;
    this.cableFacade.euroClassChanged(varEuroClass, false);
  }

  onUpdateFlamingDroplets(event: MatSelectChange, euroClass: CableEuroClassification): void {
    console.log(event);
    let varEuroClass = euroClass;
    varEuroClass.flamingDroplets = event.value;
    this.cableFacade.euroClassChanged(varEuroClass, false);
  }

  onUpdateAcidity(event: MatSelectChange, euroClass: CableEuroClassification): void {
    console.log(event);
    let varEuroClass = euroClass;
    varEuroClass.acidity = event.value;
    this.cableFacade.euroClassChanged(varEuroClass, false);
  }

}
