import { ScrollingModule } from '@angular/cdk/scrolling';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockModule, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { DrawingsListPanelComponent } from './drawings-list-panel.component';

describe('DrawingsListPanelComponent', () => {
  let component: DrawingsListPanelComponent;
  let fixture: ComponentFixture<DrawingsListPanelComponent>;

  let stateService: StateService;

  beforeEach(async () => {
    stateService = MockService(StateService, {
      featureFlagData$: of({} as FeatureToggleData),
      enableDetachedWindowSelect$: of(true),
      drawingsListFilterText$: of(''),
      allDrawings$: of([
        {
          id: 'id:1',
          name: 'drawing-name-1',
          scale: { name: 'scale-name-1' },
          hasAnnotations: false,
          isDigitalDrawing: true,
          status: 0,
        } as Drawing,
        {
          id: 'id:2',
          name: 'drawing-name-2',
          hasAnnotations: false,
          isDigitalDrawing: true,
          status: 1,
        } as Drawing,
        {
          id: 'id:3',
          name: 'drawing-name-3',
          scale: { name: 'scale-name-2' },
          hasAnnotations: true,
          isDigitalDrawing: true,
          status: 2,
        } as Drawing,
        {
          id: 'id:4',
          name: 'drawing-name-4',
          hasAnnotations: false,
          isDigitalDrawing: false,
          status: 0,
        } as Drawing,
      ]),
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule,
        TranslocoTestingModule,
        RouterTestingModule,
        FormsModule,
        MockModule(ScrollingModule),
      ],
      declarations: [DrawingsListPanelComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingsListPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
