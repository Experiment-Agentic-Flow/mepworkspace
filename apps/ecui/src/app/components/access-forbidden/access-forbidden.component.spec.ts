import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { UtilityService } from '../../services/Utility.Service';
import { AccessForbiddenComponent } from './access-forbidden.component';

describe('AccessForbiddenComponent', () => {
  let component: AccessForbiddenComponent;
  let fixture: ComponentFixture<AccessForbiddenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AccessForbiddenComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AccessForbiddenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check ngOnInit', fakeAsync(() => {
    const utilityService: UtilityService = TestBed.inject(UtilityService);
    fixture.detectChanges();
    const spy = spyOn(utilityService, 'setSignOut');
    component.ngOnInit();
    tick(3000);
    expect(spy).toHaveBeenCalled();
  }));
});
