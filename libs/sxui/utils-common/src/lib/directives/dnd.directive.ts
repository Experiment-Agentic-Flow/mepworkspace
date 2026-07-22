import { Directive, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Directive({
  selector: '[mepDragDrop]',
  standalone: false,
})
export class DndDirective {
  @Output() emitFiles: EventEmitter<any> = new EventEmitter();
  @Input() files = [];

  constructor() {}

  @HostListener('dragover', ['$event']) public onDragOver(evt: any) {
    evt.preventDefault();
    evt.stopPropagation();
  }

  @HostListener('dragleave', ['$event']) public onDragLeave(evt: any) {
    evt.preventDefault();
    evt.stopPropagation();
  }

  @HostListener('drop', ['$event']) public onDrop(evt: any) {
    const file = evt.dataTransfer.files[0];
    this.files.push(file);

    if (this.files.length > 0) {
      this.emitFiles.emit(this.files);
    }

    evt.preventDefault();
    evt.stopPropagation();
  }
}
