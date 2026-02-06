import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CableEuroClassification, CableEuroClassificationOptions, CableFacade, EuroClass } from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { EVENT_EURO_CLASS_SELECTED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { SelectionOption } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';

defineCustomElements();
@Component({
    selector: 'mep-cable-euro-class-ui',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    imports: [CommonModule, FormsModule, MatIconModule, MatTooltipModule, MatSelectModule, TranslocoDirective],
    templateUrl: './cable-euro-class.ui.html',
    styleUrls: ['./cable-euro-class.ui.scss']
})
export class CableEuroClassUi {

  euroClass$: Observable<CableEuroClassification|undefined>;
  euroClassOpts$: Observable<CableEuroClassificationOptions|undefined>;

  isInputEnabledSignal: Signal<boolean>;
  currentStateEuroClassSignal = signal<number | undefined>(undefined);

  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly projectId: string;
  private readonly cableId: string;
  private lastOptionKey: string | null = null;
  private euroClassOptionMap: Map<number, SelectionOption<EuroClass>> = new Map();

  constructor(private cableFacade: CableFacade) {
    this.euroClassOpts$ = this.cableFacade.fetchedEuroClassificationOptions$;
    this.euroClass$ = this.cableFacade.cableEuroClass$;
    this.isInputEnabledSignal = this.cableFacade.inputEnabledSignal;
    this.currentStateEuroClassSignal.set(this.cableFacade.euroClassificationSignal());
    this.projectId = cableFacade.projectIdSignal();
    this.cableId = cableFacade.cableIdSignal();
  }

  get euroClassTooltipText(): string {
    return "Class Aca = A product applying for class Aca shall be tested in accordance with EN ISO 1716."
    + "\n\nClass B1ca = A product applying for class B1ca shall be tested in accordance with EN 60332-1-2. Products satisfying the EN 60332-1-2 criteria, shall additionally be tested in accordance with EN 50399 (30 kW flame source)."
    + "\n\nClasses B2ca, Cca, Dca = A product applying for class Dca, Cca or B2ca shall be tested in accordance with EN 60332-1-2. Products satisfying the EN 60332-1-2 criteria, shall additionally be tested in accordance with EN 50399 (20,5 kW flame source)."
    + "\n\nClass Eca = A product applying for class Eca shall be tested in accordance with EN 60332-1-2."
    + "\n\nClass Fca = Has not been included in " + "electricaldomain" + " as it is not a valid cable option under " + "electricaldomain";
  }

  onUpdateEuroClass(event: MatSelectChange, euroClass: CableEuroClassification, options: CableEuroClassificationOptions | undefined): void {
    console.log(event);
    let varEuroClass = euroClass;
    varEuroClass.euroClass = event.value;

    if (!options) {
      return;
     }

    // Optimize lookup using a Map for O(1) access
    // The map is updated only when options change, to avoid rebuilding it on every user selection
    this.updateCableTypeOptionMap(options);

    const currentStateEuroClassId = this.currentStateEuroClassSignal();
    const userSelectedOption = this.euroClassOptionMap.get(event.value);
    const currentStateOption = currentStateEuroClassId !== undefined
      ? this.euroClassOptionMap.get(currentStateEuroClassId)
      : undefined;

    if (userSelectedOption && currentStateOption && event.value !== this.currentStateEuroClassSignal()) {
      this.aptrinsicService.aptrinsicTrack(EVENT_EURO_CLASS_SELECTED, {
         projectId: this.projectId,
         cableId: this.cableId,
         newEuroClassType: userSelectedOption.displayValue,
         oldEuroClassType: currentStateOption.displayValue
       });
       this.cableFacade.euroClassChanged(varEuroClass, true);
       this.currentStateEuroClassSignal.set(event.value);
    }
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

  updateCableTypeOptionMap(opts: CableEuroClassificationOptions ) : void {
    const key = JSON.stringify(opts.euroClass.availableOptions.map(option => option.value));
    console.log("Generated key for euro class options:", key);
    if (this.lastOptionKey !== key) {
      this.euroClassOptionMap.clear();
      for (const option of opts.euroClass.availableOptions) {
        this.euroClassOptionMap.set(option.value, option);
      }
      console.log("Updated euroClassOptionMap:", this.euroClassOptionMap);
      this.lastOptionKey = key;
    }
  }
}
