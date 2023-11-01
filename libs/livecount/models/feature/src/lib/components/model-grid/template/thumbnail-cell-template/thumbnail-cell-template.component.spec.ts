import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { ThumbnailCellTemplateComponent } from './thumbnail-cell-template.component';
import { DxDataGridModule,DxTemplateModule } from 'devextreme-angular';
import { Component, Pipe, PipeTransform } from '@angular/core';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-thumbnail-cell-template> </mep-thumbnail-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
}

@Pipe({ name: 'transloco' })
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
      imports: [DxDataGridModule,DxTemplateModule],
      declarations: [
        ThumbnailCellTemplateComponent,
        TranslocoStub,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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
