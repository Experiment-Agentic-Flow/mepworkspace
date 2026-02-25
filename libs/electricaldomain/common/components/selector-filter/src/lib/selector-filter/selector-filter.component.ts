import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { FilterOption, FilterOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { loader } from '../transloco.scope';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { EVENT_ED_PD_SELECTOR } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
defineCustomElements();

@Component({
  selector: 'mep-electricaldomain-selector-filter',
  imports: [MatListModule, MatSelectModule, TranslocoDirective],
  templateUrl: './selector-filter.component.html',
  styleUrls: ['./selector-filter.component.scss'],
  providers: [
    provideTranslocoScope({
      scope: 'common',
      loader: loader,
    }),
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SelectorFilterComponent<T> {
  @Input({ required: true }) header: string = '<SPECIFYHEADER>';
  @Input({ required: true }) filterId!: string;
  @Input({ required: true }) filterOptions!: FilterOptions<T>;
  @Input() isInputEnabledValue: boolean | undefined;

  //Approach to emit the whole FilterOptions list taken to make the implementation simple at this stage.
  //This can be made more efficient by only emitting the updated filter option rather than the whole list.
  @Output() filterUpdated: EventEmitter<FilterOptions<T>> = new EventEmitter<FilterOptions<T>>();

  private static readonly FILTER_MAP : Record<string, string> = {
    CategoryFilter: 'Category',
    ManufacturerFilter: 'Manufacturer',
    FamilyFilter: 'Family',
    TypeFilter: 'Type',
    ProtectionFilter: 'Protection'
  };
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly translocoService: TranslocoService = inject(TranslocoService);

  constructor() {}

  clearFilter(): void {
    if (this.filterOptions.options.find((option) => option.isSelected) !== undefined) {
      this.filterOptions.options.forEach((option) => {
        option.isSelected = false;
      });
      this.filterUpdated.emit(this.filterOptions);
    }
  }

  headerText(): string {
    let selectedOptions = this.filterOptions.options.filter((opt) => opt.isSelected);
    let selectedOptionsCount = selectedOptions ? selectedOptions.length : 0;
    if (selectedOptions !== undefined && selectedOptionsCount > 0) {
      return (
        this.header +
        ' (' +
        selectedOptionsCount +
        ' ' +
        this.translocoService.translate('common.filter.selected') +
        ')'
      );
    } else {
      return this.header;
    }
  }

  showSelectorFilter(): boolean {
    return this.filterOptions.options.length > 0;
  }

  useEnforceSelection: boolean = false;
  onUpdateFilterOption(opt: FilterOption<T>, isSelected: boolean) {
    let upd = this.filterOptions.options.find((x) => x.value == opt.value);
    if (upd !== null && upd !== undefined) {
      upd.isSelected = isSelected;
      if (this.useEnforceSelection && !isSelected) {
        let stillSelected = this.filterOptions.options.filter((x) => x.isSelected);
        if (stillSelected.filter((p) => p.count > 0).length === 0) {
          stillSelected.forEach((p) => (p.isSelected = false));
        }
      }
      this.filterUpdated.emit(this.filterOptions);
      const gainsightPayload = this.buildGainsightPayload(opt.displayValue, isSelected);
      this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_SELECTOR, gainsightPayload);
    }
  }

  private buildGainsightPayload(selectedValue: string, isSelected: boolean): Record<string, any> {

    const basePayload = { IsSelected: isSelected };
    const filterType = SelectorFilterComponent.FILTER_MAP[this.filterId] || 'Unknown';

    if(filterType){
      return {
        ...basePayload,
        FilterType: filterType,
        FilterValue: selectedValue
      }
    }
    else{
      console.warn(`Unknown filterId: ${this.filterId}. Using generic payload.`);
      return {
        ...basePayload,
        FilterType: 'Unknown',
        FilterId: this.filterId,
        FilterValue: selectedValue
      };
    }
  }

  onAccordionOpened(event: Event) {
    // This is the modus-accordion-item
    const accordionItem = event.target as HTMLElement;
    // This is the shadow element of the modus-accordion.
    // Located in the #shadow-root of the modus-accordion-item.
    // E.g.: <div id="mwc_id_1_accordion-item" class="body standard show collapse"
    const shadowElement = accordionItem?.shadowRoot?.querySelector(this.getAccordionShadowSelector()) as HTMLElement;
    if (shadowElement) {
      // When the modus-accordion is collapsed (closed) and afterwards it is expanded (opened),
      // the height of the shadow element is set to a specific value, which in certain cases is either too high or too low.
      // This is the default behavior of the modus-accordion.
      // To ensure the shadow element grows dynamically, the height is set to 'auto'.
      shadowElement.style.height = 'auto';
    }
  }

  // Return the Accordion Shadow Element selector string based on the element class.
  // The shadow element of the modus-accordion is located in the #shadow-root of the modus-accordion-item.
  // E.g.: <div id="mwc_id_1_accordion-item" class="body standard show collapse"
  getAccordionShadowSelector(): string {
    return '.body.standard.show.collapse';
  }

  get isInputEnabled(): boolean {
    return this.isInputEnabledValue !== undefined ? this.isInputEnabledValue : true;
  }
}
