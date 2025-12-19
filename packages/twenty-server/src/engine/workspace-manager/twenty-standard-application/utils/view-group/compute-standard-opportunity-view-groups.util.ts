import { type FlatViewGroup } from 'src/engine/metadata-modules/flat-view-group/types/flat-view-group.type';
import {
  createStandardViewGroupFlatMetadata,
  type CreateStandardViewGroupArgs,
} from 'src/engine/workspace-manager/twenty-standard-application/utils/view-group/create-standard-view-group-flat-metadata.util';

export const computeStandardOpportunityViewGroups = (
  args: Omit<CreateStandardViewGroupArgs<'opportunity'>, 'context'>,
): Record<string, FlatViewGroup> => {
  return {
    byStageImported: createStandardViewGroupFlatMetadata({
      ...args,
      objectName: 'opportunity',
      context: {
        viewName: 'byStage',
        viewGroupName: 'imported',
        fieldName: 'stage',
        isVisible: true,
        fieldValue: 'IMPORTED',
        position: 0,
      },
    }),
    byStageOutreachActive: createStandardViewGroupFlatMetadata({
      ...args,
      objectName: 'opportunity',
      context: {
        viewName: 'byStage',
        viewGroupName: 'outreachActive',
        fieldName: 'stage',
        isVisible: true,
        fieldValue: 'OUTREACH_ACTIVE',
        position: 1,
      },
    }),
    byStageEngaged: createStandardViewGroupFlatMetadata({
      ...args,
      objectName: 'opportunity',
      context: {
        viewName: 'byStage',
        viewGroupName: 'engaged',
        fieldName: 'stage',
        isVisible: true,
        fieldValue: 'ENGAGED',
        position: 2,
      },
    }),
    byStageWarm: createStandardViewGroupFlatMetadata({
      ...args,
      objectName: 'opportunity',
      context: {
        viewName: 'byStage',
        viewGroupName: 'warm',
        fieldName: 'stage',
        isVisible: true,
        fieldValue: 'WARM',
        position: 3,
      },
    }),
    byStageMeeting: createStandardViewGroupFlatMetadata({
      ...args,
      objectName: 'opportunity',
      context: {
        viewName: 'byStage',
        viewGroupName: 'meeting',
        fieldName: 'stage',
        isVisible: true,
        fieldValue: 'MEETING',
        position: 4,
      },
    }),
    byStageActivePartner: createStandardViewGroupFlatMetadata({
      ...args,
      objectName: 'opportunity',
      context: {
        viewName: 'byStage',
        viewGroupName: 'activePartner',
        fieldName: 'stage',
        isVisible: true,
        fieldValue: 'ACTIVE_PARTNER',
        position: 5,
      },
    }),
    byStageDormant: createStandardViewGroupFlatMetadata({
      ...args,
      objectName: 'opportunity',
      context: {
        viewName: 'byStage',
        viewGroupName: 'dormant',
        fieldName: 'stage',
        isVisible: true,
        fieldValue: 'DORMANT',
        position: 6,
      },
    }),
    byStageDoNotContact: createStandardViewGroupFlatMetadata({
      ...args,
      objectName: 'opportunity',
      context: {
        viewName: 'byStage',
        viewGroupName: 'doNotContact',
        fieldName: 'stage',
        isVisible: true,
        fieldValue: 'DO_NOT_CONTACT',
        position: 7,
      },
    }),
  };
};
