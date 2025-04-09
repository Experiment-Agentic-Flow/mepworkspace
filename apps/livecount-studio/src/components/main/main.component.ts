import { ChangeDetectionStrategy, Component, computed, effect, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { tidAccessToken, tidAccessTokenExpirationDate } from '../../utils/access';
import { LiveCountHttpApi } from '../../utils/livecount-http.api';
import { LiveCountSignalrApi } from '../../utils/livecount-signalr.api';
import { Logger } from '../../utils/logger';
import { livecountUrl, livecountUrls } from '../../utils/studio-env';

@Component({
  standalone: true,
  imports: [RouterModule, FormsModule],
  selector: 'lcs-main',
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainComponent {
  title = 'livecount-studio';

  readonly livecountUrls = livecountUrls;
  readonly livecountUrl = livecountUrl;

  readonly loginWithAccessTokenUrl = computed(() => {
    const accessToken = tidAccessToken() || '';
    return this.sanitizer.bypassSecurityTrustResourceUrl(`${livecountUrl()}/login?accesstoken=${accessToken}`);
  });

  readonly jobId = signal(localStorage.getItem('jobId') || '');

  readonly logger = new Logger();

  readonly signalrApi = new LiveCountSignalrApi(this.logger);
  readonly httpApi = new LiveCountHttpApi();

  constructor(private sanitizer: DomSanitizer) {
    console.log('session exp date', tidAccessTokenExpirationDate());

    effect(() => {
      if (this.signalrApi.ready()) {
        untracked(() => this.setJobActive());
      }
    });
  }

  setJobActive() {
    const jobId = this.jobId();
    if (!jobId) {
      return;
    }

    localStorage.setItem('jobId', this.jobId());
    this.signalrApi.sendSignalRMessage({
      action: 'setJobActive',
      actionParams: { id: this.jobId() },
    });
  }

  createJob() {
    const jobId = crypto.randomUUID();
    const jobName = prompt('Enter new job name:', 'LC Studio Job');
    if (!jobName) {
      return;
    }

    this.httpApi
      .createJob(jobId, jobName)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await response.text());
        }

        this.jobId.set(jobId);
        this.setJobActive();
      })
      .catch((error) => {
        console.error('Failed to create job:', error);
        alert('Failed to create job');
      });
  }
}
