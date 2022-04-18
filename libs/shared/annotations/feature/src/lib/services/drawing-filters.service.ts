import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DrawingFiltersService {
  private filterTakeoffIds: string[] = null;

  constructor() {}

  appendTakeoffIdsToFilter(takeoffIds: string[]): void {
    const filterTakeoffIds = this.getFilterTakeoffIds() || [];

    if (filterTakeoffIds.length > 0 && Array.isArray(takeoffIds) && takeoffIds.length > 0) {
      const newFilterTakeoffIds: string[] = Array.from(new Set(filterTakeoffIds.concat(takeoffIds)));

      this.setOrClearFilterTakeoffIds(newFilterTakeoffIds);
    }
  }

  clearFilterTakeoffIds(): void {
    this.filterTakeoffIds = null;
  }

  getFilterTakeoffIds(): string[] {
    return this.filterTakeoffIds;
  }

  setOrClearFilterTakeoffIds(takeoffIds: string[]): boolean {
    let clearFilter = false;
    const filterTakeoffIds = takeoffIds || [];

    if (filterTakeoffIds.length === 0) {
      clearFilter = true;
    } else if (filterTakeoffIds.length === 1) {
      const takeoffId = filterTakeoffIds[0] || '';

      // handle Accubid no filter takeoffId or empty takeoffId
      if (takeoffId.trim().length === 0) {
        clearFilter = true;
      }
    }

    if (clearFilter) {
      this.clearFilterTakeoffIds();
      return false;
    }

    this.setFilterTakeoffIds(takeoffIds);

    return true;
  }

  setFilterTakeoffIds(takeoffIds: string[]): void {
    this.filterTakeoffIds = takeoffIds;
  }
}
