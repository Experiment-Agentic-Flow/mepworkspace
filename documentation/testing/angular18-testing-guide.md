# Angular 18+ Unit Testing Guide

This guide provides specific instructions for writing unit tests for Angular 18+ applications within the MEP Workspace.

## Angular 18+ Testing Considerations

When writing tests for Angular 18+ code, keep the following considerations in mind:

### 1. Testing Standalone Components

Standalone components are the default approach in Angular 18+. Testing standalone components requires slightly different setup:

```typescript
// Traditional component test setup (pre-Angular 18)
beforeEach(async () => {
  await TestBed.configureTestingModule({
    declarations: [MyComponent],
    imports: [CommonModule],
    providers: [...]
  }).compileComponents();
});

// Standalone component test setup (Angular 18+)
beforeEach(async () => {
  await TestBed.configureTestingModule({
    imports: [MyComponent, CommonModule],
    providers: [...]
  }).compileComponents();
});
```

### 2. Testing Signal-Based Components

For components that use signals for state management:

```typescript
import { TestBed } from '@angular/core/testing';
import { MyComponent } from './my.component';

describe('MyComponent', () => {
  let component: MyComponent;
  let fixture: ComponentFixture<MyComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MyComponent]
    });
    
    fixture = TestBed.createComponent(MyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should update count signal value', () => {
    // Get initial value
    expect(component.count()).toBe(0);
    
    // Trigger action that updates signal
    component.increment();
    
    // Verify signal was updated
    expect(component.count()).toBe(1);
  });
  
  it('should display computed signal value in template', () => {
    // Update input signal
    component.count.set(5);
    fixture.detectChanges();
    
    // Check derived signal appears in template
    const element = fixture.nativeElement.querySelector('.doubled-value');
    expect(element.textContent).toContain('10');
  });
});
```

### 3. Testing Modern Dependency Injection with `inject()`

When testing components that use the `inject()` function:

```typescript
// Component code
export class MyComponent {
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  
  fetchData() {
    return this.http.get('/api/data');
  }
  
  // ...
}

// Test code
describe('MyComponent', () => {
  let component: MyComponent;
  let fixture: ComponentFixture<MyComponent>;
  let mockHttp: jasmine.SpyObj<HttpClient>;
  
  beforeEach(() => {
    mockHttp = jasmine.createSpyObj('HttpClient', ['get']);
    
    TestBed.configureTestingModule({
      imports: [MyComponent],
      providers: [
        { provide: HttpClient, useValue: mockHttp },
        { provide: ActivatedRoute, useValue: { params: of({ id: '123' }) } }
      ]
    });
    
    fixture = TestBed.createComponent(MyComponent);
    component = fixture.componentInstance;
  });
  
  it('should fetch data', () => {
    mockHttp.get.and.returnValue(of({ name: 'Test' }));
    
    component.fetchData().subscribe(data => {
      expect(data).toEqual({ name: 'Test' });
    });
    
    expect(mockHttp.get).toHaveBeenCalledWith('/api/data');
  });
});
```

### 4. Testing Required Inputs

For components with required inputs:

```typescript
// Component code
@Component({
  standalone: true,
  // ...
})
export class UserProfileComponent {
  @Input({ required: true }) userId: string;
  // ...
}

// Test code
it('should throw error if required input is missing', () => {
  expect(() => {
    // Intentionally not providing the required userId
    const fixture = TestBed.createComponent(UserProfileComponent);
    fixture.detectChanges();
  }).toThrowError(/userId/); // Should throw error mentioning userId
});

it('should accept valid required input', () => {
  const fixture = TestBed.createComponent(UserProfileComponent);
  component = fixture.componentInstance;
  component.userId = 'user-123'; // Set required input
  
  expect(() => {
    fixture.detectChanges();
  }).not.toThrow(); // Should not throw error
});
```

### 5. Testing Defer Blocks

For components using defer blocks:

```typescript
// Component with defer block (template)
// <div>
//   @defer {
//     <heavy-component />
//   } @loading {
//     <loading-spinner />
//   }
// </div>

// Test code
it('should show loading state initially', () => {
  fixture.detectChanges();
  
  const spinner = fixture.nativeElement.querySelector('loading-spinner');
  expect(spinner).toBeTruthy();
  
  const heavyComponent = fixture.nativeElement.querySelector('heavy-component');
  expect(heavyComponent).toBeFalsy();
});

it('should load deferred content', fakeAsync(() => {
  fixture.detectChanges();
  
  // Trigger defer loading
  const deferBlockFixture = TestBed.getDeferBlockFixture(fixture);
  deferBlockFixture.load();
  tick(); // Process the defer block loading
  fixture.detectChanges();
  
  const heavyComponent = fixture.nativeElement.querySelector('heavy-component');
  expect(heavyComponent).toBeTruthy();
}));
```

### 6. Testing Lazy-Loaded Routes with Standalone Components

```typescript
// Route configuration
export const routes: Route[] = [
  {
    path: 'products',
    loadComponent: () => import('./products.component').then(m => m.ProductsComponent)
  }
];

// Test code
describe('Lazy Loading', () => {
  let router: Router;
  let location: Location;
  let fixture: ComponentFixture<AppComponent>;
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        AppComponent
      ]
    }).compileComponents();
    
    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
  });
  
  it('should lazy load the products component', fakeAsync(() => {
    router.navigateByUrl('/products');
    tick(); // Process lazy loading
    fixture.detectChanges();
    
    expect(location.path()).toBe('/products');
    const productElement = fixture.nativeElement.querySelector('app-products');
    expect(productElement).toBeTruthy();
  }));
});
```

