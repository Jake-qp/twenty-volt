import { useEffect } from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import { useSelectedRecordIdOrThrow } from '@/action-menu/actions/record-actions/single-record/hooks/useSelectedRecordIdOrThrow';
import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import { DraftGeneratorModal } from '@/voltcrm/ai-personalization/components/DraftGeneratorModal';
import { draftGeneratorModalOpenState } from '@/voltcrm/ai-personalization/states/draftGeneratorState';

export const GenerateDraftAction = () => {
  const setModalOpen = useSetRecoilState(draftGeneratorModalOpenState);
  const recordId = useSelectedRecordIdOrThrow();
  const record = useRecoilValue(recordStoreFamilyState(recordId));

  // Get task targets for contact/company context
  const taskTargets = record?.taskTargets as
    | Array<{ personId?: string; companyId?: string }>
    | undefined;
  const firstTarget = taskTargets?.[0];

  // Open modal on mount
  useEffect(() => {
    setModalOpen(true);
  }, [setModalOpen]);

  return (
    <DraftGeneratorModal
      taskId={recordId}
      contactId={firstTarget?.personId}
      companyId={firstTarget?.companyId}
    />
  );
};
