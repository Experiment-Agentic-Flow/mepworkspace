import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { CatalogSupplier } from '@hcworkspace/materials-gpt/feedme/model';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule } from 'devextreme-angular';
import { filter, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-supplier-name-popup',
  templateUrl: './supplier-name-popup.component.html',
  styleUrl: './supplier-name-popup.component.scss',
  standalone: true,
  imports: [CommonModule, DxPopupModule, DxSelectBoxModule, DxButtonModule],
})
export class SupplierNamePopupComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  @Input() visible: boolean;
  @Output() closePopup = new EventEmitter<void>();
  @Output() proceed = new EventEmitter<string>();

  catalogSuppliers: CatalogSupplier[] = [];
  selectedSupplierId: string | null;

  constructor(private uploadsFacade: MaterialsGptUploadsFacade) {}

  close(): void {
    this.selectedSupplierId = null;
    this.closePopup.emit();
  }

  ngOnInit(): void {
    this.uploadsFacade.catalogSuppliers$
      .pipe(
        takeUntil(this.unsubscribe$),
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
