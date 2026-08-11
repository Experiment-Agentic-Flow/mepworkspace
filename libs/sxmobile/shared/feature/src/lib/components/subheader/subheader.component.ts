import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';
import { PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'mep-subheader',
  templateUrl: './subheader.component.html',
  styleUrl: './subheader.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SubheaderComponent implements OnInit, OnChanges {
  @Input() data: ProcurementProject | PurchaseList | PresetList | undefined;
  @Input() displayInfoContainer: boolean = true;
  @Input() displaySearchInput: boolean;
  @Input() displaySearchCancelButton: boolean;
  @Input() displayInfoButton: boolean = true;
  @Input() displayBackArrowButton: boolean = true;
  @Input() nameProperty: string | undefined;
  @Input() subheaderTitle: string;
  @Input() navigateDestination: string = '..';
  @Input() searchString: string = '';
  @Input() placeholderText: string = 'Quick search products & materials';
  @Output() infoBtnClick = new EventEmitter<boolean>();
  @Output() cancelBtnClick = new EventEmitter<boolean>();
  @Output() searchValueChanged: EventEmitter<string> = new EventEmitter<string>();
  @Input() resetSearchField: boolean;

  @ViewChild('searchInput') searchInput: ElementRef;

  searchControl = new FormControl('');
  showCancelBtn: boolean;

  constructor(private readonly router: Router) {}

  get infoName(): string {
    return this.data && this.nameProperty ? this.data[this.nameProperty] : this.subheaderTitle;
  }

  ngOnInit() {
    if (this.searchString) {
      this.searchControl.patchValue(this.searchString);
      this.showCancelBtn = true;
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.resetSearchField?.currentValue) {
      this.searchControl.patchValue('');
      this.showCancelBtn = false;
    }
  }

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
    this.cancelBtnClick.emit(true);
  }
}
