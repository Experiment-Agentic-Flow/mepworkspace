import { Injectable } from '@angular/core';
import { AltItemsService } from '../services/alt-items.service';
import { AltItemsAdapter } from './alt-items.adapter';

@Injectable({ providedIn: 'root' })
export class AltItemsAdapterFactory {
  constructor(private altItemsService: AltItemsService) {}

  createAdapter() {
    const adapter = new AltItemsAdapter(this.altItemsService);
    return adapter;
  }
}
