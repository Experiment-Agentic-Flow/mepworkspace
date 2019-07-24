import { NewestimateComponent } from '../newestimate/newestimate.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateComponent } from './create.component';
import { RouterTestingModule } from '@angular/router/testing';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MockComponent } from 'ng-mocks';

describe('CreateComponent', () => {
  let component: CreateComponent;
  let fixture: ComponentFixture<CreateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, RouterTestingModule, UiCommonModule],
      declarations: [CreateComponent, MockComponent(NewestimateComponent)]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set popup visible false', () => {
    component.popupVisible = true;
    component.onEstimateCreated();
    fixture.detectChanges();
    expect(component.popupVisible).toBeFalsy();
  });

  it('should set popup visible false on cancel', () => {
    component.popupVisible = true;
    component.onEstimateSaveCanceled();
    fixture.detectChanges();
    expect(component.popupVisible).toBeFalsy();
  });

  it('should set popup visible true on create', () => {
    component.popupVisible = false;
    component.user = 'smokey';
    component.createEstimate();
    fixture.detectChanges();
    expect(component.popupVisible).toBeTruthy();
  });




});
