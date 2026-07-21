import { Injectable } from '@angular/core';

@Injectable()
export class CableDataAccessConfig {
  production!: boolean;
  cableLogic_URI!: string;
}
