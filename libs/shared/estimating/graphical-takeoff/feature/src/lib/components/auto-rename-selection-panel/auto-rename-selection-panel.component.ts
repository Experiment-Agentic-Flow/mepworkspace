import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-auto-rename-selection-panel',
  templateUrl: './auto-rename-selection-panel.component.html',
  styleUrls: ['./auto-rename-selection-panel.component.scss'],
})
export class AutoRenameSelectionPanelComponent {
  @Input() title: string;
  @Input() description: string;
  @Input() tooltip: string;

  constructor() {}

  ngOnInit(): void {}
}
