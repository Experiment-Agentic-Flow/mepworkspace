import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomCellTemplateComponent } from './custom-cell-template.component';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component } from '@angular/core';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-custom-cell-template
      [extensionMethods]="extensionMethods"
    ></mep-custom-cell-template>
  </dx-data-grid>`,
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
      declarations: [
        CustomCellTemplateComponent,
        WrapperComponent,
      ],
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
