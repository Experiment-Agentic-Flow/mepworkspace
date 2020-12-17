import { async, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { SummaryGridNaElectricalComponent } from './summary-grid-na-electrical/summary-grid-na-electrical.component';
import { SummaryGridNaMechanicalComponent } from './summary-grid-na-mechanical/summary-grid-na-mechanical.component';
import { SummaryGridSwissComponent } from './summary-grid-swiss/summary-grid-swiss.component';
import { SummaryGridUkComponent } from './summary-grid-uk/summary-grid-uk.component';
import { SummaryGridComponent } from './summary-grid.component';

describe('SummaryGridComponent', () => {
  beforeEach(async(() => {
    const stateService = { contentViewType$: EMPTY };
    TestBed.configureTestingModule({
      declarations: [ 
        SummaryGridComponent,
        MockComponent(SummaryGridUkComponent),
        MockComponent(SummaryGridSwissComponent),
        MockComponent(SummaryGridNaElectricalComponent),
        MockComponent(SummaryGridNaMechanicalComponent)
      ],
      providers: [
        { provide: StateService, useFactory: () => stateService }
      ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display the UK grid when the content view type is set to UK', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);

    const fixture = TestBed.createComponent(SummaryGridComponent);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(SummaryGridUkComponent))).not.toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridSwissComponent))).toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridNaElectricalComponent))).toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridNaMechanicalComponent))).toBeNull();
  });

  it('should display the Swiss grid when the content view type is set to Swiss', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.Swiss);
    
    const fixture = TestBed.createComponent(SummaryGridComponent);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(SummaryGridUkComponent))).toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridSwissComponent))).not.toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridNaElectricalComponent))).toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridNaMechanicalComponent))).toBeNull();
  });

  it('should display the NA Mechanical grid when the content view type is set to NAMechanical', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.NAMechanical);
    
    const fixture = TestBed.createComponent(SummaryGridComponent);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(SummaryGridUkComponent))).toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridSwissComponent))).toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridNaElectricalComponent))).toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridNaMechanicalComponent))).not.toBeNull();
  });

  it('should display the NA Electrical grid when the content view type is set to NAElectrical', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.NAElectrical);
    
    const fixture = TestBed.createComponent(SummaryGridComponent);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(SummaryGridUkComponent))).toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridSwissComponent))).toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridNaElectricalComponent))).not.toBeNull();
    expect(fixture.debugElement.query(By.directive(SummaryGridNaMechanicalComponent))).toBeNull();
  });
});
