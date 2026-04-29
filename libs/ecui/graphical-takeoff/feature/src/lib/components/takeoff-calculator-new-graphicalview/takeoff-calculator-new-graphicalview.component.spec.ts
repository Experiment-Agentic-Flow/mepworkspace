import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffCalculatorNewGraphicalviewComponent } from './takeoff-calculator-new-graphicalview.component';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';

describe('TakeoffCalculatorNewGraphicalviewComponent', () => {
  let component: TakeoffCalculatorNewGraphicalviewComponent;
  let fixture: ComponentFixture<TakeoffCalculatorNewGraphicalviewComponent>;

  const makeItem = (description: string): EstimateItemModel => ({
    id: 'item-1',
    estimateId: 'est-1',
    description,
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
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('description', () => {
    it('should update description when item is set', () => {
      fixture.componentRef.setInput('selectedEstimateItem', makeItem('First Description'));

      expect(component.description()).toBe('First Description');
    });

    it('should update description when item changes', () => {
      fixture.componentRef.setInput('selectedEstimateItem', makeItem('First Description'));
      fixture.componentRef.setInput('selectedEstimateItem', makeItem('Second Description'));

      expect(component.description()).toBe('Second Description');
    });

    it('should default description to empty string when item is undefined', () => {
      fixture.componentRef.setInput('selectedEstimateItem', undefined);

      expect(component.description()).toBe('');
    });

    it('should default description to empty string when item description is null', () => {
      fixture.componentRef.setInput('selectedEstimateItem', makeItem(null));

      expect(component.description()).toBe('');
    });

    it('should render the description', () => {
      fixture.componentRef.setInput('selectedEstimateItem', makeItem('My Item Description'));
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      expect(el.textContent).toContain('My Item Description');
    });
  });
});
