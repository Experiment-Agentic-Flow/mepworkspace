import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';

@Component({
  selector: 'mep-context-filters',
  templateUrl: './context-filters.component.html',
  styleUrls: ['./context-filters.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class ContextFiltersComponent {
  @Output() contextSelected = new EventEmitter<DocumentType | undefined>();
  selectedValue: DocumentType = DocumentType.AllData;

  chips = [
    { label: 'Invoices', value: DocumentType.Invoice },
    { label: 'POs', value: DocumentType.PurchaseOrder },
    { label: 'Quotes', value: DocumentType.Quote },
    { label: 'Catalogs', value: DocumentType.Catalog },
    { label: 'All Data', value: DocumentType.AllData },
  ];

  ngOnInit(): void {
    this.contextSelected.emit(this.selectedValue);
  }

  selectContext(chip: { label: string; value?: DocumentType }): void {
    this.selectedValue = chip.value;
    this.contextSelected.emit(chip.value);
  }
}
