import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'mep-add-custom-property',
  templateUrl: './add-custom-property.component.html',
  styleUrls: ['./add-custom-property.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCustomPropertyComponent implements AfterViewInit {
  @ViewChild('nameInput') nameInput!: ElementRef<HTMLInputElement>;
  @Output() cancelled = new EventEmitter<void>();
  @Output() confirmed = new EventEmitter<{ name: string; type: number }>();

  dropdownOpen = false;
  propertyNameControl = new FormControl('', [Validators.required]);

  // We don't restrict user to add ',' as new approach of saving custom property. as of now commenting out below code, if we want to restrict in future 
  // preventComma(e: KeyboardEvent): void {
  //   if (e.key === ',') e.preventDefault();
  // }

  ngAfterViewInit(): void {
    this.nameInput.nativeElement.focus();
  }

  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
  }

  typeOptions = [{ key: 'descriptive' }, { key: 'area' }, { key: 'count' }, { key: 'length' }, { key: 'volume' }];

  selectedOption = this.typeOptions[0];

  closeDropdown(): void {
    this.dropdownOpen = false;
  }

  selectType(option: { key: string }): void {
    this.selectedOption = option;
    this.dropdownOpen = false;
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  onConfirm(): void {
    this.confirmed.emit({
      name: this.propertyNameControl.value!.trim(),
      type: this.typeOptions.indexOf(this.selectedOption),
    });
  }
}
