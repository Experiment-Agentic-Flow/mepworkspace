import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-auto-rename-drawings-selection',
  templateUrl: './auto-rename-drawings-selection.component.html',
  styleUrls: ['./auto-rename-drawings-selection.component.scss'],
})
export class AutoRenameDrawingsSelectionComponent {
  @Input() title: string;
  @Input() description: string;
  @Input() tooltip: string;

  constructor() {}

  ngOnInit(): void {}
}