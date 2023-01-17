import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-save-overlay-modal',
  templateUrl: './save-overlay-modal.component.html',
  styleUrls: ['./save-overlay-modal.component.scss'],
})
export class SaveOverlayModalComponent implements OnInit {
  @Input() data: any;

  constructor() {}

  ngOnInit() {}
}
