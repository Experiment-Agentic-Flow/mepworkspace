import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { AssemblyItemFrequencyCellTemplateComponent } from './assembly-item-frequency-template.component';
import { validateDevExtremeLicense } from 'devextreme-validator'; 

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="frequency" caption="Frequency" cellTemplate="itemFrequencyCellTemplate"></dxi-column>
    <mep-assembly-item-frequency-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-assembly-item-frequency-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      frequency: 1.12,
      frequencyManuallyChanged: false,
    },
  ];
}

describe('AssemblyItemFrequencyCellTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [WrapperComponent, AssemblyItemFrequencyCellTemplateComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should bold cell text if frequency value is manually changed', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.dataSource[0].frequency = 1;
    fixture.componentInstance.dataSource[0].frequencyManuallyChanged = true;
    fixture.detectChanges();
    tick(100);

    const frequnecyCell = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(frequnecyCell.classList).toContain('cell-value-manually-changed');
  }));

  it('should show frequency in frequency cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const frequnecyCell = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(frequnecyCell.innerText).toEqual('1.12');
  }));

  it('should show tooltip for frequency cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const frequnecyCell = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(frequnecyCell.title).toEqual('1.12');
  }));
});
