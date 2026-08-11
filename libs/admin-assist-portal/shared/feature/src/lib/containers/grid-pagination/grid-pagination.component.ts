import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-grid-pagination',
  templateUrl: './grid-pagination.component.html',
  styleUrl: './grid-pagination.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GridPaginationComponent {
  @Input() totalPages: number = 0;
  @Input() totalItems: number = 0;
  @Input() currentPage: number;
  @Input() currentPageSize: number;

  @Output() paginationChangeEvent = new EventEmitter();

  allowedPageSizes: any[] = [
    { label: '25', value: '25' },
    { label: '50', value: '50' },
    { label: '100', value: '100' },
  ];
  readonly translationBaseSelector = 'shared.gridPagination';

  constructor() {}

  onPageChange(event: any) {
    this.currentPage = event.detail.newPage;

    this.paginationChangeEvent.emit({
      currentPage: this.currentPage,
      currentPageSize: this.currentPageSize,
    });
  }

  onInputChange(event: any) {
    this.currentPageSize = Number(event.target.value);

    if (this.currentPageSize >= this.totalItems) {
      this.currentPage = 1;
    }

    this.paginationChangeEvent.emit({
      currentPage: this.currentPage,
      currentPageSize: this.currentPageSize,
    });
  }

  updatePaginationInfo() {
    if (this.totalItems !== 0 && this.totalPages !== 0) {
      let startItem = (this.currentPage - 1) * this.currentPageSize + 1;
      let endItem = Math.min(this.currentPage * this.currentPageSize, this.totalItems);

      return `${startItem}-${endItem}/ ${this.totalItems}`;
    } else {
      return `0/ 0`;
    }
  }
}
