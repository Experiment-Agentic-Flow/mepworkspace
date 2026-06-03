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
  @Output() cancelled = new EventEmitter<void>();
  @Output() confirmed = new EventEmitter<{ name: string; type: PropertyType }>();

  readonly PropertyType = PropertyType;

  propertyNameControl = new FormControl('', [Validators.required]);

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
    this.confirmed.emit({
      name: this.propertyNameControl.value!.trim(),
      type: this.selectedType,
    });
  }
}
