import styled from '@emotion/styled';
import { IconListCheck, IconInfoCircle } from 'twenty-ui/display';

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

const StyledInfoCard = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing(3)};
  padding: ${({ theme }) => theme.spacing(4)};
  background: ${({ theme }) => theme.background.transparent.lighter};
  border: 1px solid ${({ theme }) => theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.md};
`;

const StyledInfoIcon = styled.div`
  color: ${({ theme }) => theme.color.blue};
  flex-shrink: 0;
`;

const StyledInfoContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const StyledInfoTitle = styled.h3`
  font-size: ${({ theme }) => theme.font.size.md};
  font-weight: ${({ theme }) => theme.font.weight.semiBold};
  color: ${({ theme }) => theme.font.color.primary};
  margin: 0;
`;

const StyledInfoDescription = styled.p`
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.font.color.secondary};
  margin: 0;
  line-height: 1.6;
`;

const StyledLink = styled.a`
  color: ${({ theme }) => theme.color.blue};
  text-decoration: none;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

export const VAQueuePage = () => {
  return (
    <StyledContainer>
      <StyledHeader>
        <StyledTitle>
          <IconListCheck size={28} />
          VA Queue
        </StyledTitle>
        <StyledSubtitle>
          Tasks created by automated workflows for your virtual assistant to
          process.
        </StyledSubtitle>
      </StyledHeader>

      <StyledInfoCard>
        <StyledInfoIcon>
          <IconInfoCircle size={24} />
        </StyledInfoIcon>
        <StyledInfoContent>
          <StyledInfoTitle>How the VA Queue Works</StyledInfoTitle>
          <StyledInfoDescription>
            When an opportunity moves to the &quot;Outreach Active&quot; stage,
            the Partner Outreach Playbook automatically creates a sequence of
            tasks:
            <br />
            <br />
            <strong>[Day 0]</strong> Send Intro Email
            <br />
            <strong>[Day 3]</strong> Follow-up Call
            <br />
            <strong>[Day 7]</strong> Send Follow-up Email
            <br />
            <strong>[Day 14]</strong> Final Outreach
            <br />
            <br />
            Your VA can view all pending tasks in the{' '}
            <StyledLink href="/objects/tasks">Tasks</StyledLink> page and work
            through them in order. Each task includes detailed instructions on
            what to do.
          </StyledInfoDescription>
        </StyledInfoContent>
      </StyledInfoCard>
    </StyledContainer>
  );
};
