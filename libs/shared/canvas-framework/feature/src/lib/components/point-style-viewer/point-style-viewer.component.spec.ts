// import { SimpleChange } from '@angular/core';
// import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
// import { PointStyleViewerComponent } from './point-style-viewer.component';
//
// describe('PointStyleViewerComponent', () => {
//   let component: PointStyleViewerComponent;
//   let fixture: ComponentFixture<PointStyleViewerComponent>;
//   const mockCanvasObj = <any> {
//     add: jasmine.createSpy('add'),
//     clear: jasmine.createSpy('clear'),
//     lowerCanvasEl: {
//       getContext() {}
//     }
//   };
//   const mockCircleOptions = {
//     circleStyle: 'circle',
//     left: 10,
//     top: 10
//   };
//
//   beforeEach(async () => {
//     await TestBed.configureTestingModule({
//       declarations: [ PointStyleViewerComponent ]
//     })
//     .compileComponents();
//   });
//
//   beforeEach(() => {
//     fixture = TestBed.createComponent(PointStyleViewerComponent);
//     component = fixture.componentInstance;
//     fixture.detectChanges();
//   });
//
//   it('should create', () => {
//     expect(component).toBeTruthy();
//   });
//
//   describe('ngOnChanges()', () => {
//
//     it('should update circleOptions based on the changed property', fakeAsync(() =>{
//       component.canvas = mockCanvasObj;
//
//       spyOnProperty(component,'circleOptions').and.callFake(() => mockCircleOptions);
//
//       component.ngOnChanges({
//         circleStyle: new SimpleChange(null, 'triangle', true)
//       });
//
//       fixture.detectChanges();
//
//       tick(50);
//
//       mockCircleOptions.circleStyle = 'triangle';
//       expect(component.circleOptions).toBe(mockCircleOptions);
//       expect(component.canvas.clear).toHaveBeenCalled();
//       expect(component.canvas.add).toHaveBeenCalled();
//     }));
//   });
// });
