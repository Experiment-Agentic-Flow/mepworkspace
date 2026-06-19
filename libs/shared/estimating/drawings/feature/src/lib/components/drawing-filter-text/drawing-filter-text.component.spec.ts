import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { MockService } from 'ng-mocks';
import { DrawingFilterTextComponent } from './drawing-filter-text.component';

describe('DrawingFilterTextComponent', () => {
  let component: DrawingFilterTextComponent;
  let fixture: ComponentFixture<DrawingFilterTextComponent>;
  let drawingsFacade: DrawingsFacade;
  let filterText: WritableSignal<string>;

  beforeEach(async () => {
    jest.resetAllMocks();
    filterText = signal('');
    drawingsFacade = MockService(DrawingsFacade, {
      drawingsListFilterText: filterText,
      setDrawingsListFilterText: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [DrawingFilterTextComponent],
      providers: [{ provide: DrawingsFacade, useValue: drawingsFacade }],
    }).compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingFilterTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should render the current filter text when the facade provides a value', () => {
    filterText.set('plumbing');

    createComponent();

    const input = fixture.debugElement.query(By.css('[data-test-id="drawing-filter-text-input"]'));
    expect(input.nativeElement.value).toBe('plumbing');
  });

  it('should forward the typed text to the facade when the input changes', () => {
    createComponent();
    const input = fixture.debugElement.query(By.css('[data-test-id="drawing-filter-text-input"]'));

    input.nativeElement.value = 'electrical';
    input.nativeElement.dispatchEvent(new Event('input'));

    expect(drawingsFacade.setDrawingsListFilterText).toHaveBeenCalledWith('electrical');
  });
});
