import { Injectable } from '@angular/core';

@Injectable()
export class NavigationConfig {
  isDevelopment: boolean;
  mcaaPageRoute?: string;
  mcaaPageReloadRoute?: string;
}
