import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingComponent } from './drawing.component';
import { Component, Input } from '@angular/core';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { of } from 'rxjs/internal/observable/of';

describe('DrawingComponent', () => {
  let component: DrawingComponent;
  let fixture: ComponentFixture<DrawingComponent>;
  let loadAllSpy: jasmine.Spy;
  let drawingsObsSpy: jasmine.Spy;

  beforeEach(async(() => {
    
  }));

  beforeEach(() => {

    @Component({
      selector: 'mep-drawings-list',
      template: ''
    })
    class FakeDrawingListComponent {
      @Input() dataSource: undefined;
    }

    const drawingFacade = jasmine.createSpyObj<DrawingsFacade>('DrawingFacade', ['loadAll']);
    //drawingsObsSpy = drawingFacade.allDrawings$.and.returnValue(of([{}]));
    
    loadAllSpy = drawingFacade.loadAll.and.returnValue(of([]));

    TestBed.configureTestingModule({
      declarations: [ DrawingComponent, FakeDrawingListComponent ],
      providers: [ {provide: DrawingsFacade, useValue: drawingFacade } ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // it('should set the drawings property on construction', () => {
  //   drawingsObsSpy.
  // });
  
  it('should request to load all drawings on initialisation', () => {
    expect(loadAllSpy.calls.any()).toBe(true, 'loadAll called');
  });
});
