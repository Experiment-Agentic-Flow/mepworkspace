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

  setFilterTakeoffIds(takeoffIds: string[]): void {
    this.filterTakeoffIds = takeoffIds;
  }

  setOrClearFilterTakeoffIds(takeoffIds: string[]): void {
    const filterTakeoffIds = takeoffIds || [];
    const zeroTakeoffIds = filterTakeoffIds.length === 0;
    // handle Accubid no filter takeoffId or empty takeoffId
    const oneEmptyTakeoffId = filterTakeoffIds.length === 1 && filterTakeoffIds[0]?.trim().length === 0;

    if (zeroTakeoffIds || oneEmptyTakeoffId) {
      this.clearFilterTakeoffIds();
    } else {
      this.setFilterTakeoffIds(takeoffIds);
    }
  }
}
