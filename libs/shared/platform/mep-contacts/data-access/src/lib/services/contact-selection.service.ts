import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { ContactsFacade } from '../+state/contacts.facade';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';

/**
 * Service to manage the coordination between contacts panel and grid cell dropdowns
 * This centralizes the logic for maintaining context when switching between panel and dropdown
 */
@Injectable({
  providedIn: 'root'
})
export class ContactSelectionService {
  // Event emitter for when a contact is saved from the panel
  private contactSaved = new Subject<Contact>();
  contactSaved$ = this.contactSaved.asObservable();
  
  // Event emitter for when the contact panel is closed
  private panelClosed = new Subject<void>();
  panelClosed$ = this.panelClosed.asObservable();
  
  // Store active cell information to reopen the correct dropdown
  private _currentCellInfo = new BehaviorSubject<any>(null);
  currentCellInfo$ = this._currentCellInfo.asObservable();

  constructor(private contactsFacade: ContactsFacade) { }

  /**
   * Called when a contact is saved from the panel
   * @param contact The contact that was saved
   * @param cellInfo Optional cell information to target a specific dropdown
   */
  saveContact(contact: Contact, cellInfo?: any): void {
    this.contactSaved.next(contact);
  }

  /**
   * Called when the contacts panel is closed
   * @param cellInfo Optional cell information to target a specific dropdown
   */
  closeContactsPanel(cellInfo?: any): void {
    this.panelClosed.next();
  }

  /**
   * Set the current active cell information for context when returning to grid
   * @param cellInfo The cell information from the grid
   */
  setCurrentCellInfo(cellInfo: any): void {
    this._currentCellInfo.next(cellInfo);
  }

  /**
   * Clear the current cell information
   */
  clearCurrentCellInfo(): void {
    this._currentCellInfo.next(null);
  }
  
  /**
   * Get the current cell info value
   */
  getCurrentCellInfo(): any {
    return this._currentCellInfo.getValue();
  }
}
