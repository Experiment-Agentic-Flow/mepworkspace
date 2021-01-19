import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { SummaryNewComponent } from './summary-new.component';
import { SummaryComponent } from './summary.component';

describe('SummaryComponent', () => {
  const stateServiceStub = <any>{
    isFeatureNewSummary$: EMPTY
  };
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryComponent, MockComponent(SummaryNewComponent)],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub }],
      imports: [RouterTestingModule]
    }).compileComponents();
  }));

  it('should show the new summary component if featureNewSummary$ is true', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isFeatureNewSummary$ = of(true);

    const fixture = TestBed.createComponent(SummaryComponent);
    fixture.detectChanges();

    const newSummaryComponent = fixture.debugElement.query(By.directive(SummaryNewComponent));
    expect(newSummaryComponent).not.toBeNull();
  });

  it('should not show the new summary component if featureNewSummary$ is false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isFeatureNewSummary$ = of(false);

    const fixture = TestBed.createComponent(SummaryComponent);
    fixture.detectChanges();

    const newSummaryComponent = fixture.debugElement.query(By.directive(SummaryNewComponent));
    expect(newSummaryComponent).toBeNull();
  });
});
