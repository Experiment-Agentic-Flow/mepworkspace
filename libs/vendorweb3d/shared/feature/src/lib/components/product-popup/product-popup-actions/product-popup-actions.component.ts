import { Component, Output, EventEmitter, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-product-popup-actions',
  templateUrl: './product-popup-actions.component.html',
  styleUrl: './product-popup-actions.component.scss',
  standalone: false
})
export class ProductPopupActionsComponent implements OnInit {
  @Input() hasExtendedAccess: boolean;
  @Input() downloading: boolean;
  @Output() add: EventEmitter<void> = new EventEmitter<void>();
  @Output() download: EventEmitter<void> = new EventEmitter<void>();

  icon: string;

  ngOnInit(): void {
    this.icon = this.hasExtendedAccess
      ? '/assets/images/icons/list-alt-add-24.svg'
      : '/assets/images/icons/icon-need-sing-in.svg';
  }

  addToDownloadList(): void {
    this.add.emit();
  }

  downloadFiles(): void {
    this.download.emit();
  }
}