### 7. Testing Typed Reactive Forms

```typescript
// Form model type
interface UserForm {
  name: FormControl<string>;
  email: FormControl<string>;
  settings: FormGroup<{
    notifications: FormControl<boolean>;
  }>;
}

// Component with typed form
@Component({
  // ...
})
export class UserFormComponent {
  form = new FormGroup<UserForm>({
    name: new FormControl('', { nonNullable: true, validators: Validators.required }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    settings: new FormGroup({
      notifications: new FormControl(false, { nonNullable: true })
    })
  });
}

// Test code
describe('UserFormComponent', () => {
  let component: UserFormComponent;
  let fixture: ComponentFixture<UserFormComponent>;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ReactiveFormsModule,
        UserFormComponent
      ]
    });
    
    fixture = TestBed.createComponent(UserFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  
  it('should initialize with default values', () => {
    expect(component.form.value).toEqual({
      name: '',
      email: '',
      settings: {
        notifications: false
      }
    });
  });
  
  it('should validate email format', () => {
    const emailControl = component.form.controls.email;
    
    emailControl.setValue('invalid-email');
    expect(emailControl.valid).toBeFalse();
    expect(emailControl.errors?.['email']).toBeTruthy();
    
    emailControl.setValue('valid@example.com');
    expect(emailControl.valid).toBeTrue();
    expect(emailControl.errors).toBeNull();
  });
});
```

### 8. Testing RxJS 7.8+ with TakeUntil Pattern

```typescript
// Component with takeUntil pattern
@Component({
  // ...
})
export class DataListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  data: any[] = [];
  
  constructor(private dataService: DataService) {}
  
  ngOnInit(): void {
    this.dataService.getData()
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        this.data = result;
      });
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

// Test code
describe('DataListComponent', () => {
  let component: DataListComponent;
  let fixture: ComponentFixture<DataListComponent>;
  let mockDataService: jasmine.SpyObj<DataService>;
  let dataSubject: Subject<any[]>;
  
  beforeEach(() => {
    dataSubject = new Subject<any[]>();
    mockDataService = jasmine.createSpyObj('DataService', ['getData']);
    mockDataService.getData.and.returnValue(dataSubject.asObservable());
    
    TestBed.configureTestingModule({
      imports: [DataListComponent],
      providers: [
        { provide: DataService, useValue: mockDataService }
      ]
    });
    
    fixture = TestBed.createComponent(DataListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  
  it('should load data on init', () => {
    const testData = [{ id: 1, name: 'Test' }];
    dataSubject.next(testData);
    
    expect(component.data).toEqual(testData);
  });
  
  it('should unsubscribe when destroyed', () => {
    // Setup spy to track subscription
    const subscriptionSpy = spyOn(component['destroy$'], 'next').and.callThrough();
    const completeSpy = spyOn(component['destroy$'], 'complete').and.callThrough();
    
    // Trigger ngOnDestroy
    fixture.destroy();
    
    // Verify subscription cleanup
    expect(subscriptionSpy).toHaveBeenCalled();
    expect(completeSpy).toHaveBeenCalled();
  });
});
```

## Advanced Testing Scenarios

### Testing Self-Closing Tags

For components that use self-closing tags and don't have content, you may need to check the component instance exists rather than checking for inner content:

```typescript
it('should render self-closing component', () => {
  const fixture = TestBed.createComponent(ParentComponent);
  fixture.detectChanges();
  
  // Check component exists in debugElement
  const selfClosingComponent = fixture.debugElement.query(
    By.directive(SelfClosingComponent)
  );
  expect(selfClosingComponent).toBeTruthy();
  
  // Check input properties are correctly bound
  const componentInstance = selfClosingComponent.componentInstance;
  expect(componentInstance.inputProperty).toEqual('expected value');
});
```

### Testing Signals with Effects

```typescript
it('should run effect when signal changes', fakeAsync(() => {
  const spy = jasmine.createSpy('effectSpy');
  
  // Create a test harness with an effect
  TestBed.runInInjectionContext(() => {
    const count = signal(0);
    
    // Register effect that runs when count changes
    effect(() => {
      const value = count();
      spy(value);
    });
    
    // Update the signal
    count.set(1);
    count.update(value => value + 1);
  });
  
  // Verify effect was called with each value
  expect(spy).toHaveBeenCalledTimes(3); // Initial + 2 updates
  expect(spy).toHaveBeenCalledWith(0);
  expect(spy).toHaveBeenCalledWith(1);
  expect(spy).toHaveBeenCalledWith(2);
}));
```

## Test Coverage Requirements for Angular 18+ Code

When implementing new code using Angular 18+ features, maintain the following coverage thresholds:

- **Standalone Components**: 80% function coverage, focusing on component methods
- **Signal-Based Components**: 80% branch coverage, ensuring all signal updates are tested
- **Typed Reactive Forms**: 80% statement coverage, testing validation and form interactions
- **Inject Pattern**: 80% function coverage, mocking injected dependencies appropriately
- **Defer Blocks**: Test both deferred and loading states

By following these guidelines and maintaining thorough tests for Angular 18+ components and services, you'll help ensure the stability and maintainability of the MEP Workspace codebase.
