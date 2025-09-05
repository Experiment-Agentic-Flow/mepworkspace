import { Component } from '@angular/core';
import { SwitcherComponent } from '../switcher/switcher.component';

@Component({
    selector: 'mep-sort-button',
    templateUrl: './sort-button.component.html',
    styleUrl: './sort-button.component.scss',
    standalone: false
})
export class SortButtonComponent extends SwitcherComponent {}
