import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingComponent } from './drawing.component';
import { Component, Input } from '@angular/core';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { of } from 'rxjs/internal/observable/of';

describe('DrawingComponent', () => {
  let component: DrawingComponent;
  let fixture: ComponentFixture<DrawingComponent>;
  let drawingFacadeSpy: jasmine.SpyObj<DrawingsFacade>;
  @Component({
    selector: 'mep-drawings-list',
    template: ''
  })
  class FakeDrawingListComponent {
    @Input() dataSource: undefined;
  }

  beforeEach(async(() => {
    drawingFacadeSpy = jasmine.createSpyObj<DrawingsFacade>('DrawingFacade', ['loadAll']);

    TestBed.configureTestingModule({
      declarations: [ DrawingComponent, FakeDrawingListComponent ],
      providers: [ {provide: DrawingsFacade, useValue: drawingFacadeSpy } ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request to load all drawings on initialisation', () => {
    expect(drawingFacadeSpy.loadAll.calls.any()).toBe(true, 'loadAll called');
  });
});
