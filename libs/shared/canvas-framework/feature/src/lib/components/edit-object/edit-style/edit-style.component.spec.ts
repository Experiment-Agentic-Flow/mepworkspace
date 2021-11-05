import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditStyleComponent } from './edit-style.component';

import { FormsModule } from '@angular/forms';
import {
  DxColorBoxModule,
  DxTextBoxModule,
  DxSelectBoxModule
} from 'devextreme-angular';

describe('EditStyleComponent', () => {
  let component: EditStyleComponent;
  let fixture: ComponentFixture<EditStyleComponent>;

  beforeEach(waitForAsync(() => {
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

  describe('setLayerById()', ()=>{
    it('should set styleProperties.layerId when the layer exists', () => {
      component.setLayerById('layer1');
      expect(component.styleProperties.layerId).toBe('layer1');
    });

    it('should NOT set styleProperties.layerId when the layer doesnt exist', () => {
      component.setLayerById('foobar');
      expect(component.styleProperties.layerId).toBe('layer1');
    });

    it("should call setStyleById() to set the style ID using the layer's style ID if styleID is not null", () => {
      const setSpy = spyOn(component, "setStyleById").and.callFake(()=>{});
      component.setLayerById('layer1');
      expect(setSpy).toHaveBeenCalled();
    });

    it("should NOT call setStyleById() and should call applyChanges() if styleID is null", () => {
      component.systems[0].styleId = null;
      const applySpy = spyOn(component, "applyChanges").and.callFake(()=>{});
      component.setLayerById('layer1');
      expect(applySpy).toHaveBeenCalled();
    });

  });

  it('ngOnChanges() should be a function stub', () => {
    const result = component.ngOnChanges();
    expect(result).toBeFalsy();
  });

  it('ngOnInit() should set styles and systems if needed', () => {
    component.styles = null;
    component.systems = null;
    component.ngOnInit();
    expect(component.styles).toBeTruthy();
    expect(component.systems).toBeTruthy();
  });

  it('onLayerChanged() should call setLayerById', () => {
    const setSpy = spyOn(component, "setLayerById");
    const fakeEvent = { value: "asdf" };
    component.onLayerChanged(fakeEvent);
    expect(setSpy).toHaveBeenCalledWith("asdf");
  });

  it('onStyleChanged() should call setStyleById', () => {
    const setSpy = spyOn(component, "setStyleById");
    const fakeEvent = { value: "asdf" };
    component.onStyleChanged(fakeEvent);
    expect(setSpy).toHaveBeenCalledWith("asdf");
  });

});
