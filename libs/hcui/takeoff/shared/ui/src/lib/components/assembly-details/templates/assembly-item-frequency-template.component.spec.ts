import { AssemblyItemFrequencyCellTemplateComponent } from './assembly-item-frequency-template.component';
import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="assemblyItemFrequency"
      caption="AssemblyItemFrequency"
      cellTemplate="assemblyitemfrequencycelltemplate"
    ></dxi-column>
    <mep-assembly-item-frequency-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-assembly-item-frequency-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      assemblyItemFrequency: 1.12,
      assemblyItemFrequencyManuallyChanged: false,
    },
  ];
}
describe('AssemblyItemFrequencyCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [WrapperComponent, AssemblyItemFrequencyCellTemplateComponent],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should bold cell text if assemblyItemFrequency value is manually changed', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.dataSource[0].assemblyItemFrequency = 1;
    fixture.componentInstance.dataSource[0].assemblyItemFrequencyManuallyChanged = true;
    fixture.detectChanges();
    tick(100);

    const quantityCell = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(quantityCell.classList).toContain('cell-value-manually-changed');
  }));

  it('should show assemblyItemFrequency in assemblyItemFrequency cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const quantityCell = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(quantityCell.innerText).toEqual('1.12');
  }));

  it('should show tooltip for assemblyItemFrequency cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const quantityCell = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(quantityCell.title).toEqual('1.12');
  }));
});
