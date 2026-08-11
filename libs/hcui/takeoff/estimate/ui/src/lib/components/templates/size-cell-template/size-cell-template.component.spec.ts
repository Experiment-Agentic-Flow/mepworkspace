import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { SizeCellTemplateComponent } from './size-cell-template.component';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();
@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="sizes" caption="Size" cellTemplate="sizeCellTemplate"></dxi-data-grid-column>
    <mep-size-cell-template></mep-size-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      sizes: ['1', '2', '3'],
      sizeString: '1x2x3',
    },
  ];
}

describe('SizeViewTemplateComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [SizeCellTemplateComponent, WrapperComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display sizeString value', () => {
    jest.useFakeTimers();
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    jest.advanceTimersByTime(100);
    const sizeCell = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(sizeCell.innerHTML).toEqual(' 1x2x3 ');
    jest.useRealTimers();
  });

  it('should show tooltip for size cell', () => {
    jest.useFakeTimers();
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    jest.advanceTimersByTime(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.title).toEqual('1x2x3');
    jest.useRealTimers();
  });
});
