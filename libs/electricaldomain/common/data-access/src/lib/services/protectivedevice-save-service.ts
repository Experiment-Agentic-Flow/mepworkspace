import { Injectable, EventEmitter } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ProtectivedeviceSaveService {
  saveProtectionEvent = new EventEmitter<void>();

  emitSaveProtectionEvent() {
    this.saveProtectionEvent.emit();
  }
}
