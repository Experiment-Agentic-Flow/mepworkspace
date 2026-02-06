import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { CableFacade, CableType, CableTypeOptions, CableTypeSelectionOption } from '@hcworkspace/electricaldomain/cable/data-access';
import {MatSelectChange, MatSelectModule} from '@angular/material/select';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoDirective } from '@jsverse/transloco';
import { HighlightPipe } from '../../../../../../common/pipes/highlight.pipe';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { EVENT_CABLE_TYPE_SELECTED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

defineCustomElements();
@Component({
    selector: 'mep-cable-type-ui',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    imports: [CommonModule, FormsModule, MatSelectModule, MatIconModule, TranslocoDirective, HighlightPipe],
    templateUrl: './cable-type.ui.html',
    styleUrls: ['./cable-type.ui.scss']
})
export class CableTypeUi {

  cableTypeId$: Observable<number | undefined>;
  cableTypeIdOpts$ : Observable<CableTypeOptions | undefined>;
  searchText: string = '';

  isInputEnabledSignal: Signal<boolean>;
  currentStateCableTypeIdSignal = signal<number | undefined>(undefined);

  private cableTypeOptionMap: Map<number, CableTypeSelectionOption> = new Map();
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly projectId: string;
  private readonly cableId: string;
  private lastOptionKey: string | null = null;

  constructor(private cableFacade: CableFacade) {
    this.cableTypeId$ = cableFacade.cableTypeId$;
    this.cableTypeIdOpts$ = cableFacade.fetchedCableTypeOptions$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
    this.currentStateCableTypeIdSignal.set(cableFacade.cableTypeIdSignal());
    this.projectId = cableFacade.projectIdSignal();
    this.cableId = cableFacade.cableIdSignal();
  }

  getCableTypeIdText(cableTypeId: number, opts: CableTypeOptions) : string {
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    return cableType?.description! + ' ' + cableType?.material!;
  }

  getCableTypeDescriptionText(cableTypeId: number | null, opts: CableTypeOptions | null | undefined): string {
    if ((cableTypeId === null) || !opts) {
      return '';
    }
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    if (!cableType?.description) {
      return '';
    }
    return cableType.description;
  }

  getCableTypeMaterialText(cableTypeId: number | null, opts: CableTypeOptions | null | undefined): string {
    if ((cableTypeId === null) || !opts) {
      return '';
    }
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    if (!cableType?.material) {
      return '';
    }
    return cableType.material;
  }
  
  getCableTypeCodesText(cableTypeId: number | null, opts: CableTypeOptions | null | undefined): string {
    if ((cableTypeId === null) || !opts) {
      return '';
    }
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    if (!cableType?.codes) {
      return '';
    }
    let codesText = this.addAndFormatCodesText(cableType.codes);
    return codesText;
  }

  addAndFormatCodesText(codes: string[]): string {
    if (codes.length == 0) {
      return '';
    }
    let codesText = '';
    for (let index = 0; index < codes.length; index++) {
      const code = codes[index];
      codesText += '(' + code + ')';
      if (index < codes.length - 1) {
        codesText += ' ';
      }
    }
    return codesText;
  }


  onUpdateCableType(event: MatSelectChange, options: CableTypeOptions | undefined): void {
    console.log("Entered the \"onUpdateCableType\" function");
    console.log(event);

    if (!options) {
      return;
    }

    // Optimize lookup using a Map for O(1) access
    // The map is updated only when options change, to avoid rebuilding it on every user selection
    this.updateCableTypeOptionMap(options);

    const currentStateCableTypeId = this.currentStateCableTypeIdSignal();
    const userSelectedOption = this.cableTypeOptionMap.get(event.value);
    const currentStateOption = currentStateCableTypeId !== undefined
      ? this.cableTypeOptionMap.get(currentStateCableTypeId)
      : undefined;

    if (userSelectedOption && currentStateOption && event.value !== currentStateCableTypeId) {
      this.aptrinsicService.aptrinsicTrack(EVENT_CABLE_TYPE_SELECTED, {
        projectId: this.projectId,
        cableId: this.cableId,
        newTypeDescription: userSelectedOption.description,
        oldTypeDescription: currentStateOption.description
      });
      this.cableFacade.typeIdChanged(event.value);
      this.currentStateCableTypeIdSignal.set(event.value);
    } else {
      this.cableFacade.typeIdChanged(event.value);
    }
  }

  filterOptions(options: any[], search: string): any[] {
    if (!search) {
      return options;
    }
    const words = search.toLowerCase().split(/\s+/).filter(w => w);
    return options.filter(opt => {
      const description = opt.description?.toLowerCase() ?? '';
      const materialAndCodes = (opt.material ?? '') + ' ' + (this.addAndFormatCodesText(opt.codes ?? []) ?? '');
      const combined = description + ' ' + materialAndCodes.toLowerCase();
      // All words must be present
      return words.every(word => combined.includes(word));
    });
  }

  onSelectOpened(opened: boolean) {
    if (!opened) {
      this.searchText = '';
    }
  }

  updateCableTypeOptionMap(opts: CableTypeOptions ) : void {
    const key = JSON.stringify(opts.id.availableOptions.map(option => option.value));
    console.log("Generated key for cable type options:", key);
    if (this.lastOptionKey !== key) {
      this.cableTypeOptionMap.clear();
      for (const option of opts.id.availableOptions) {
        this.cableTypeOptionMap.set(option.value, option);
      }
      console.log("Updated cableTypeOptionMap:", this.cableTypeOptionMap);
      this.lastOptionKey = key;
    }
  }
}
