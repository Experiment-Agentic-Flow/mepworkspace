import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'twineworkspace-spinner',
  templateUrl: './spinner.component.html',
  styleUrls: ['./spinner.component.scss'],
})
export class SpinnerComponent implements OnInit {
  @Input() loading = false;
  constructor() {}

  ngOnInit() {}
}
