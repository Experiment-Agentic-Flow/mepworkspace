import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { NoDistributorsComponent } from './no-distributors.component';

describe('NoDistributorsComponent', () => {
  let component: NoDistributorsComponent;
  let fixture: ComponentFixture<NoDistributorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NoDistributorsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NoDistributorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the title correctly', () => {
    const title = 'No data title';

    component.title = title;
    fixture.detectChanges();

    const titleElement = fixture.debugElement.query(By.css('#noDistributorsTitle')).nativeElement;
    expect(titleElement.textContent).toContain(title);
  });

  it('should set the message correctly', () => {
    const message = 'No data message';

    component.message = message;
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('#noDistributorsMessage')).nativeElement;
    expect(messageElement.textContent).toContain(message);
  });
});
