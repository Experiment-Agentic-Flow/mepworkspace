import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { async, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule, DxDataGridTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { MEPGridOptionsDirective } from './mep-grid-options.directive';

@Component({
    template: `
      <dx-data-grid [mepGridOptions]="gridOptions"></dx-data-grid>
    `
})
class WrapperComponent {
    gridOptions;
}
describe('MEPGridOptionsDirective', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule
      ],
      declarations: [
        WrapperComponent,
        MEPGridOptionsDirective,
      ],
    })
    .compileComponents();
  }));

  it('should set the grid option for the dx data grid', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.gridOptions = {};
    const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).componentInstance as DxDataGridTestDoubleComponent;
    dxGrid.instance.option = jasmine.createSpy('option');
    fixture.detectChanges();
    
    expect(dxGrid.instance.option).toHaveBeenCalledWith({});
  });
});
