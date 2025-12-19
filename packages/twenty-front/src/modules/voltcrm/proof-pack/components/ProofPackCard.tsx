import styled from '@emotion/styled';
import { IconFolder } from 'twenty-ui/display';
import { Tag, type TagColor } from 'twenty-ui/components';

import { ASSET_NICHE_TAG_OPTIONS } from '@/voltcrm/asset/types/Asset';
import { type ProofPack } from '@/voltcrm/proof-pack/types/ProofPack';

type ProofPackCardProps = {
  proofPack: ProofPack;
  onClick: () => void;
  isSelected?: boolean;
};

const StyledCard = styled.div<{ isSelected?: boolean }>`
  background-color: ${({ theme }) => theme.background.secondary};
  border: 1px solid
    ${({ theme, isSelected }) =>
      isSelected ? theme.color.blue : theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.sm};
  cursor: pointer;
  overflow: hidden;
  transition: border-color 160ms ease-in-out;

  &:hover {
    border-color: ${({ theme, isSelected }) =>
      isSelected ? theme.color.blue : theme.border.color.strong};
  }
`;

const StyledIconContainer = styled.div`
  height: 80px;
  background-color: ${({ theme }) => theme.background.tertiary};
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    color: ${({ theme }) => theme.font.color.tertiary};
  }
`;

const StyledContent = styled.div`
  padding: ${({ theme }) => theme.spacing(3)};
`;

const StyledName = styled.div`
  font-size: ${({ theme }) => theme.font.size.md};
  font-weight: ${({ theme }) => theme.font.weight.medium};
  color: ${({ theme }) => theme.font.color.primary};
  margin-bottom: ${({ theme }) => theme.spacing(2)};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const StyledDescription = styled.div`
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.font.color.secondary};
  margin-bottom: ${({ theme }) => theme.spacing(2)};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const StyledTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing(1)};
`;

const getTagColor = (
  value: string,
  options: { value: string; color: string }[],
): TagColor => {
  const option = options.find((opt) => opt.value === value);
  return (option?.color as TagColor) ?? 'gray';
};

const getTagLabel = (
  value: string,
  options: { value: string; label: string }[],
): string => {
  const option = options.find((opt) => opt.value === value);
  return option?.label ?? value;
};

export const ProofPackCard = ({
  proofPack,
  onClick,
  isSelected,
}: ProofPackCardProps) => {
  const { name, nicheTags, introParagraph } = proofPack;

  // Strip HTML tags from intro paragraph for preview
  const previewText = introParagraph
    ? introParagraph.replace(/<[^>]*>/g, '').substring(0, 100)
    : 'No description';

  return (
    <StyledCard onClick={onClick} isSelected={isSelected}>
      <StyledIconContainer>
        <IconFolder size={32} />
      </StyledIconContainer>
      <StyledContent>
        <StyledName>{name || 'Untitled Pack'}</StyledName>
        <StyledDescription>{previewText}</StyledDescription>
        <StyledTags>
          {nicheTags
            ?.slice(0, 3)
            .map((tag) => (
              <Tag
                key={tag}
                color={getTagColor(tag, ASSET_NICHE_TAG_OPTIONS)}
                text={getTagLabel(tag, ASSET_NICHE_TAG_OPTIONS)}
              />
            ))}
          {nicheTags && nicheTags.length > 3 && (
            <Tag color="gray" text={`+${nicheTags.length - 3}`} />
          )}
        </StyledTags>
      </StyledContent>
    </StyledCard>
  );
};
