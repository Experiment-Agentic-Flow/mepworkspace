import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component } from '@angular/core';
import { DxDataGridModule } from 'devextreme-angular';
import { StatusLookupCellTemplateComponent } from './status-cell-lookup-template.component';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-status-cell-lookup-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied"></mep-status-cell-lookup-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
}

describe('StatusLookupCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxDataGridModule],
      declarations: [StatusLookupCellTemplateComponent, WrapperComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
