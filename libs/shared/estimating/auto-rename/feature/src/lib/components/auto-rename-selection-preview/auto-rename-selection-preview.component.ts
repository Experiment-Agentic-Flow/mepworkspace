import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-auto-rename-selection-preview',
  templateUrl: './auto-rename-selection-preview.component.html',
  styleUrls: ['./auto-rename-selection-preview.component.scss'],
})
export class AutoRenameSelectionPreviewComponent {
  @Input() title: string;
  @Input() description: string;
  @Input() tooltip: string;
  @Input() isSnapshotAreaSelected:boolean;

  @Output() selectSnapshotArea = new EventEmitter();
  
  constructor() {}

  ngOnInit(): void {}

  onSelectSnapshotBoxArea()
  {
    this.selectSnapshotArea.emit();
  }
}
