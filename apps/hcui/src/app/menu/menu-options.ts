import { Injectable } from '@angular/core';
import { Menu } from './menu';
@Injectable({
  providedIn: 'root',
})
export class MenuOptions {
  constructor() {}
  menuTop: Menu[];
  menuBottom: Menu[];
  noMenuMessage :string;
}
