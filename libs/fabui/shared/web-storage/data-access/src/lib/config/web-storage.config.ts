import { Injectable } from '@angular/core';

@Injectable()
export class WebStorageDataAccessConfig {
  keyPrefix: string = 'fabui';
  tenantId: string | null = null;
  userId: string | null = null;
}