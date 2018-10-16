import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingListComponent } from './drawing-list.component';
import { DxSelectBoxModule } from 'node_modules/devextreme-angular';

describe('DrawingListComponent', () => {
  let component: DrawingListComponent;
  let fixture: ComponentFixture<DrawingListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DxSelectBoxModule],
      declarations: [ DrawingListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingListComponent);
    component = fixture.componentInstance;

    component.drawings = [
      {
        id: 1,
        name: 'MockSVGDrawing',
        src: '../assets/testDrawings/Topkapi_Palace_plan.svg'
      },
      {
        id: 2,
        name: 'MockJPGDrawing',
        src: '../assets/testDrawings/MultiDrawing888.jpg'
      }
    ];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
