import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DrawingService {
  constructor() {}

  getMockDrawings() {
    return [
      {
        id: 'mockDrawingId11',
        name: 'MockSVGDrawing',
        src: '../assets/images/Topkapi_Palace_plan.svg',
        scale:
        {
          id: 'scale1',
          name: '1\' = 10 feet',
          screenLength: 1.0,
          scaleType: 'Engineering',
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false
          },
          order: 200
        }
      },
      {
        id: 'mockDrawingId11a',
        name: 'MockSVGDrawing2',
        src: '../assets/images/mockSVGDrawing_page1.svg',
        scale:
        {
          id: 'scale1',
          name: '1\' = 10 feet',
          screenLength: 1.0,
          scaleType: 'Engineering',
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false
          },
          order: 200
        }
      },
      {
        id: 'mockDrawingId2',
        name: 'MockJPGDrawing',
        src: '../assets/images/MultiDrawing888.jpg',
        scale: {
          id: 'scale2',
          name: '1\' = 20 feet',
          screenLength: 1.0,
          scaleType: 'Engineering',
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false
          },
          drawingLength: 20.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false
          },
          order: 201
        }
      }
    ];
  }
}
