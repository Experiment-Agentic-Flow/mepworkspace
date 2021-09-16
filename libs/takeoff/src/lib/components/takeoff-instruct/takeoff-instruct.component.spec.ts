import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffInstructComponent } from './takeoff-instruct.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('TakeoffInstructComponent', () => {
  let component: TakeoffInstructComponent;
  let fixture: ComponentFixture<TakeoffInstructComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffInstructComponent]
    }).compileComponents();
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
