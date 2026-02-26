import { HttpClientModule } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';
import { ControlPanelDataAccessConfig } from '../config/controlpanel.config';

import { ProjectEffects } from './project.effects';
import { CreateEventService } from '../services/createevents.services';
import { ViewProjectService } from '../services/viewproject.services';
import { ProjectFacade } from './project.facade';


describe('ProjectEffects', () => {
  let actions$: Observable<Action> = of();
  let effects: ProjectEffects;
  let createEventService: jest.Mocked<CreateEventService>;
  let viewProjectService: jest.Mocked<ViewProjectService>;
  let projectFacade: ProjectFacade;

  const projectFacadeStub: ProjectFacade = <any>{  
    projectId$: "",
    supplyId$: "",
    supply$: {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [provideMockActions(() => actions$), 
                 provideMockStore(), 
                 ControlPanelDataAccessConfig,        
                 {
                  provide: ProjectFacade,
                  useFactory: () => projectFacadeStub
                 },
                 { provide: CreateEventService, useValue: {getSupplyOptions : jest.fn()}},
                 { provide: ViewProjectService, useValue: {getSupplyOptions : jest.fn()}},
                 ProjectEffects
      ],
    });

    createEventService = TestBed.inject(CreateEventService) as jest.Mocked<CreateEventService>;
    viewProjectService = TestBed.inject(ViewProjectService) as jest.Mocked<ViewProjectService>;
    projectFacade = TestBed.inject(ProjectFacade) as ProjectFacade;
    effects = TestBed.inject(ProjectEffects);
  })

  describe('getSupplyOptions$', () => {
    it('should work', () => {


    });
  });

  it('should fail and return an action with the error', () => {
    
  });


});
