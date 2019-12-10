import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffinstructComponent } from './takeoffinstruct.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('TakeoffinstructComponent', () => {
  let component: TakeoffinstructComponent;
  let fixture: ComponentFixture<TakeoffinstructComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ TranslocoTestingModule ],
      declarations: [ TakeoffinstructComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffinstructComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
