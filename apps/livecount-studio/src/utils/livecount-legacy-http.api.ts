import { tidAccessToken } from './access';
import { livecountUrl } from './studio-env';

export class LiveCountLegacyHttpApi {
  createJob(jobId: string, jobName: string) {
    return fetch(`${livecountUrl()}/takeoff/job`, {
      method: 'PUT',
      body: JSON.stringify({ id: jobId, name: jobName }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }
}
