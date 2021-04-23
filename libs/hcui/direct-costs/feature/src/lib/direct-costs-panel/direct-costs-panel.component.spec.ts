import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DirectCostsPanelComponent } from './direct-costs-panel.component';
import { MockComponent } from 'ng-mocks';
import { SliderPanelComponent } from '@hcworkspace/hcui/shared/ui';
import { ReactiveFormsModule } from '@angular/forms';
import { Category, DirectCost, Status } from '@hcworkspace/hcui/direct-costs/data-access';
import { using } from 'jasmine-test-cases';

describe('DirectCostsPanelComponent', () => {
  let component: DirectCostsPanelComponent;
  let fixture: ComponentFixture<DirectCostsPanelComponent>;

  const directCost: DirectCost = {
    id: '',
    category: null,
    description: '',
    status: Status.NonApproved,
    total: null,
    quantity: null,
    cost: null,
    contractId: '',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DirectCostsPanelComponent, MockComponent(SliderPanelComponent)],
      imports: [TranslocoTestingModule, ReactiveFormsModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectCostsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit an event which indicates closing of the Direct Costs side panel', () => {
    const closeDirectCostsPanelSpy = spyOn(component.closeDirectCostsPanel, 'emit');
    fixture.detectChanges();

    component.onClosePanel();

    expect(closeDirectCostsPanelSpy).toHaveBeenCalledWith('close');
  });

  describe('onSubmit', () => {
    it('should set isFormSubmitted to true when submit button is pressed', () => {
      component.onSubmit();
      expect(component.isFormSubmitted).toEqual(true);
    });

    it('should not emit an event which indicates closing of the Direct Costs side panel when the form is invalid', () => {
      const closeDirectCostsPanelSpy = spyOn(component.closeDirectCostsPanel, 'emit');
      component.onSubmit();
      expect(closeDirectCostsPanelSpy).not.toHaveBeenCalled();
    });

    it('should emit an event which indicates closing of the Direct Costs side panel when the form is valid', () => {
      const closeDirectCostsPanelSpy = spyOn(component.closeDirectCostsPanel, 'emit');
      component.directCostsForm.controls['category'].setValue(Category.GeneralExpenses);
      component.directCostsForm.controls['description'].setValue('description');

      component.onSubmit();

      expect(closeDirectCostsPanelSpy).toHaveBeenCalled();
    });
  });

  it('should set isFormSubmitted to false and replace changed properties in directCostsForm when side panel is opened', () => {
    const expectedDescription = 'updatedDescription';

    directCost.description = 'updatedDescription';
    component.selectedDirectCost = directCost;
    fixture.detectChanges();

    component.onOpenPanel();

    expect(component.isFormSubmitted).toEqual(false);
    expect(component.directCostsForm.controls['description'].value).toEqual(expectedDescription);
  });

  it('should call onOpenPanel when selectedDirectCost is changed and isPanelOpenes is true', () => {
    const onOpenPanel = spyOn(component, 'onOpenPanel');

    component.isPanelOpened = true;
    directCost.description = 'updatedDescription';
    component.selectedDirectCost = directCost;

    fixture.detectChanges();

    expect(onOpenPanel).toHaveBeenCalled();
  });

  describe('Direct Costs form warnings', () => {
    using
      .cases([''], [null], [undefined])
      .it('should show warning when category is empty, null or undefined and submit button is pressed', (category) => {
        component.directCostsForm.controls['category'].setValue(category);
        component.isFormSubmitted = true;

        expect(component.directCostsForm.controls['category'].invalid).toBe(true);
        expect(component.showWarningForRequiredCategory).toBe(true);
      });

    using
      .cases([''], [null], [undefined])
      .it(
        'should show warning when description is empty, null or undefined and submit button is pressed',
        (description) => {
          component.directCostsForm.controls['description'].setValue(description);
          component.isFormSubmitted = true;

          expect(component.directCostsForm.controls['description'].invalid).toBe(true);
          expect(component.showWarningForRequiredDescription).toBe(true);
        }
      );
  });

  describe('Direct Costs form values changes', () => {
    it('should update the quantity value and call calculateTotal() if the quantity value is changed', () => {
      const newQuantity = 10;
      const calculateTotalSpy = spyOn(component, 'calculateTotal');

      component.onQuantityChanged(newQuantity);

      expect(calculateTotalSpy).toHaveBeenCalled();
    });

    it('should update the cost value and call calculateTotal() if the cost value is changed', () => {
      const newCost = 10;
      const calculateTotalSpy = spyOn(component, 'calculateTotal');

      component.onCostChanged(newCost);

      expect(calculateTotalSpy).toHaveBeenCalled();
    });
  });

  describe('Total value calculations', () => {
    using
      .cases(
        [{ quantity: 10, cost: 5, total: 50 }],
        [{ quantity: null, cost: null, total: null }],
        [{ quantity: 10, cost: null, total: null }],
        [{ quantity: null, cost: 5, total: null }]
      )
      .it('should set total to different values depending on the values of quantity and cost', (configuration) => {
        component.quantity = configuration.quantity;
        component.cost = configuration.cost;
        component.calculateTotal();

        expect(component.total).toEqual(configuration.total);
      });
  });
});
