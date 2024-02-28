import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddImageWithoutConnectComponent } from './add-image-without-connect.component';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';

describe('AddImageWithoutConnectComponent', () => {
  let component: AddImageWithoutConnectComponent;
  let fixture: ComponentFixture<AddImageWithoutConnectComponent>;
  let estimatesFacade: EstimatesFacade;

  beforeEach(async () => {
    estimatesFacade = MockService(EstimatesFacade, {
      isEstimateLinkedToProject$: EMPTY,
    });

    await TestBed.configureTestingModule({
      declarations: [AddImageWithoutConnectComponent],
      providers: [{ provide: EstimatesFacade, useValue: estimatesFacade }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddImageWithoutConnectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have isOpen set to false by default', () => {
    expect(component.isOpen).toBeFalse();
  });

  it('should emit onClose event when onCancel is called', () => {
    spyOn(component.close, 'emit');

    component.onClose();

    expect(component.close.emit).toHaveBeenCalled();
  });
});
