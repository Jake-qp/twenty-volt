import { msg } from '@lingui/core/macro';

import { ActionScope } from '@/action-menu/actions/types/ActionScope';
import { ActionType } from '@/action-menu/actions/types/ActionType';
import { ActionViewType } from '@/action-menu/actions/types/ActionViewType';
import { type ActionConfig } from '@/action-menu/actions/types/ActionConfig';
import { GenerateDraftAction } from '@/voltcrm/actions/components/GenerateDraftAction';
import { VoltcrmSingleRecordActionKeys } from '@/voltcrm/actions/types/VoltcrmActionKeys';
import { isDefined } from 'twenty-shared/utils';
import { IconSparkles } from 'twenty-ui/display';

export const VOLTCRM_TASK_ACTIONS_CONFIG: Record<
  VoltcrmSingleRecordActionKeys,
  ActionConfig
> = {
  [VoltcrmSingleRecordActionKeys.GENERATE_DRAFT]: {
    type: ActionType.Standard,
    scope: ActionScope.RecordSelection,
    key: VoltcrmSingleRecordActionKeys.GENERATE_DRAFT,
    label: msg`Generate Draft`,
    shortLabel: msg`Draft`,
    position: 50,
    Icon: IconSparkles,
    isPinned: true,
    shouldBeRegistered: ({ selectedRecord }) => isDefined(selectedRecord),
    availableOn: [ActionViewType.SHOW_PAGE],
    component: <GenerateDraftAction />,
  },
};
