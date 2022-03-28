import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { ModalModule } from 'ngx-bootstrap/modal';
import { ErrorComponent } from './error.component';

describe('ErrorComponent', () => {
  let component: ErrorComponent;
  let fixture: ComponentFixture<ErrorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ErrorComponent],
      imports: [ModalModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ErrorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call setHideHeaderFooterAndNav on ngOnDestroy', () => {
    const spy = spyOn(component.stateService, 'setHideHeaderFooterAndNav');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  it('should call identityService.logout on logout', () => {
    const spy = spyOn(component.identityService, 'logout');
    component.logout();
    expect(spy).toHaveBeenCalled();
  });
});
