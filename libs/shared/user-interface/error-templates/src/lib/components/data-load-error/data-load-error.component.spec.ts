import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataLoadErrorComponent } from './data-load-error.component';

describe('DataLoadErrorComponentComponent', () => {
  let component: DataLoadErrorComponent;
  let fixture: ComponentFixture<DataLoadErrorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataLoadErrorComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataLoadErrorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
