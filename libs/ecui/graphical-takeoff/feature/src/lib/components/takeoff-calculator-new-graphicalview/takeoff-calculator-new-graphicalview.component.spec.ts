import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffCalculatorNewGraphicalviewComponent } from './takeoff-calculator-new-graphicalview.component';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';

describe('TakeoffCalculatorNewGraphicalviewComponent', () => {
  let component: TakeoffCalculatorNewGraphicalviewComponent;
  let fixture: ComponentFixture<TakeoffCalculatorNewGraphicalviewComponent>;

  const makeItem = (description: string | null): EstimateItemModel => ({
    id: 'item-1',
    estimateId: 'est-1',
    description: description as string,
    takeoffId: 'takeoff-1',
    childItems: [],
    passesByNumber: {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TakeoffCalculatorNewGraphicalviewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffCalculatorNewGraphicalviewComponent);
    component = fixture.componentInstance;
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('description', () => {
    it('should update description when item is set', () => {
      fixture.componentRef.setInput('selectedEstimateItem', makeItem('First Description'));
      fixture.detectChanges();

      const span: HTMLElement = fixture.nativeElement.querySelector('.placeholder-description');
      expect(component.description()).toBe('First Description');
      expect(span.textContent?.trim()).toBe('First Description');
    });

    it('should update description when item changes', () => {
      fixture.componentRef.setInput('selectedEstimateItem', makeItem('First Description'));
      fixture.componentRef.setInput('selectedEstimateItem', makeItem('Second Description'));
      fixture.detectChanges();

      const span: HTMLElement = fixture.nativeElement.querySelector('.placeholder-description');
      expect(component.description()).toBe('Second Description');
      expect(span.textContent?.trim()).toBe('Second Description');
    });

    it('should default description to empty string when item is undefined', () => {
      fixture.componentRef.setInput('selectedEstimateItem', undefined);
      fixture.detectChanges();

      const span: HTMLElement = fixture.nativeElement.querySelector('.placeholder-description');
      expect(component.description()).toBe('');
      expect(span.textContent?.trim()).toBe('');
    });

    it('should default description to empty string when item description is null', () => {
      fixture.componentRef.setInput('selectedEstimateItem', makeItem(null));
      fixture.detectChanges();

      const span: HTMLElement = fixture.nativeElement.querySelector('.placeholder-description');
      expect(component.description()).toBe('');
      expect(span.textContent?.trim()).toBe('');
    });

    it('should render the description in the DOM when item is set', () => {
      fixture.componentRef.setInput('selectedEstimateItem', makeItem('My Item Description'));
      fixture.detectChanges();

      const span: HTMLElement = fixture.nativeElement.querySelector('.placeholder-description');
      expect(span).not.toBeNull();
      expect(span.textContent?.trim()).toBe('My Item Description');
    });
  });
});
