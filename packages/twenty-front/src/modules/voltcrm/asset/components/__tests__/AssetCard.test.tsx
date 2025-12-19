import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@emotion/react';
import { THEME_LIGHT } from 'twenty-ui/theme';

import { AssetCard } from '../AssetCard';
import { type Asset } from '@/voltcrm/asset/types/Asset';

const mockAsset: Asset = {
  id: 'asset-1',
  name: 'Test Asset',
  nicheTags: ['PLUMBER', 'HVAC'],
  workTags: ['REPAIR'],
  problem: 'Leaking pipe',
  fix: 'Replaced pipe section',
  outcome: 'No more leaks',
  city: 'Austin',
  state: 'TX',
  jobDate: '2024-01-15',
  sourceRef: 'REF-001',
  status: 'DRAFT',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  __typename: 'VoltcrmAsset',
};

const renderWithTheme = (component: React.ReactElement) => {
  return render(<ThemeProvider theme={THEME_LIGHT}>{component}</ThemeProvider>);
};

describe('AssetCard', () => {
  it('should render asset name', () => {
    const onClick = jest.fn();
    renderWithTheme(<AssetCard asset={mockAsset} onClick={onClick} />);

    expect(screen.getByText('Test Asset')).toBeInTheDocument();
  });

  it('should render description from problem and fix', () => {
    const onClick = jest.fn();
    renderWithTheme(<AssetCard asset={mockAsset} onClick={onClick} />);

    expect(
      screen.getByText('Leaking pipe → Replaced pipe section'),
    ).toBeInTheDocument();
  });

  it('should render niche tags', () => {
    const onClick = jest.fn();
    renderWithTheme(<AssetCard asset={mockAsset} onClick={onClick} />);

    expect(screen.getByText('Plumber')).toBeInTheDocument();
    expect(screen.getByText('HVAC')).toBeInTheDocument();
  });

  it('should render status tag', () => {
    const onClick = jest.fn();
    renderWithTheme(<AssetCard asset={mockAsset} onClick={onClick} />);

    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const onClick = jest.fn();
    renderWithTheme(<AssetCard asset={mockAsset} onClick={onClick} />);

    fireEvent.click(screen.getByText('Test Asset'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should show +N tag when more than 2 niche tags', () => {
    const assetWithManyTags: Asset = {
      ...mockAsset,
      nicheTags: ['PLUMBER', 'HVAC', 'GC', 'REMODELER'],
    };
    const onClick = jest.fn();
    renderWithTheme(<AssetCard asset={assetWithManyTags} onClick={onClick} />);

    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('should show "Untitled Asset" when name is empty', () => {
    const assetWithoutName: Asset = {
      ...mockAsset,
      name: '',
    };
    const onClick = jest.fn();
    renderWithTheme(<AssetCard asset={assetWithoutName} onClick={onClick} />);

    expect(screen.getByText('Untitled Asset')).toBeInTheDocument();
  });

  it('should show "No description" when problem and fix are empty', () => {
    const assetWithoutDescription: Asset = {
      ...mockAsset,
      problem: null,
      fix: null,
    };
    const onClick = jest.fn();
    renderWithTheme(
      <AssetCard asset={assetWithoutDescription} onClick={onClick} />,
    );

    expect(screen.getByText('No description')).toBeInTheDocument();
  });
});
