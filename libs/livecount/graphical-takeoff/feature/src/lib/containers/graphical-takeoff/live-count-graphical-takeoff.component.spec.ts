import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../..';
import { MockService } from 'ng-mocks';

import { LiveCountGraphicalTakeoffComponent } from './live-count-graphical-takeoff.component';

describe('LiveCountGraphicalTakeoffComponent', () => {
  let component: LiveCountGraphicalTakeoffComponent;
  let fixture: ComponentFixture<LiveCountGraphicalTakeoffComponent>;

  beforeEach(async () => {
    const stateServiceStub = MockService(StateService, {
      cancelCurrentTakeoff: () => {}
    });

    await TestBed.configureTestingModule({
      declarations: [ LiveCountGraphicalTakeoffComponent ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCanvasCallback', () => {
    it('should log event.objects with an endRunCallback', () => {
      spyOn(console, 'log');
      const updateGroup = {a: 'test', b: 'test_b'};
      component.onCanvasCallback({ name: CANVAS_CALLBACK.endRunCallBack, objects: updateGroup});
  
      expect(console.log).toHaveBeenCalledWith(updateGroup);
    })
  });
});
