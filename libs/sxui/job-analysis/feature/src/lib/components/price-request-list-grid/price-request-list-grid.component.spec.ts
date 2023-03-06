import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PriceRequestListGridComponent } from './price-request-list-grid.component';

describe('PriceRequestListGridComponent', () => {
  let component: PriceRequestListGridComponent;
  let fixture: ComponentFixture<PriceRequestListGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PriceRequestListGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PriceRequestListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getTranslation', () => {
    it('should change Title', () => {
      const fixture = TestBed.createComponent(PriceRequestListGridComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getTranslation').and.callThrough();
      const result = component.getTranslation(2);
      expect(result).toEqual('jobs');
    });

    it('should change Title', () => {
      const fixture = TestBed.createComponent(PriceRequestListGridComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getTranslation').and.callThrough();
      const result = component.getTranslation(1);
      expect(result).toEqual('job');
    });
  });
});
