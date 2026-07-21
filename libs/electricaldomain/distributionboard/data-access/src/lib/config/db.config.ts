import { Injectable } from '@angular/core';

@Injectable()
export class DbDataAccessConfig {
  production!: boolean;
  distributionBoardLogic_URI!: string;
}
