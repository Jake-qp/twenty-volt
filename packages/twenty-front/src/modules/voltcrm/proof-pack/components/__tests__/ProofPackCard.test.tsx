import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@emotion/react';
import { THEME_LIGHT } from 'twenty-ui/theme';

import { ProofPackCard } from '../ProofPackCard';
import { type ProofPack } from '@/voltcrm/proof-pack/types/ProofPack';

const mockProofPack: ProofPack = {
  id: 'pack-1',
  name: 'Test Proof Pack',
  nicheTags: ['PLUMBER', 'HVAC'],
  introParagraph: '<p>This is a test intro paragraph for the proof pack.</p>',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  __typename: 'VoltcrmProofPack',
};

const renderWithTheme = (component: React.ReactElement) => {
  return render(<ThemeProvider theme={THEME_LIGHT}>{component}</ThemeProvider>);
};

describe('ProofPackCard', () => {
  it('should render proof pack name', () => {
    const onClick = jest.fn();
    renderWithTheme(
      <ProofPackCard proofPack={mockProofPack} onClick={onClick} />,
    );

    expect(screen.getByText('Test Proof Pack')).toBeInTheDocument();
  });

  it('should render intro paragraph without HTML tags', () => {
    const onClick = jest.fn();
    renderWithTheme(
      <ProofPackCard proofPack={mockProofPack} onClick={onClick} />,
    );

    expect(
      screen.getByText('This is a test intro paragraph for the proof pack.'),
    ).toBeInTheDocument();
  });

  it('should render niche tags', () => {
    const onClick = jest.fn();
    renderWithTheme(
      <ProofPackCard proofPack={mockProofPack} onClick={onClick} />,
    );

    expect(screen.getByText('Plumber')).toBeInTheDocument();
    expect(screen.getByText('HVAC')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const onClick = jest.fn();
    renderWithTheme(
      <ProofPackCard proofPack={mockProofPack} onClick={onClick} />,
    );

    fireEvent.click(screen.getByText('Test Proof Pack'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should show +N tag when more than 3 niche tags', () => {
    const packWithManyTags: ProofPack = {
      ...mockProofPack,
      nicheTags: ['PLUMBER', 'HVAC', 'GC', 'REMODELER', 'OTHER'],
    };
    const onClick = jest.fn();
    renderWithTheme(
      <ProofPackCard proofPack={packWithManyTags} onClick={onClick} />,
    );

    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('should show "Untitled Pack" when name is empty', () => {
    const packWithoutName: ProofPack = {
      ...mockProofPack,
      name: '',
    };
    const onClick = jest.fn();
    renderWithTheme(
      <ProofPackCard proofPack={packWithoutName} onClick={onClick} />,
    );

    expect(screen.getByText('Untitled Pack')).toBeInTheDocument();
  });

  it('should show "No description" when introParagraph is null', () => {
    const packWithoutIntro: ProofPack = {
      ...mockProofPack,
      introParagraph: null,
    };
    const onClick = jest.fn();
    renderWithTheme(
      <ProofPackCard proofPack={packWithoutIntro} onClick={onClick} />,
    );

    expect(screen.getByText('No description')).toBeInTheDocument();
  });
});
