import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { PropertyType } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-add-custom-property',
  templateUrl: './add-custom-property.component.html',
  styleUrls: ['./add-custom-property.component.scss'],
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule, DxSelectBoxModule, DxTemplateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCustomPropertyComponent implements AfterViewInit {
  @ViewChild('nameInput') nameInput!: ElementRef<HTMLInputElement>;
  @Input() existingCustomFields: string[] = []; 
  @Output() cancelled = new EventEmitter<void>();
  @Output() confirmed = new EventEmitter<{ name: string; type: PropertyType }>();

  readonly PropertyType = PropertyType;
  isDuplicateCustomProperty = signal(false);

  propertyNameControl = new FormControl('', [Validators.required]);

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // Reset duplicate error flag whenever user types in the input field.
    // takeUntilDestroyed ensures the subscription is automatically cleaned up
    // when the component is destroyed to prevent memory leaks.
    this.propertyNameControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.isDuplicateCustomProperty.set(false));
  } 

  typeOptions = [
    { key: PropertyType.StringValue, labelKey: 'descriptive' },
    { key: PropertyType.AreaMeasure, labelKey: 'area' },
    { key: PropertyType.Count, labelKey: 'count' },
    { key: PropertyType.LengthMeasure, labelKey: 'length' },
    { key: PropertyType.VolumeMeasure, labelKey: 'volume' },
  ];

  selectedType: PropertyType = PropertyType.StringValue;

  ngAfterViewInit(): void {
    this.nameInput.nativeElement.focus();
  }

  onTypeChanged(e: { value: PropertyType }): void {
    this.selectedType = e.value;
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  onConfirm(): void {
    // Validate that the custom property name doesn't already exist.
    const customPropertyName = this.propertyNameControl.value!.trim();
    
    // Check for duplicate name in existing active columns.
    if (this.existingCustomFields.some((n) => n === customPropertyName)) {
      this.isDuplicateCustomProperty.set(true);
      return;
    }
    
    // No duplicate found - emit the new custom property to parent.
    this.isDuplicateCustomProperty.set(false);
    this.confirmed.emit({ name: customPropertyName, type: this.selectedType });
  }
}
