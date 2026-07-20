import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffCalculatorNewSpreadsheeviewComponent } from './takeoff-calculator-new-spreadsheetview.component';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';

describe('TakeoffCalculatorNewSpreadsheeviewComponent', () => {
  let component: TakeoffCalculatorNewSpreadsheeviewComponent;
  let fixture: ComponentFixture<TakeoffCalculatorNewSpreadsheeviewComponent>;

  const makeItem = (description: string): Partial<EstimateItem> => ({
    description,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TakeoffCalculatorNewSpreadsheeviewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffCalculatorNewSpreadsheeviewComponent);
    component = fixture.componentInstance;
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });

    it('should render the description in the template when estimateItem is set', () => {
      fixture.componentRef.setInput('estimateItem', makeItem('My Estimate Item'));
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      expect(el.textContent).toContain('My Estimate Item');
      expect(component.description()).toBe('My Estimate Item');
    });
  });

  describe('description', () => {
    it('should update description when item is set', () => {
      fixture.componentRef.setInput('estimateItem', makeItem('First Description'));

      expect(component.description()).toBe('First Description');
    });

    it('should update description when item changes', () => {
      fixture.componentRef.setInput('estimateItem', makeItem('First Description'));
      fixture.componentRef.setInput('estimateItem', makeItem('Second Description'));

      expect(component.description()).toBe('Second Description');
    });

    it('should default description to empty string when item is undefined', () => {
      fixture.componentRef.setInput('estimateItem', undefined);

      expect(component.description()).toBe('');
    });

    it('should default description to empty string when item description is null', () => {
      fixture.componentRef.setInput('estimateItem', makeItem(null));

      expect(component.description()).toBe('');
    });
  });

  describe('componentHeight', () => {
    it('should return default 800px when heightWithoutVariables is 0', () => {
      fixture.componentRef.setInput('heightWithoutVariables', 0);
      fixture.componentRef.setInput('containerHeight', 500);
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement.querySelector('.takeoff-calculator-placeholder');
      expect(component.componentHeight).toBe('800px');
      expect(el.style.height).toBe('800px');
    });

    it('should return calculated height when both containerHeight and heightWithoutVariables are set', () => {
      fixture.componentRef.setInput('heightWithoutVariables', 370);
      fixture.componentRef.setInput('containerHeight', 800);
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement.querySelector('.takeoff-calculator-placeholder');
      expect(component.componentHeight).toBe('430px');
      expect(el.style.height).toBe('430px');
    });

    it('should return default 800px when containerHeight is 0 but heightWithoutVariables is set', () => {
      fixture.componentRef.setInput('heightWithoutVariables', 370);
      fixture.componentRef.setInput('containerHeight', 0);
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement.querySelector('.takeoff-calculator-placeholder');
      expect(component.componentHeight).toBe('800px');
      expect(el.style.height).toBe('800px');
    });
  });
});
