import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { AutoCountComponent } from './auto-count.component';

describe('AutoCountComponent', () => {
  let component: AutoCountComponent;
  let fixture: ComponentFixture<AutoCountComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ AutoCountComponent ],
      imports: [FormsModule]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoCountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('resetConfidence() should be a function stub', () => {
    const result = component.resetConfidence();
    expect(result).toBeFalsy();
  });

  it('resetRotation() should be a function stub', () => {
    const result = component.resetRotation();
    expect(result).toBeFalsy();
  });

  it('cardinalPoints() should be a function stub', () => {
    const result = component.cardinalPoints();
    expect(result).toBeFalsy();
  });

  it('rotationRange() should be a function stub', () => {
    const result = component.rotationRange();
    expect(result).toBeFalsy();
  });


  describe('searchDrawing()', ()=>{
    it('should set and emit the search request with isNew false if searchId is truthy', () => {
      const emitSpy = spyOn(component.searchDrawingEvent, 'emit');
      const fakeSelection = {
        group: [{
          searchId: "abc123",
          oCoords: { tl: { x: "1", y: "2" } },
          height: "3",
          width: "4"
        }]
      };
      const fakeRequest = {
        searchId: "abc123",
        centerx: "1",
        centery: "2",
        height: "3",
        width: "4",
        confidence: component.search.confidence,
        imageurl: "asdf",
        rotations: component.rotation,
        isNew: false,
        name: component.search.name
      }
      component.selectedObject = fakeSelection;
      component.activeDrawing = { src: "asdf" };
  
      component.searchDrawing();
  
      expect(emitSpy).toHaveBeenCalledWith(fakeRequest);
    });

    it('should set and emit the search request with isNew true if no searchId has been set', () => {
      const emitSpy = spyOn(component.searchDrawingEvent, 'emit');
      const fakeSelection = {
        group: [{
          searchId: "",
          oCoords: { tl: { x: "1", y: "2" } },
          height: "3",
          width: "4"
        }]
      };
      const fakeRequest = {
        searchId: "",
        centerx: "1",
        centery: "2",
        height: "3",
        width: "4",
        confidence: component.search.confidence,
        imageurl: "asdf",
        rotations: component.rotation,
        isNew: true,
        name: component.search.name
      }
      component.selectedObject = fakeSelection;
      component.activeDrawing = { src: "asdf" };
  
      component.searchDrawing();
  
      expect(emitSpy).toHaveBeenCalledWith(fakeRequest);
    });
  });

});
