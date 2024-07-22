import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';

import { CountLengthCellTemplateComponent } from './count-length-cell-template.component';
import { Component, Pipe, PipeTransform } from '@angular/core';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import { TypicalItemsGridExtensionMethods } from '../../configuration/typical-items-grid-extension-methods';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-count-length-cell-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied">
    </mep-count-length-cell-template>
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

describe('CountLengthCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CountLengthCellTemplateComponent,
        TranslocoLocaleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
            }
          }),
          DxDataGridModule, DxTooltipModule
      ],
      declarations: [
        DxTemplateTestDoubleDirective,
        WrapperComponent,
        TranslocoDecimalStub,
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // it('should display the cellText', fakeAsync(() => {
  //   const fixture = TestBed.createComponent(WrapperComponent);
  //   const component = fixture.componentInstance;
  //   const dataSourceRow = {};
  //   component.dataSource = [dataSourceRow];
  //   component.columns = [
  //     {
  //       dataField: 'count',
  //       name: 'count',
  //       cellTemplate: 'countLengthTemplate',
  //     },
  //   ];

  //   const cellLookupData = { cellText: 12 };
  //   fixture.componentInstance.extensionMethods = <TypicalItemsGridExtensionMethods>{
  //     lengthAndCountCellLookupData: () => cellLookupData,
  //   };

  //   fixture.detectChanges();
  //   tick(100);
  //   fixture.detectChanges();

  //   const cellText = fixture.debugElement.nativeElement.querySelector('#cellText') as HTMLElement;
  //   expect(cellText.innerText).toEqual('12');
  // }));
});
