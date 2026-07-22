import { Injectable } from '@angular/core';

@Injectable()
export class LoadDataAccessConfig {
  production!: boolean;
  loadLogic_URI!: string;
}
