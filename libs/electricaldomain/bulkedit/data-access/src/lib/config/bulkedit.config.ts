import { Injectable } from '@angular/core';

@Injectable()
export class BulkEditDataAccessConfig {
  production!: boolean;
  cableLogic_URI!: string;
}
