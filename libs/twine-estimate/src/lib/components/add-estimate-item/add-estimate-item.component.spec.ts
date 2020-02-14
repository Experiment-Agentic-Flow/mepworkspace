import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEstimateItemComponent } from './add-estimate-item.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { RouterTestingModule } from '@angular/router/testing';

xdescribe('AddEstimateItemComponent', () => {
  let component: AddEstimateItemComponent;
  let fixture: ComponentFixture<AddEstimateItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TwineCommonModule, TranslocoModule, TranslocoLocaleModule.init()],
      declarations: [AddEstimateItemComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEstimateItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
