import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateLineItem, Origin } from '@hcworkspace/data-models/estimate-models';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';

import { DrawingTemplateComponent } from './drawing-template.component';

describe('DrawingTemplateComponent', () => {
  let component: DrawingTemplateComponent;
  let fixture: ComponentFixture<DrawingTemplateComponent>;

  beforeEach(async () => {
    const stateServiceStub = {
      get allDrawings$() {
        return EMPTY;
      },
    };

    await TestBed.configureTestingModule({
      declarations: [DrawingTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('getDrawingName() should return the drawing name based on id', () => {
    const estimateLineItem: EstimateLineItem = <EstimateLineItem>{ drawingId: '2' };
    const drawings: Drawing[] = [
      <any>{
        id: '1',
        name: 'Drawing 1',
      },
      <any>{
        id: '2',
        name: 'Drawing 2',
      },
    ];
    const estimateTakeoffFacade = TestBed.inject(StateService);
    spyOnProperty(estimateTakeoffFacade, 'allDrawings$').and.returnValue(of(drawings));

    const fixture = TestBed.createComponent(DrawingTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const result = component.getDrawingName(estimateLineItem);

    expect(result).toEqual(drawings[1].name);
  });

  it('getDrawingName() should return undefined if the drawing does not exits and origin is not Model3D', () => {
    const estimateLineItem: EstimateLineItem = <EstimateLineItem>{ drawingId: '2' };
    const drawings: Drawing[] = [
      <any>{
        id: '1',
        name: 'Drawing 1',
      },
    ];
    const estimateTakeoffFacade = TestBed.inject(StateService);
    spyOnProperty(estimateTakeoffFacade, 'allDrawings$').and.returnValue(of(drawings));

    const fixture = TestBed.createComponent(DrawingTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const result = component.getDrawingName(estimateLineItem);

    expect(result).toEqual(undefined);
  });

  it('getDrawingName() should return lineItem.drawingName if origin is Model3D', () => {
    const estimateLineItem: EstimateLineItem = <EstimateLineItem>{ drawingName: 'Drawing 1', origin: Origin.Model3D };

    const estimateTakeoffFacade = TestBed.inject(StateService);
    spyOnProperty(estimateTakeoffFacade, 'allDrawings$').and.returnValue(of([]));

    const fixture = TestBed.createComponent(DrawingTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const result = component.getDrawingName(estimateLineItem);

    expect(result).toEqual(estimateLineItem.drawingName);
  });
});
