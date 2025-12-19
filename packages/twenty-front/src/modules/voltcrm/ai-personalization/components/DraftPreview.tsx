import styled from '@emotion/styled';
import { useCallback } from 'react';

import { Button } from '@/ui/input/button/components/Button';
import { type GeneratedDraft } from '@/voltcrm/ai-personalization/hooks/useGenerateDraft';
import { IconCheck, IconCopy, IconRefresh } from 'twenty-ui/display';

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(4)};
  padding: ${({ theme }) => theme.spacing(4)};
`;

const StyledSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const StyledLabel = styled.div`
  color: ${({ theme }) => theme.font.color.secondary};
  font-size: ${({ theme }) => theme.font.size.sm};
  font-weight: ${({ theme }) => theme.font.weight.medium};
`;

const StyledContent = styled.div`
  background: ${({ theme }) => theme.background.secondary};
  border-radius: ${({ theme }) => theme.border.radius.md};
  padding: ${({ theme }) => theme.spacing(3)};
  font-size: ${({ theme }) => theme.font.size.md};
  line-height: 1.5;
  white-space: pre-wrap;
`;

const StyledSubjectContent = styled(StyledContent)`
  font-weight: ${({ theme }) => theme.font.weight.medium};
`;

const StyledButtonRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing(2)};
  justify-content: flex-end;
`;

const StyledCopyButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.font.color.tertiary};
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing(1)};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(1)};
  font-size: ${({ theme }) => theme.font.size.sm};

  &:hover {
    color: ${({ theme }) => theme.font.color.primary};
  }
`;

const StyledSectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

type DraftPreviewProps = {
  draft: GeneratedDraft;
  onRegenerate: () => void;
  onSave: () => void;
  isSaving?: boolean;
};

export const DraftPreview = ({
  draft,
  onRegenerate,
  onSave,
  isSaving,
}: DraftPreviewProps) => {
  const copyToClipboard = useCallback((text: string, _label: string) => {
    navigator.clipboard.writeText(text);
    // Could add a toast notification here
  }, []);

  const copyAll = useCallback(() => {
    const fullText = [
      draft.subject ? `Subject: ${draft.subject}` : '',
      '',
      draft.openingLine,
      '',
      draft.body,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(fullText);
  }, [draft]);

  return (
    <StyledContainer>
      {draft.subject && (
        <StyledSection>
          <StyledSectionHeader>
            <StyledLabel>Subject Line</StyledLabel>
            <StyledCopyButton
              onClick={() => copyToClipboard(draft.subject || '', 'Subject')}
            >
              <IconCopy size={14} />
              Copy
            </StyledCopyButton>
          </StyledSectionHeader>
          <StyledSubjectContent>{draft.subject}</StyledSubjectContent>
        </StyledSection>
      )}

      <StyledSection>
        <StyledSectionHeader>
          <StyledLabel>Opening Line</StyledLabel>
          <StyledCopyButton
            onClick={() => copyToClipboard(draft.openingLine, 'Opening')}
          >
            <IconCopy size={14} />
            Copy
          </StyledCopyButton>
        </StyledSectionHeader>
        <StyledContent>{draft.openingLine}</StyledContent>
      </StyledSection>

      <StyledSection>
        <StyledSectionHeader>
          <StyledLabel>Message Body</StyledLabel>
          <StyledCopyButton onClick={() => copyToClipboard(draft.body, 'Body')}>
            <IconCopy size={14} />
            Copy
          </StyledCopyButton>
        </StyledSectionHeader>
        <StyledContent>{draft.body}</StyledContent>
      </StyledSection>

      <StyledSection>
        <StyledLabel>Call to Action Used</StyledLabel>
        <StyledContent>{draft.ctaUsed}</StyledContent>
      </StyledSection>

      <StyledButtonRow>
        <Button
          title="Copy All"
          variant="secondary"
          Icon={IconCopy}
          onClick={copyAll}
        />
        <Button
          title="Regenerate"
          variant="secondary"
          Icon={IconRefresh}
          onClick={onRegenerate}
        />
        <Button
          title="Save Draft"
          variant="primary"
          accent="blue"
          Icon={IconCheck}
          onClick={onSave}
          disabled={isSaving}
        />
      </StyledButtonRow>
    </StyledContainer>
  );
};
