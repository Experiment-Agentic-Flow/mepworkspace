import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupComponent } from './route-folder-popup.component';

describe('RouteFolderPopupComponent', () => {
  let component: RouteFolderPopupComponent;
  let fixture: ComponentFixture<RouteFolderPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RouteFolderPopupComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
