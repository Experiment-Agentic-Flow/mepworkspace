import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";

@Component({
  selector: 'mep-info-modal',
  templateUrl: './info-modal.component.html',
  styleUrl: './info-modal.component.scss',
  standalone: false
})
export class InfoModalComponent implements OnInit {
  @Input() width: string = '475';
  @Input() title: string = 'Default Title';
  @Input() subtitle: string = 'Default Subtitle';
  @Input() primaryBtnText: string = 'Submit';
  @Input() secondaryBtnText: string = 'Cancel';
  @Input() openModalEvent:EventEmitter<void> = new EventEmitter();

  @Output() submitEvent = new EventEmitter();
  @Output() cancelEvent = new EventEmitter();

  @ViewChild('modal') private modalElement!: ElementRef;

  constructor() {}

  ngOnInit(): void{
    this.openModalEvent.subscribe(async () => {
      await (this.modalElement.nativeElement as any).componentOnReady();
      document.querySelector<HTMLDialogElement>('#infoModal')?.showModal();
    });
  }

  primaryBtnClick() {
    this.submitEvent.emit();
    document.querySelector<HTMLDialogElement>('#infoModal')?.close();
  }

  secondaryBtnClick() {
    this.cancelEvent.emit();
    document.querySelector<HTMLDialogElement>('#infoModal')?.close();
  }
}
