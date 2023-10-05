import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RemoveSystemComponent } from './remove-system.component';
import { FormsModule } from '@angular/forms';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { RemoveSystem } from '../models/remove-system';
import { SysQuePopupComponent } from '../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';

describe('RemoveSystemComponent', () => {
  let component: RemoveSystemComponent;
  let fixture: ComponentFixture<RemoveSystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RemoveSystemComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RemoveSystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
