import { Component, NgModule } from '@angular/core';
export { createColumnOptions } from '../lib/components/mep-grid/options/column-options';
export { createGridOptions } from '../lib/components/mep-grid/options/grid-options';
export { createCustomLoad, createCustomSave } from '../lib/utils/state-storing-helpers';

@Component({
  selector: 'mep-grid',
  template: '',
  standalone: false,
})
export class MEPGridComponent {}

@NgModule({ declarations: [MEPGridComponent] })
export class SharedUserInterfaceMepGridModule {}
