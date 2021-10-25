import { Injectable } from '@angular/core';
import { Menu } from '@hcworkspace/shared/navigation/model';
@Injectable({
  providedIn: 'root',
})
export class MenuOptions {
  constructor() {}
  menuTop: Menu[];
  menuBottom: Menu[];
  noMenuMessage :string;
}
