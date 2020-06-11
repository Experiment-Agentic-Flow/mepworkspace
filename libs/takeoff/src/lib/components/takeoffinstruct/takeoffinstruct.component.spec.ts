import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffInstructComponent } from './takeoffinstruct.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('TakeoffinstructComponent', () => {
  let component: TakeoffInstructComponent;
  let fixture: ComponentFixture<TakeoffInstructComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ TranslocoTestingModule ],
      declarations: [ TakeoffInstructComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffInstructComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
