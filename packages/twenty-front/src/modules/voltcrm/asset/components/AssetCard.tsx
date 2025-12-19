import styled from '@emotion/styled';
import { IconPhoto } from 'twenty-ui/display';
import { Tag, type TagColor } from 'twenty-ui/components';

import {
  type Asset,
  ASSET_NICHE_TAG_OPTIONS,
  ASSET_STATUS_OPTIONS,
} from '@/voltcrm/asset/types/Asset';

type AssetCardProps = {
  asset: Asset;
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

const StyledThumbnail = styled.div`
  height: 120px;
  background-color: ${({ theme }) => theme.background.tertiary};
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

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

export const AssetCard = ({ asset, onClick, isSelected }: AssetCardProps) => {
  const { name, nicheTags, status, problem, fix } = asset;

  // Build description from problem/fix
  const description =
    [problem, fix].filter(Boolean).join(' → ') || 'No description';

  return (
    <StyledCard onClick={onClick} isSelected={isSelected}>
      <StyledThumbnail>
        <IconPhoto size={32} />
      </StyledThumbnail>
      <StyledContent>
        <StyledName>{name || 'Untitled Asset'}</StyledName>
        <StyledDescription>{description}</StyledDescription>
        <StyledTags>
          {nicheTags
            ?.slice(0, 2)
            .map((tag) => (
              <Tag
                key={tag}
                color={getTagColor(tag, ASSET_NICHE_TAG_OPTIONS)}
                text={getTagLabel(tag, ASSET_NICHE_TAG_OPTIONS)}
              />
            ))}
          {nicheTags && nicheTags.length > 2 && (
            <Tag color="gray" text={`+${nicheTags.length - 2}`} />
          )}
          <Tag
            color={getTagColor(status, ASSET_STATUS_OPTIONS)}
            text={getTagLabel(status, ASSET_STATUS_OPTIONS)}
          />
        </StyledTags>
      </StyledContent>
    </StyledCard>
  );
};
