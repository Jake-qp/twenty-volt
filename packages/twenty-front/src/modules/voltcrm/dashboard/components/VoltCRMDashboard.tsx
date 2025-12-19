import styled from '@emotion/styled';
import {
  IconBolt,
  IconCheckbox,
  IconPhoto,
  IconFolder,
  IconListCheck,
  IconRocket,
} from 'twenty-ui/display';

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(6)};
  padding: ${({ theme }) => theme.spacing(6)};
  max-width: 1200px;
  margin: 0 auto;
`;

const StyledHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const StyledTitle = styled.h1`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(2)};
  font-size: ${({ theme }) => theme.font.size.xl};
  font-weight: ${({ theme }) => theme.font.weight.semiBold};
  color: ${({ theme }) => theme.font.color.primary};
  margin: 0;
`;

const StyledSubtitle = styled.p`
  font-size: ${({ theme }) => theme.font.size.md};
  color: ${({ theme }) => theme.font.color.secondary};
  margin: 0;
`;

const StyledGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: ${({ theme }) => theme.spacing(4)};
`;

const StyledCard = styled.div`
  background: ${({ theme }) => theme.background.primary};
  border: 1px solid ${({ theme }) => theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.md};
  padding: ${({ theme }) => theme.spacing(5)};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(3)};
`;

const StyledCardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const StyledCardIcon = styled.div<{ color: string }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.border.radius.sm};
  background: ${({ color }) => color}20;
  color: ${({ color }) => color};
`;

const StyledCardTitle = styled.h3`
  font-size: ${({ theme }) => theme.font.size.md};
  font-weight: ${({ theme }) => theme.font.weight.semiBold};
  color: ${({ theme }) => theme.font.color.primary};
  margin: 0;
`;

const StyledCardDescription = styled.p`
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.font.color.secondary};
  margin: 0;
  line-height: 1.5;
`;

const StyledChecklist = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const StyledChecklistTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(2)};
  font-size: ${({ theme }) => theme.font.size.lg};
  font-weight: ${({ theme }) => theme.font.weight.semiBold};
  color: ${({ theme }) => theme.font.color.primary};
  margin: 0;
`;

const StyledChecklistItem = styled.div<{ completed?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(2)};
  padding: ${({ theme }) => theme.spacing(3)};
  background: ${({ theme, completed }) =>
    completed
      ? theme.background.transparent.lighter
      : theme.background.primary};
  border: 1px solid ${({ theme }) => theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.sm};
  color: ${({ theme, completed }) =>
    completed ? theme.font.color.light : theme.font.color.primary};
  text-decoration: ${({ completed }) => (completed ? 'line-through' : 'none')};
`;

const StyledCheckbox = styled.div<{ completed?: boolean }>`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 2px solid
    ${({ theme, completed }) =>
      completed ? theme.color.green : theme.border.color.medium};
  background: ${({ theme, completed }) =>
    completed ? theme.color.green : 'transparent'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 12px;
`;

export const VoltCRMDashboard = () => {
  return (
    <StyledContainer>
      <StyledHeader>
        <StyledTitle>
          <IconBolt size={28} />
          Welcome to VoltCRM
        </StyledTitle>
        <StyledSubtitle>
          Your partner outreach and relationship management system. Start by
          exploring your sample data below, then customize for your business.
        </StyledSubtitle>
      </StyledHeader>

      <StyledGrid>
        <StyledCard>
          <StyledCardHeader>
            <StyledCardIcon color="#3B82F6">
              <IconPhoto size={20} />
            </StyledCardIcon>
            <StyledCardTitle>Assets</StyledCardTitle>
          </StyledCardHeader>
          <StyledCardDescription>
            Proof content from past jobs: photos, reviews, case studies, and
            testimonials. Use these to personalize your outreach.
          </StyledCardDescription>
        </StyledCard>

        <StyledCard>
          <StyledCardHeader>
            <StyledCardIcon color="#8B5CF6">
              <IconFolder size={20} />
            </StyledCardIcon>
            <StyledCardTitle>Proof Packs</StyledCardTitle>
          </StyledCardHeader>
          <StyledCardDescription>
            Curated collections of 3-7 assets per niche. Each pack includes the
            best proof points for specific trade types.
          </StyledCardDescription>
        </StyledCard>

        <StyledCard>
          <StyledCardHeader>
            <StyledCardIcon color="#10B981">
              <IconListCheck size={20} />
            </StyledCardIcon>
            <StyledCardTitle>VA Queue</StyledCardTitle>
          </StyledCardHeader>
          <StyledCardDescription>
            View tasks created by automated workflows. Your VA can work through
            these to execute your outreach cadence.
          </StyledCardDescription>
        </StyledCard>

        <StyledCard>
          <StyledCardHeader>
            <StyledCardIcon color="#F59E0B">
              <IconRocket size={20} />
            </StyledCardIcon>
            <StyledCardTitle>Workflows</StyledCardTitle>
          </StyledCardHeader>
          <StyledCardDescription>
            Automated playbooks that create tasks when opportunities change
            stage. See them in Settings &gt; Workflows.
          </StyledCardDescription>
        </StyledCard>
      </StyledGrid>

      <StyledChecklist>
        <StyledChecklistTitle>
          <IconCheckbox size={24} />
          Getting Started Checklist
        </StyledChecklistTitle>

        <StyledChecklistItem completed>
          <StyledCheckbox completed>✓</StyledCheckbox>
          Review sample companies in the Companies list
        </StyledChecklistItem>

        <StyledChecklistItem completed>
          <StyledCheckbox completed>✓</StyledCheckbox>
          Explore sample assets in the Asset Library
        </StyledChecklistItem>

        <StyledChecklistItem>
          <StyledCheckbox />
          Move a company to &quot;Outreach Active&quot; stage
        </StyledChecklistItem>

        <StyledChecklistItem>
          <StyledCheckbox />
          Watch the workflow create your first tasks
        </StyledChecklistItem>

        <StyledChecklistItem>
          <StyledCheckbox />
          Import your own prospects via CSV
        </StyledChecklistItem>

        <StyledChecklistItem>
          <StyledCheckbox />
          Add your own proof assets
        </StyledChecklistItem>
      </StyledChecklist>
    </StyledContainer>
  );
};
