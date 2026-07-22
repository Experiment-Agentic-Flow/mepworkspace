import { Injectable, EventEmitter } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ChipPanelService {
  chipAdded = new EventEmitter<{ panelId: string; vm: any }>();
  doneAdding = new EventEmitter<string>();
  chipRemoved = new EventEmitter<{ panelId: string; dataId: string }>();
  chipRenamed = new EventEmitter<{ panelId: string; dataId: string; newName: string }>();
}
