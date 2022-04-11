import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { ModalModule } from 'ngx-bootstrap/modal';
import { CustomScrollDirective } from '../../../../../src/app/directives/custom-scroll.directive';
import { TermsOfServiceComponent } from '../../../../../src/app/shared/terms-of-service/terms-of-service.component';

import { TermsComponent } from './terms.component';

describe('TermsComponent', () => {
  let component: TermsComponent;
  let fixture: ComponentFixture<TermsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TermsComponent,
        TermsOfServiceComponent,
        CustomScrollDirective
      ],
      imports: [ModalModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TermsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call stateService.setHideHeaderFooterAndNav on ngOnDestroy', () => {
    const spy = spyOn(component.stateService, 'setHideHeaderFooterAndNav');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });
});
