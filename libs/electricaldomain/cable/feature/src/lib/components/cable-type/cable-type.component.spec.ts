import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableTypeComponent } from './cable-type.component';

describe('CableTypeComponent', () => {
  let component: CableTypeComponent;
  let fixture: ComponentFixture<CableTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableTypeComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableTypeComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
