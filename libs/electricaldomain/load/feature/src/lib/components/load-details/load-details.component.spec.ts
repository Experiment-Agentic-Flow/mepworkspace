import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadDetailsComponent } from './load-details.component';
import { LoadFacade } from '../../../../../data-access/src';
import { StoreModule } from '@ngrx/store';

fdescribe('LoadDetailComponent', () => {
  let component: LoadDetailsComponent;
  let fixture: ComponentFixture<LoadDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoreModule.forRoot(), LoadDetailsComponent],
      providers: [LoadFacade]
    }).compileComponents();

    fixture = TestBed.createComponent(LoadDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
