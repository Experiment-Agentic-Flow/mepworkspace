import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HeaderButtonsComponent } from './header-buttons.component';

describe('HeaderButtonsComponent', () => {
  let component: HeaderButtonsComponent;
  let fixture: ComponentFixture<HeaderButtonsComponent>;
  let router: Router;

  const costAllocationEnabledSignal = signal(false);

  const mockFeatureFlagsApi = {
    getFlagStatus: jest.fn().mockReturnValue(costAllocationEnabledSignal),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HeaderButtonsComponent,
        TranslocoTestingModule.forRoot({ langs: {}, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } }),
      ],
      providers: [provideRouter([]), { provide: FeatureFlagsApi, useValue: mockFeatureFlagsApi }],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(HeaderButtonsComponent);
    component = fixture.componentInstance;
    costAllocationEnabledSignal.set(false);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit buttonClick event when clicked and not disabled', () => {
    jest.spyOn(component.buttonClick, 'emit');
    component.disabled = false;

    component.onClick();

    expect(component.buttonClick.emit).toHaveBeenCalled();
  });

  it('should not emit buttonClick event when disabled', () => {
    jest.spyOn(component.buttonClick, 'emit');
    component.disabled = true;

    component.onClick();

    expect(component.buttonClick.emit).not.toHaveBeenCalled();
  });

  it('should render button with correct text', () => {
    component.buttonText = 'Test Button';
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.action-button');
    expect(button.textContent.trim()).toBe('Test Button');
  });

  it('should apply correct CSS classes', () => {
    const button = fixture.nativeElement.querySelector('.action-button');
    expect(button.classList.contains('btn')).toBe(true);
    expect(button.classList.contains('btn-primary')).toBe(true);
    expect(button.classList.contains('action-button')).toBe(true);
  });

  describe('cost allocation button', () => {
    [
      { featureEnabled: false, filter: { filterByCostCategory: 'Prelims' }, shouldRender: false },
      { featureEnabled: true, filter: undefined, shouldRender: false },
      { featureEnabled: true, filter: { filterByCostCategory: 'Prelims' }, shouldRender: true },
    ].forEach(({ featureEnabled, filter, shouldRender }) => {
      it(`should render=${shouldRender} when featureEnabled=${featureEnabled} and filter=${JSON.stringify(filter)}`, () => {
        costAllocationEnabledSignal.set(featureEnabled);
        component.costAllocationFilter = filter;
        fixture.detectChanges();

        const allocateBtn = fixture.nativeElement.querySelector('#btnAllocateCost');
        if (shouldRender) {
          expect(allocateBtn).not.toBeNull();
        } else {
          expect(allocateBtn).toBeNull();
        }
      });
    });
  });

  describe('costAllocationTooltip', () => {
    [
      {
        category: 'Prelims',
        expectedTooltip: 'closeoutFeature.costAllocationGrid.wbsCostAllocation.allocatePrelimsTooltip',
      },
      {
        category: 'Overhead',
        expectedTooltip: 'closeoutFeature.costAllocationGrid.wbsCostAllocation.allocateOverheadTooltip',
      },
      {
        category: 'IndirectLabor',
        expectedTooltip: 'closeoutFeature.costAllocationGrid.wbsCostAllocation.allocateIndirectLaborTooltip',
      },
      {
        category: 'SubContractor',
        expectedTooltip: 'closeoutFeature.costAllocationGrid.wbsCostAllocation.allocateSubContractorsTooltip',
      },
      { category: 'Unknown', expectedTooltip: null },
    ].forEach(({ category, expectedTooltip }) => {
      it(`should return correct tooltip key for category "${category}"`, () => {
        component.costAllocationFilter = { filterByCostCategory: category };
        expect(component.costAllocationTooltip()).toBe(expectedTooltip);
      });
    });
  });

  describe('onCostAllocationClick', () => {
    it('should navigate to cost-allocation route with filter state', () => {
      jest.spyOn(router, 'navigate');
      const filter = { filterByCostCategory: 'Prelims' };
      component.costAllocationFilter = filter;

      component.onCostAllocationClick();

      expect(router.navigate).toHaveBeenCalledWith(['/estimate-closeout/cost-allocation'], { state: filter });
    });
  });
});
