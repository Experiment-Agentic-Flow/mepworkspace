import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

// Sample service for demonstration
export class StringArrayService {
  getStringArray(): Observable<string[]> {
    return new Observable((observer) => {
      observer.next(['Alpha', 'Bravo', 'Charlie', 'Delta']);
      observer.complete();
    });
  }
}

@Component({
  selector: 'fabui-mike-test-comp2',
  standalone: true,
  templateUrl: './mike-test-comp2.component.html',
  styleUrls: ['./mike-test-comp2.component.scss'],
  imports: [CommonModule],
  providers: [StringArrayService]
})
export class MikeTestComp2Component {
  stringArray$: Observable<string[]>;

  constructor() {
    const service = inject(StringArrayService);
    this.stringArray$ = service.getStringArray();
  }
}
