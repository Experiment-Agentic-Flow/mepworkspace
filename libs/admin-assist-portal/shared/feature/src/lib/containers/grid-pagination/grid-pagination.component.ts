import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
  selector: 'mep-grid-pagination',
  templateUrl: './grid-pagination.component.html',
  styleUrl: './grid-pagination.component.scss',
  standalone: false
})
export class GridPaginationComponent {
    @Input() totalPages: number = 0;
    @Input() totalItems: number = 0;

    @Output() pageChangeEvent = new EventEmitter();
    @Output() pageSizeChangeEvent = new EventEmitter();

    currentPage: number = 1;
    currentPageSize: number = 25;
    allowedPageSizes: any[] = [
        { label: '25', value: 25 },
        { label: '50', value: 50 },
        { label: '100', value: 100 }
    ];
    readonly translationBaseSelector = 'shared.gridPagination';
    
    constructor() {}

    onPageChange(event: any) {
        this.currentPage = event.detail.newPage;
        this.pageChangeEvent.emit(event);
    }

    onInputChange(event: any) {
        this.currentPageSize = Number(event.target.value);
        this.pageSizeChangeEvent.emit(this.currentPageSize);
    }

    updatePaginationInfo() {
        let startItem = (this.currentPage - 1) * this.currentPageSize + 1;
        let endItem = Math.min(
          this.currentPage * this.currentPageSize,
          this.totalItems
        );

        return `${startItem}-${endItem}/ ${this.totalItems}`;
    }
}