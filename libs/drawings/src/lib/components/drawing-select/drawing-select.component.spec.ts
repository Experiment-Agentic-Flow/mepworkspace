import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingSelectComponent } from './drawing-select.component';
import { Input, Component, Output } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('DrawingSelectComponent', () => {
  let component: DrawingSelectComponent;
  let drawingFacadeStub: DrawingsFacade;
  let fixture: ComponentFixture<DrawingSelectComponent>;

  beforeEach(async(() => {

    drawingFacadeStub = <any> {
      get allDrawings$() { return of(); },
      get selectedId$() { return of(); },
      loadAll() { },
      selectDrawing() {}
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [ DrawingSelectComponent ],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub }
      ],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
