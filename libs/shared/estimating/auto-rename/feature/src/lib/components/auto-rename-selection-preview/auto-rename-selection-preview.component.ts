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
  @Output() editSelectionClicked = new EventEmitter();

  readonly ACTIVE_SELECTION_BOX_IMAGE = '/assets/estimation/images/auto-rename-selection-box-active.svg';
  readonly NON_ACTIVE_SELECTION_BOX_IMAGE = '/assets/estimation/images/auto-rename-selection-box.svg';

  constructor() {}

  ngOnInit(): void {}

  onSelectSnapshotBoxArea() {
    this.snapshotAreaSelected.emit();
  }

  onEditSelectionClicked() {
    this.editSelectionClicked.emit();
  }
}
