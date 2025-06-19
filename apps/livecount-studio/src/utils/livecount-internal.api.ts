import { tidAccessToken } from './access';
import { lcInternalApiUrl } from './studio-env';

export class LiveCountInternalApi {
  getJobs() {
    return fetch(`${lcInternalApiUrl()}/v1/jobs`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }
}
