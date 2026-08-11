import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { AssemblyItemQuantityCellTemplateComponent } from './assembly-item-quantity-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="quantity" caption="Quantity" cellTemplate="itemQuantityCellTemplate">
    </dxi-data-grid-column>
    <mep-assembly-quantity-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-assembly-quantity-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      quantity: 1.12,
      quantityManuallyChanged: false,
    },
  ];
}

describe('AssemblyItemQuantityCellTemplateComponent', () => {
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
      declarations: [WrapperComponent, AssemblyItemQuantityCellTemplateComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should bold cell text if quantity value is manually changed', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.dataSource[0].quantity = 1;
    fixture.componentInstance.dataSource[0].quantityManuallyChanged = true;
    fixture.detectChanges();
    tick(100);

    const quantityCell = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(quantityCell.classList).toContain('cell-value-manually-changed');
  }));

  it('should show quantity in quantity cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const quantityCell = fixture.nativeElement.querySelector('.dx-template-wrapper');

    expect(quantityCell.innerHTML).toEqual(' 1.12 ');
  }));

  it('should show tooltip for quantity cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const quantityCell = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(quantityCell.title).toEqual('1.12');
  }));
});
