import { Component, OnInit } from "@angular/core";

@Component({
  selector: 'mep-column-chooser',
  templateUrl: './column-chooser.modal.html',
  styleUrls: ['./column-chooser.modal.scss'],
  standalone: false
})
export class ColumnChooserComponent implements OnInit {
  readonly translationBaseSelector = 'columnChooser';

  isOpen: boolean = false;

  ngOnInit(): void {
    this.isOpen = true;
  }

  onPanelCloseClicked() {
    this.isOpen = false;
  }

  onCancelButtonClicked() {
    this.isOpen = false;
  }
}