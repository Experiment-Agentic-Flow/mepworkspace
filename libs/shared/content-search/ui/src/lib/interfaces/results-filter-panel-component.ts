import { EventEmitter } from '@angular/core';

export interface IResultsFilterPanelComponent {
  isOpen: boolean;
  close: EventEmitter<any>;
}
