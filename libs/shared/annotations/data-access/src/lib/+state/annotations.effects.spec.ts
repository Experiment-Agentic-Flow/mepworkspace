import {ToolsService} from '@hcworkspace/canvas';
import { hot } from '@nrwl/angular/testing';
import {  TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { AnnotationsEffects } from './annotations.effects';
import { LogsFacade } from '@hcworkspace/logger';
import * as AnnotationsActions from './annotations.actions';
import { AnnotationsService } from '../services/annotations.service';

describe('AnnotationEffects', () => {
  let actions$: Observable<any>;
  let effect: AnnotationsEffects;

  let annotationsService: AnnotationsService = <any>{
    getAnnotationsTemplate() {}
  };

  const logsFacade: LogsFacade = <any>{
    saveLog() {},
  };

  const mockToolsService = jasmine.createSpyObj('ToolsService', ['buildCommand']);
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        AnnotationsEffects,
        { provide: AnnotationsService, useFactory: () => annotationsService },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: ToolsService, useValue: mockToolsService },
        provideMockActions(() => actions$),
      ],
    });

    effect = TestBed.inject(AnnotationsEffects);
  });

  it('should be created', () => {
    effect = TestBed.inject(AnnotationsEffects);
    expect(effect).toBeTruthy();
  });

  describe('loadAnnotationsTemplate$', () => {
    it('should call getAnnotationsTemplate() method and dispatch loadAnnotationsTemplateSuccess() action when service result is valid and return a json string object', () => {
      actions$ = hot('a', { a: AnnotationsActions.loadAnnotationsTemplate() });

      annotationsService = TestBed.inject(AnnotationsService);

      const template = {
        id: 'id',
        linePattern: 'pattern',
        stroke: '',
        type:"triangle",
        version:'1',
        originX:"center",
        originY:"center",
        left: '240.67',
        top: '115.68',
        width:20,
        height:20,
        fill:"#A51D25"
      };

      const serviceSpy = spyOn(annotationsService, 'getAnnotationsTemplate').and.returnValue(of(template));

      effect = TestBed.inject(AnnotationsEffects);

      expect(effect.loadAnnotationsTemplate$).toBeObservable(hot('a', { a: AnnotationsActions.loadAnnotationsTemplateSuccess(template)}));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getAnnotationsTemplate() method and dispatch loadAnnotationsTemplateError when the service errors', () => {
        actions$ = hot('a', { a: AnnotationsActions.loadAnnotationsTemplate() });

        annotationsService = TestBed.inject(AnnotationsService);

        const serviceSpy = spyOn(annotationsService, 'getAnnotationsTemplate').and.returnValue(throwError("Load template error"));
        effect = TestBed.inject(AnnotationsEffects);

        expect(effect.loadAnnotationsTemplate$).toBeObservable(hot('a', { a: AnnotationsActions.loadAnnotationsTemplateError("") }));

        expect(serviceSpy).toHaveBeenCalledTimes(1);
    });


  });
});
