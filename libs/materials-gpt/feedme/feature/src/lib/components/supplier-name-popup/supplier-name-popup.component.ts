import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { CatalogSupplier } from '@hcworkspace/materials-gpt/feedme/model';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule } from 'devextreme-angular';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-supplier-name-popup',
  templateUrl: './supplier-name-popup.component.html',
  styleUrl: './supplier-name-popup.component.scss',
  standalone: true,
  imports: [CommonModule, DxPopupModule, DxSelectBoxModule, DxButtonModule],
})
export class SupplierNamePopupComponent implements OnInit {
  @Input() visible: boolean;
  @Output() closePopup = new EventEmitter<void>();
  @Output() proceed = new EventEmitter<string>();

  catalogSuppliers: CatalogSupplier[] = [];
  selectedSupplierId: string | null;

  constructor(
    private uploadsFacade: MaterialsGptUploadsFacade,
    private destroyRef: DestroyRef
  ) {}

  close(): void {
    this.selectedSupplierId = null;
    this.closePopup.emit();
  }

  ngOnInit(): void {
    this.uploadsFacade.catalogSuppliers$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((files) => !!files.items.length)
      )
      .subscribe((catalogSuppliers) => {
        this.catalogSuppliers = catalogSuppliers.items;
      });
  }

  applySupplierName(): void {
    if (this.selectedSupplierId) {
      this.proceed.emit(this.selectedSupplierId);
      this.selectedSupplierId = null;
    }
  }
}
