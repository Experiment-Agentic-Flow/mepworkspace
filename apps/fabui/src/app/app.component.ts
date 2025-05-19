import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedApplicationNavigationFeatureModule } from '@hcworkspace/shared/application/navigation/feature';

@Component({
  standalone: true,
  imports: [RouterModule, SharedApplicationNavigationFeatureModule],
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'fabui';
}
