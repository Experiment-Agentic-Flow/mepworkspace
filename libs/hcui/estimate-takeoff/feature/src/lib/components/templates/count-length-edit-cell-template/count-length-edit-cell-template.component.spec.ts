import { Component, Directive, Input, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxTemplateDirective } from 'devextreme-angular';

import { CountLengthEditCellTemplateComponent } from './count-length-edit-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-count-length-edit-cell-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied">
    </mep-count-length-edit-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

@Pipe({ name: 'translocoDecimal' })
class TranslocoDecimalStub implements PipeTransform {
  transform(value: any, ...args: any[]) {
    return value;
  }
}

@Component({ selector: 'svg-icon', template: '' })
class SvgIconComponentStub {}

@Directive({
  selector: '[ngbTooltip]',
})
class MockNgbTooltip {
  @Input() ngbTooltip;
}

describe('CountLengthEditCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        CountLengthEditCellTemplateComponent,
        DxTemplateDirective,
        WrapperComponent,
        TranslocoDecimalStub,
        SvgIconComponentStub,
        MockNgbTooltip,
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
