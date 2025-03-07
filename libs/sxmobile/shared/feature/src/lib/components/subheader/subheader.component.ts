import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';
import { PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'mep-subheader',
  templateUrl: './subheader.component.html',
  styleUrl: './subheader.component.scss',
})
export class SubheaderComponent {
  @Input() data: ProcurementProject | PurchaseList | PresetList;
  @Input() displaySearchInput: boolean;
  @Input() displaySearchCancelButton: boolean;
  @Input() nameProperty: string;
  @Input() navigateDestination: string = '..';
  @Output() infoBtnClick = new EventEmitter<boolean>();
  @Output() searchValueChanged: EventEmitter<string> = new EventEmitter<string>();

  @ViewChild('searchInput') searchInput: ElementRef;

  searchControl = new FormControl('');
  showCancelBtn: boolean;

  constructor(private router: Router) {}

  navigateBack(): void {
    this.router.navigate([this.navigateDestination]);
  }

  handleInfoBtnClick(): void {
    this.infoBtnClick.emit(true);
  }

  onEnterSearch(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.searchInput.nativeElement.blur();
      const value = this.searchControl.value;
      if (value.length > 0) {
        this.searchValueChanged.emit(value);
        this.showCancelBtn = true;
      }
    }
  }

  clearSearch() {
    this.searchControl.patchValue('', { emitEvent: false });
    setTimeout(() => {
      const input = this.searchInput.nativeElement;
      input.click();
      input.focus();
    }, 50);
  }

  onCancelClick(): void {
    this.showCancelBtn = false;
    this.searchControl.patchValue('', { emitEvent: false });
    this.searchValueChanged.emit('');
  }
}
