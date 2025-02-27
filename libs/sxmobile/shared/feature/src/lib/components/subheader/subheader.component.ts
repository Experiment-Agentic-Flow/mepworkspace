import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';
import { PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

@Component({
  selector: 'mep-subheader',
  templateUrl: './subheader.component.html',
  styleUrl: './subheader.component.scss',
})
export class SubheaderComponent implements OnInit {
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

  ngOnInit() {
    this.searchInputChangeHandler();
  }

  navigateBack(): void {
    this.router.navigate([this.navigateDestination]);
  }

  handleInfoBtnClick(): void {
    this.infoBtnClick.emit(true);
  }

  searchInputChangeHandler(): void {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(500),
        map((value) => value.trim()),
        distinctUntilChanged()
      )
      .subscribe((value) => {
        if (value.length > 0) {
          this.searchValueChanged.emit(value);

          this.showCancelBtn = true;
        }
      });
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
