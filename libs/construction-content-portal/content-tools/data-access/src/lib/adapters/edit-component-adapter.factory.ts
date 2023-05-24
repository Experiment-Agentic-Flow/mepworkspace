import { Injectable } from '@angular/core';
import { EditComponentService } from '../services/edit-component.service';
import { EditComponentAdapter } from './edit-component.adapter';

@Injectable({ providedIn: 'root' })
export class EditComponentAdapterFactory {
  constructor(private editComponentService: EditComponentService) {}

  createAdapter() {
    const adapter = new EditComponentAdapter(this.editComponentService);
    return adapter;
  }
}
