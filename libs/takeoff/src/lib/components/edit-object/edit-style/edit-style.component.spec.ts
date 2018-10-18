import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditStyleComponent } from './edit-style.component';

import { FormsModule } from '@angular/forms';
import {
  DxColorBoxModule,
  DxTextBoxModule,
  DxSelectBoxModule
} from 'node_modules/devextreme-angular';

describe('EditStyleComponent', () => {
  let component: EditStyleComponent;
  let fixture: ComponentFixture<EditStyleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [EditStyleComponent],
      imports: [
        FormsModule,
        DxColorBoxModule,
        DxTextBoxModule,
        DxSelectBoxModule
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditStyleComponent);
    component = fixture.componentInstance;

    component.styleProperties = {
      groupId: 'groupid1',
      objectId: 'objectId1',
      radius: 1,
      layerId: 'layer1',
      styleId: '400de83f-92eb-0000-0000-30b259134260',
      baseStroke: '#000000',
      baseVertexStroke: '#000001',
      baseFill: '#000002',
      baseStrokeDashArray: null,
      strokeWidth: 1
    };

    component.styles = [
      {
        id: '400de83f-92eb-0000-0000-30b259134260',
        name: 'branch wiring',
        stroke: '#51b749',
        vertexStroke: '#7ae7bf',
        strokeWidth: 7,
        radius: 10,
        fill: '#51b749',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      }
    ];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set style properties when selected style is changed', () => {
    component.setStyleById('400de83f-92eb-0000-0000-30b259134260');
    expect(component.styleProperties.styleId).toBe('400de83f-92eb-0000-0000-30b259134260');
    expect(component.styleProperties.baseStroke).toBe('#51b749');
    expect(component.styleProperties.baseVertexStroke).toBe('#7ae7bf');
    expect(component.styleProperties.baseFill).toBe('#51b749');
    expect(component.styleProperties.strokeWidth).toBe(7);
    expect(component.styleProperties.radius).toBe(10);
    expect(component.styleProperties.baseStrokeDashArray).toBe(null);
  });

  it('should set layer properties when selected layer is changed', () => {
    component.setLayerById('layer1');
    expect(component.styleProperties.layerId).toBe('layer1');
  });

});
