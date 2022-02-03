import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Component } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { ReplaceSizeCellTemplateComponent } from './replace-size-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-replace-size-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-replace-size-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('ReplaceSizeCellTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DxDataGridModule, DxTemplateModule, NgSelectModule, FormsModule],
      declarations: [ReplaceSizeCellTemplateComponent, WrapperComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display sizeString property when multiple sizes are not available', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      id: '1234',
      size: 'size',
      sizeString: 'size 1/2s',
    };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'size',
        cellTemplate: 'replaceSizeCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('#replaceSizeCellTemplate') as HTMLDivElement;

    expect(cellTemplate.innerText).toEqual(dataSourceRow.sizeString);
    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0'); //rowIndex
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual(dataSourceRow.size);
  }));

  it('should display ngSelect when multiple sizes are available', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      id: '1234',
      size: 'size',
      sizeString: undefined,
    };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'size',
        cellTemplate: 'replaceSizeCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const ngSelect = fixture.debugElement.nativeElement.querySelector('#sizeSelect');

    expect(ngSelect).toBeDefined();
  }));
});
