import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConnectApplicationsItemComponent } from './connect-applications-item.component';

describe('ConnectApplicationsItemComponent', () => {
  let component: ConnectApplicationsItemComponent;
  let fixture: ComponentFixture<ConnectApplicationsItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConnectApplicationsItemComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConnectApplicationsItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
