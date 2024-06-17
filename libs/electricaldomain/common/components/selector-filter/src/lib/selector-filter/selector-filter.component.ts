import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, Output } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { FilterOption, FilterOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

defineCustomElements();

@Component({
  selector: 'mep-electricaldomain-selector-filter',
  standalone: true,
  imports: [CommonModule, MatListModule, MatSelectModule],
  templateUrl: './selector-filter.component.html',
  styleUrls: ['./selector-filter.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SelectorFilterComponent<T> {
  @Input({ required: true }) header: string = "<SPECIFYHEADER>";
  @Input({ required: true }) filterId!: string;
  @Input({ required: true }) filterOptions!: FilterOptions<T>;

  //Approach to emit the whole FilterOptions list taken to make the implementation simple at this stage.
  //This can be made more efficient by only emitting the updated filter option rather than the whole list. 
  @Output() filterUpdated: EventEmitter<FilterOptions<T>> = new EventEmitter<FilterOptions<T>>();

  showSelectorFilter(): boolean {
    return this.filterOptions.options.length > 0;
  }

  useEnforceSelection: boolean = false;
  onUpdateFilterOption(opt: FilterOption<T>, isSelected: boolean) {
    let upd = this.filterOptions.options.find(x => x.value == opt.value);
    if (upd !== null && upd !== undefined) {
      upd.isSelected = isSelected;
      if (this.useEnforceSelection && !isSelected) {
        let stillSelected = this.filterOptions.options.filter(x => x.isSelected);
        if (stillSelected.filter(p => p.count > 0).length === 0) {
          stillSelected.forEach(p => p.isSelected = false);
        }
      }
      this.filterUpdated.emit(this.filterOptions);
    }
  }
}
