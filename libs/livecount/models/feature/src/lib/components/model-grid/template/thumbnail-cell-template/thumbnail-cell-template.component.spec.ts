import { Component, Pipe, PipeTransform, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { DxDataGridComponent, DxTemplateDirective } from 'devextreme-angular';
import { ThumbnailCellTemplateComponent } from './thumbnail-cell-template.component';
import { MockComponent, MockDirective } from 'ng-mocks';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-thumbnail-cell-template> </mep-thumbnail-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
}

@Pipe({
  name: 'transloco',
  standalone: false,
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
      imports: [],
      declarations: [
        ThumbnailCellTemplateComponent,
        TranslocoStub,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
        MockDirective(DxTemplateDirective),
        MockComponent(DxDataGridComponent),
      ],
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
