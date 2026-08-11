import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-unable-to-edit-assembly-pop-up',
  templateUrl: './unable-to-edit-assembly-pop-up.component.html',
  styleUrls: ['./unable-to-edit-assembly-pop-up.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UnableToEditAssemblyPopup implements OnInit {
  @Input() visible: boolean;
  @Output() closed = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}

  onClose() {
    this.closed.emit();
  }
}
