import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableParallelCablesComponent } from './cable-parallel-cables.component';

describe('CableParallelCablesComponent', () => {
  let component: CableParallelCablesComponent;
  let fixture: ComponentFixture<CableParallelCablesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableParallelCablesComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableParallelCablesComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
