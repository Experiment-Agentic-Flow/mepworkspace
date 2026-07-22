import { environment } from '../../environments/environment';
import { MepChatBotDataAccessConfig } from '@hcworkspace/shared-platform-mep-chat-bot-data-access';

export const mepChatBotDataAccessConfig: MepChatBotDataAccessConfig = {
  cmsAuthUrl: environment.cmsAuthUrl,
  agentName: environment.agentName,
};
