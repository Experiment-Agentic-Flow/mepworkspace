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
  @Input() isSnapshotAreaSelected: boolean;
  @Input() snapshotImageURL: string;

  @Output() snapshotAreaSelected = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}

  onSelectSnapshotBoxArea() {
    if (this.isSnapshotAreaSelected || this.isSnapshotImageSelected) {
      return;
    }

    this.snapshotAreaSelected.emit();
  }

  get isSnapshotImageSelected() {
    return !!this.snapshotImageURL;
  }

  get activePreviewImage(): string {
    if (this.isSnapshotImageSelected) {
      return this.snapshotImageURL;
    }

    return this.isSnapshotAreaSelected
      ? '/assets/estimation/images/auto-rename-selection-box-active.svg'
      : '/assets/estimation/images/auto-rename-selection-box.svg';
  }
}
