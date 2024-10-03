import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupTitleComponent } from './route-folder-popup-title.component';

describe('RouteFolderPopupTitleComponent', () => {
  let component: RouteFolderPopupTitleComponent;
  let fixture: ComponentFixture<RouteFolderPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RouteFolderPopupTitleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
