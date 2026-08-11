import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingFullNamePipe } from '../../../pipes/drawing-full-name.pipe';

@Component({
  selector: 'mep-test-host',
  standalone: true,
  imports: [DrawingFullNamePipe],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<div>{{ cell?.data ? (cell.data.numberText | drawingFullName: cell.data.name) : '' }}</div>`,
})
class DummyDrawingFullNameHostComponent {
  cell: any;
}

describe('DrawingFullNameCellTemplateComponent (dummy host)', () => {
  let fixture: ComponentFixture<DummyDrawingFullNameHostComponent>;
  let host: DummyDrawingFullNameHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DummyDrawingFullNameHostComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DummyDrawingFullNameHostComponent);
    host = fixture.componentInstance;
  });

  function setCellData(cell: any) {
    host.cell = cell;
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('div');
  }
  it('should display drawing full name with numberText', () => {
    const div = setCellData({ data: { numberText: 'A-123', name: 'Test Drawing' } });
    expect(div.textContent.trim()).toBe('A-123 - Test Drawing');
  });

  it('should display drawing name if numberText is missing', () => {
    const div = setCellData({ data: { name: 'Test Drawing' } });
    expect(div.textContent.trim()).toBe('Test Drawing');
  });

  it('should display empty string when only numberText is provided', () => {
    const div = setCellData({ data: { numberText: 'A-123' } });
    expect(div.textContent.trim()).toBe('');
  });

  it('should display empty string if drawing is null', () => {
    const div = setCellData({ data: null });
    expect(div.textContent.trim()).toBe('');
  });

  it('should display empty string if data is undefined', () => {
    const div = setCellData(undefined);
    expect(div.textContent.trim()).toBe('');
  });
});
