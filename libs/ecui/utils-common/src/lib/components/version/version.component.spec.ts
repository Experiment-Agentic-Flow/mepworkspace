import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { VersionComponent } from './version.component';
import { VersionService } from '../../config/services/version.service';

describe('VersionComponent', () => {
  let component: VersionComponent;
  let fixture: ComponentFixture<VersionComponent>;

  beforeEach(async() => {

    const versionStub: VersionService = <any> {
      get versionNumber() { return; },
      get deployedEnvironment() {return;}
    }

    await TestBed.configureTestingModule({
      declarations: [ VersionComponent ],
      providers: [
        { provide: VersionService, useFactory: () => versionStub },
        
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VersionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
