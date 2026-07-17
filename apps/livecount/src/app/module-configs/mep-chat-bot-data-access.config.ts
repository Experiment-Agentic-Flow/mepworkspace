import { MepChatBotDataAccessConfig } from '@hcworkspace/shared-platform-mep-chat-bot-data-access';
import { environment } from '../../environments/environment';

export const mepChatBotDataAccessConfig: MepChatBotDataAccessConfig = {
  cmsAuthUrl: environment.cmsAuthUrl,
  agentName: environment.agentName,
};
