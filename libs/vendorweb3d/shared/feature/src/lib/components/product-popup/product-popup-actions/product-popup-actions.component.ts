import { Component, Output, EventEmitter, OnInit } from '@angular/core';

@Component({
  selector: 'mep-product-popup-actions',
  templateUrl: './product-popup-actions.component.html',
  styleUrl: './product-popup-actions.component.scss',
})
export class ProductPopupActionsComponent implements OnInit {
  @Output() add: EventEmitter<void> = new EventEmitter<void>();
  @Output() download: EventEmitter<void> = new EventEmitter<void>();

  signIn = false;
  downloading = false;
  icon: string;

  ngOnInit(): void {
    this.icon = this.signIn ? '/assets/images/icons/list-alt-add-24.svg' : '/assets/images/icons/icon-need-sing-in.svg';
  }

  addToDownloadList(): void {
    this.add.emit();
  }

  downloadFiles(): void {
    this.download.emit();
  }
}
