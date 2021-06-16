import { Component } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';

import { SizeCellTemplateComponent } from './size-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="sizes" caption="Size" cellTemplate="sizeCellTemplate"></dxi-column>
    <mep-size-cell-template
    ></mep-size-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      sizes: ["1","2","3"],
      sizeString:"1x2x3"
    },
  ];
}

describe('SizeViewTemplateComponent', () => {
  let component: SizeCellTemplateComponent;
  let fixture: ComponentFixture<SizeCellTemplateComponent>;

  beforeEach(waitForAsync( () => {
     TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [ SizeCellTemplateComponent,WrapperComponent ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
  it('should display sizeString value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);
    const sizeCell = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(sizeCell.innerText).toEqual('1x2x3');
  }));
  it('should show tooltip for size cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.title).toEqual('1x2x3');
  }));
});
