import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableComponent } from './cable.component';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { RouterModule } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

fdescribe('CableComponent', () => {
  let component: CableComponent;
  let fixture: ComponentFixture<CableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), RouterModule.forRoot([]),CableComponent, BrowserAnimationsModule],
      providers: [{ provide: CableFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(CableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
