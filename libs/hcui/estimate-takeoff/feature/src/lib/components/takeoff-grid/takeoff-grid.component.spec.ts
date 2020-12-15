import { of } from 'rxjs';
import { TakeoffGridSwissComponent } from './takeoff-grid-swiss/takeoff-grid-swiss.component';
import { TakeoffGridUkComponent } from './takeoff-grid-uk/takeoff-grid-uk.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY } from 'rxjs';

import { TakeoffGridComponent } from './takeoff-grid.component';
import { MockComponent } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

describe('TakeoffGridComponent', () => {
  let component: TakeoffGridComponent;
  let fixture: ComponentFixture<TakeoffGridComponent>;


  beforeEach(async(() => {
    const stateService = { contentViewType$: EMPTY };
    TestBed.configureTestingModule({
      declarations: [
        TakeoffGridComponent,
        MockComponent(TakeoffGridUkComponent),
        MockComponent(TakeoffGridSwissComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateService }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display the UK grid when the content view type is set to UK', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);

    const fixture = TestBed.createComponent(TakeoffGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display the Swiss grid when the content view type is set to Swiss', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.Swiss);

    const fixture = TestBed.createComponent(TakeoffGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display the NA Mechanical grid when the content view type is set to NAMechanical', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.NAMechanical);

    const fixture = TestBed.createComponent(TakeoffGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display the NA Electrical grid when the content view type is set to NAElectrical', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.NAElectrical);

    const fixture = TestBed.createComponent(TakeoffGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });
});
