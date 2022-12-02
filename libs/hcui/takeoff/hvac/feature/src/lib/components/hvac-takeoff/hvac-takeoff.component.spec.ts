import { TestBed, waitForAsync } from '@angular/core/testing';
import { HvacTakeoffComponent } from './hvac-takeoff.component';
import { EMPTY, of } from 'rxjs';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { StateService } from '../../application-services/state.service';
import { Component, Directive, Input } from '@angular/core';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';

describe('HvacTakeoffComponent', () => {
  const stateServiceStub = MockService(StateService, {
    hvacContentProviders$: EMPTY,
  });

  const sharedTakeoffFacade = MockService(SharedTakeoffFacade);

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        HvacTakeoffComponent, 
        MockComponent(ContentSearchComponent)
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacTakeoffComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set default panel height', () => {
    const fixture = TestBed.createComponent(HvacTakeoffComponent);
    fixture.detectChanges();

    const panel = fixture.debugElement.query(By.css('#contentSearchContainer')).nativeElement as HTMLDivElement;
    expect(panel.style.height).toEqual('calc(100vh - 86px)');
  });

  describe('HVAC search configuration', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.hvacContentProviders$ = of(<any>[{ id: '1', contentSearchConfig: { providerKey: 'hvac' } }]);

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      expect(contentSearchComponent.options.providers).toEqual(<any>[{ providerKey: 'hvac' }]);
    });

    it('should configure the search add button text for takeoff', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translateObject = jasmine
        .createSpy('')
        .and.returnValue('')
        .withArgs('takeoff.addTakeoffButton')
        .and.returnValue('translated-takeoff-button');

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual(
        'translated-takeoff-button'
      );
    });
  });

  describe('onContentSearchReady', () => {
    it('should call startTakeoff when a search item is added', () => {
      const sharedTakeoffFacade: SharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      spyOn(sharedTakeoffFacade, 'startTakeoff');
      
      const options = {
        api:{
          events:{
            searchItemAdded$: of({})
          }
        }
      };

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);

      expect(sharedTakeoffFacade.startTakeoff).toHaveBeenCalled();
    });
  });
});
