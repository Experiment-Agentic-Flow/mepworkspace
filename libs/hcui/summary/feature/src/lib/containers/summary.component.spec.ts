import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { SummaryNewComponent } from './summary-new.component';
import { SummaryComponent } from './summary.component';

describe('SummaryComponent', () => {
  const stateServiceStub = {
    selectedEstimate$: EMPTY,
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryComponent, MockComponent(SummaryNewComponent)],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub }],
      imports: [RouterTestingModule],
    }).compileComponents();
  }));

  it('should show the new summary component estimate version 2', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimate$ = of(<any>{ version: 2 });

    const fixture = TestBed.createComponent(SummaryComponent);
    fixture.detectChanges();

    const newSummaryComponent = fixture.debugElement.query(By.directive(SummaryNewComponent));
    expect(newSummaryComponent).not.toBeNull();
  });

  it('should not show the new summary component if estimate is not version 2', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimate$ = of(<any>{ version: 1 });

    const fixture = TestBed.createComponent(SummaryComponent);
    fixture.detectChanges();

    const newSummaryComponent = fixture.debugElement.query(By.directive(SummaryNewComponent));
    expect(newSummaryComponent).toBeNull();
  });
});
