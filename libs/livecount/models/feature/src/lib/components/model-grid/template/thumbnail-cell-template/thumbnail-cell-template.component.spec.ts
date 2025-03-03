import { Component, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { ThumbnailCellTemplateComponent } from './thumbnail-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-thumbnail-cell-template> </mep-thumbnail-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
}

@Pipe({
  name: 'transloco',
  standalone: false
})
class TranslocoStub implements PipeTransform {
  transform(value: any, ...args: any[]) {
    return value;
  }
}

describe('ThumbnailCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MockModule(DxDataGridModule), MockModule(DxTemplateModule)],
      declarations: [ThumbnailCellTemplateComponent, TranslocoStub, DxTemplateTestDoubleDirective, WrapperComponent],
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
