import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadComponent } from './load.component';
import { StoreModule } from '@ngrx/store';
import { LoadFacade } from '../../../../../data-access/src';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('LoadComponent', () => {
  let component: LoadComponent;
  let fixture: ComponentFixture<LoadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), RouterModule.forRoot([]), LoadComponent, BrowserAnimationsModule],
      providers: [LoadFacade]
    }).compileComponents();

    fixture = TestBed.createComponent(LoadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
