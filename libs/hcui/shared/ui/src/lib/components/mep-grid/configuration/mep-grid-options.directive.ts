import { AfterViewInit, Directive, Input } from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { MEPGridOptions } from '../options/grid-options';

@Directive({
  selector: '[mepGridOptions]'
})
export class MEPGridOptionsDirective implements AfterViewInit {
  @Input('mepGridOptions') options: MEPGridOptions

  constructor(private host: DxDataGridComponent) {
  }

  ngAfterViewInit() {
    this.host.instance.option(this.options);
  }
}