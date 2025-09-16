import { Injectable, inject } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { UserEstimateLastOpenedMap } from '@hcworkspace/hcui/estimates/model';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';

/**
 * Service to manage the storage of the last time an estimate was opened by a user
 */
@Injectable({
  providedIn: 'root'
})
export class EstimateLastOpenedService {
  private readonly authenticateApi = inject(AuthenticateApi);

  // Single storage key for estimates last opened tracking
  private readonly ESTIMATES_LAST_OPENED_STORAGE_KEY = 'hcui-estimates-last-opened';

  /**
   * Updates the local storage with the timestamp when an estimate was last opened
   * @param estimateId The ID of the estimate being opened
   */
  public updateEstimateLastOpened(estimateId: string): void {
    const userId = this.authenticateApi.userId();
    const storageData = localStorage.getItem(this.ESTIMATES_LAST_OPENED_STORAGE_KEY);

    let lastOpenedMap: UserEstimateLastOpenedMap = {};

    if (storageData) {
      try {
        lastOpenedMap = JSON.parse(storageData);
      } catch (error) {
        console.error(`Failed to parse estimate last opened data`, error);
      }
    }

    // Initialize user array if it doesn't exist
    if (!lastOpenedMap[userId]) {
      lastOpenedMap[userId] = [];
    }

    // Find if estimate already exists in the array
    const existingIndex = lastOpenedMap[userId].findIndex(item => item.estimateId === estimateId);

    if (existingIndex >= 0) {
      // Update existing record
      lastOpenedMap[userId][existingIndex].lastOpenedTimestamp = new Date();
    } else {
      // Add new record
      lastOpenedMap[userId].push({
        estimateId,
        lastOpenedTimestamp: new Date()
      });
    }

    // Save back to local storage
    localStorage.setItem(this.ESTIMATES_LAST_OPENED_STORAGE_KEY, JSON.stringify(lastOpenedMap));
  }

  /**
   * Gets the last opened estimates for the current user
   * @returns A map of user IDs to their last opened estimates
   */
  public getEstimatesLastOpened(): UserEstimateLastOpenedMap {
    const userId = this.authenticateApi.userId();
    const storageData = localStorage.getItem(this.ESTIMATES_LAST_OPENED_STORAGE_KEY);

    if (storageData) {
      try {
        const lastOpenedMap = JSON.parse(storageData);
        return lastOpenedMap;
      } catch (error) {
        console.error(`Failed to parse estimate last opened data`, error);
      }
    }

    return {};
  }
  
  /**
   * Enriches an array of estimates with their last opened dates for the current user
   * @param estimates Array of estimates to enrich with last opened dates
   * @returns The same array with lastOpenedDate property added to each estimate
   */
  public enrichEstimatesWithLastOpenedDates<T extends { id: string }>(estimates: T[]): T[] {
    const estimateLastOpenedMap = this.getEstimatesLastOpened();
    const userId = this.authenticateApi.userId();
    const userLastOpenedEstimates = estimateLastOpenedMap[userId] || [];
    
    // Add last opened date to each estimate
    return estimates.map(estimate => {
      const lastOpenedInfo = userLastOpenedEstimates.find(item => item.estimateId === estimate.id);
      return {
        ...estimate,
        lastOpenedDate: lastOpenedInfo ? lastOpenedInfo.lastOpenedTimestamp : null
      };
    });
  }
}
