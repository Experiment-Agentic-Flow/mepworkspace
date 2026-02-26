import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VersionService } from '../../../../../src/app/services/version.service';
import { MockVersionService } from '../../../../../src/testing/mocks/mock-version-service';
import { AboutComponent } from './about.component';

describe('AboutComponent', () => {
  let component: AboutComponent;
  let fixture: ComponentFixture<AboutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AboutComponent],
      imports: [HttpClientTestingModule],
      providers: [
        { provide: VersionService, useClass: MockVersionService },
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AboutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should correctly format the version number', () => {
    let s = '1.2.3-abcd';
    s = component.formatVersion(s);
    expect(s).toEqual('1.2.3');
  });

  it('should return the string if it does not contain -', () => {
    let s = 'apple';
    s = component.formatVersion(s);
    expect(s).toEqual('apple');
  });

  it('should retrieve the proper versions', () => {
    const version = component.formatVersion(MockVersionService.mockVersion);
    expect(component.portalVersionNo).toEqual(version);
    expect(component.notificationVersionNo).toEqual(version);
    expect(component.userVersionNo).toEqual(version);
    expect(component.reportsVersionNo).toEqual(version);
  });

  it('should return an empty string if the version number is not provided', () => {
    expect(component.formatVersion(null)).toBe('');
  });
});
