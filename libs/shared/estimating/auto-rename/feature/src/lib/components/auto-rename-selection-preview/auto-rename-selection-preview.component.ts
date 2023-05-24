import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-auto-rename-selection-preview',
  templateUrl: './auto-rename-selection-preview.component.html',
  styleUrls: ['./auto-rename-selection-preview.component.scss'],
})
export class AutoRenameSelectionPreviewComponent {
  @Input() title: string;
  @Input() description: string;
  @Input() tooltip: string;

  constructor() {}

  ngOnInit(): void {}
}