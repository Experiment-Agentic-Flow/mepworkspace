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
  let createEventService: jasmine.SpyObj<CreateEventService>;
  let viewProjectService: jasmine.SpyObj<ViewProjectService>;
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
                 { provide: CreateEventService, useValue: {getSupplyOptions : jasmine.createSpy()}},
                 { provide: ViewProjectService, useValue: {getSupplyOptions : jasmine.createSpy()}},
                 ProjectEffects
      ],
    });

    createEventService = TestBed.inject(CreateEventService) as jasmine.SpyObj<CreateEventService>;
    viewProjectService = TestBed.inject(ViewProjectService) as jasmine.SpyObj<ViewProjectService>;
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
