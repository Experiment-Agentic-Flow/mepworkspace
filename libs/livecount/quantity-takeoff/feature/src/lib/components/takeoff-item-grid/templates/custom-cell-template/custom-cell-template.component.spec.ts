import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomCellTemplateComponent } from './custom-cell-template.component';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { DxDataGridModule } from 'devextreme-angular';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-custom-cell-template [extensionMethods]="extensionMethods"></mep-custom-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
}

describe('CustomCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxDataGridModule],
      declarations: [CustomCellTemplateComponent, WrapperComponent],
      providers: [provideZoneChangeDetection()],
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
