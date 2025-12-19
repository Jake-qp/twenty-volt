import { renderHook } from '@testing-library/react';

import { useAssets } from '../useAssets';

jest.mock('@/object-record/hooks/useFindManyRecords', () => ({
  useFindManyRecords: jest.fn(),
}));

jest.mock('recoil', () => ({
  ...jest.requireActual('recoil'),
  useRecoilValue: jest.fn(),
}));

describe('useAssets', () => {
  beforeEach(() => {
    const recoilMock = jest.requireMock('recoil');
    // Default filter state values
    recoilMock.useRecoilValue
      .mockReturnValueOnce([]) // nicheFilter
      .mockReturnValueOnce('ALL') // statusFilter
      .mockReturnValueOnce(''); // searchQuery
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return assets from useFindManyRecords', () => {
    const mockAssets = [
      {
        id: '1',
        name: 'Test Asset',
        nicheTags: ['PLUMBER'],
        status: 'DRAFT',
      },
      {
        id: '2',
        name: 'Another Asset',
        nicheTags: ['HVAC'],
        status: 'APPROVED',
      },
    ];

    const useFindManyRecordsMock = jest.requireMock(
      '@/object-record/hooks/useFindManyRecords',
    );
    useFindManyRecordsMock.useFindManyRecords.mockReturnValue({
      records: mockAssets,
      loading: false,
      error: undefined,
      totalCount: 2,
      fetchMoreRecords: jest.fn(),
      hasNextPage: false,
      refetch: jest.fn(),
    });

    const { result } = renderHook(() => useAssets());

    expect(result.current.assets).toEqual(mockAssets);
    expect(result.current.loading).toBe(false);
    expect(result.current.totalCount).toBe(2);
  });

  it('should handle empty assets list', () => {
    const useFindManyRecordsMock = jest.requireMock(
      '@/object-record/hooks/useFindManyRecords',
    );
    useFindManyRecordsMock.useFindManyRecords.mockReturnValue({
      records: [],
      loading: false,
      error: undefined,
      totalCount: 0,
      fetchMoreRecords: jest.fn(),
      hasNextPage: false,
      refetch: jest.fn(),
    });

    const { result } = renderHook(() => useAssets());

    expect(result.current.assets).toEqual([]);
    expect(result.current.totalCount).toBe(0);
  });

  it('should handle loading state', () => {
    const useFindManyRecordsMock = jest.requireMock(
      '@/object-record/hooks/useFindManyRecords',
    );
    useFindManyRecordsMock.useFindManyRecords.mockReturnValue({
      records: [],
      loading: true,
      error: undefined,
      totalCount: 0,
      fetchMoreRecords: jest.fn(),
      hasNextPage: false,
      refetch: jest.fn(),
    });

    const { result } = renderHook(() => useAssets());

    expect(result.current.loading).toBe(true);
  });

  it('should call useFindManyRecords with correct object name', () => {
    const useFindManyRecordsMock = jest.requireMock(
      '@/object-record/hooks/useFindManyRecords',
    );
    useFindManyRecordsMock.useFindManyRecords.mockReturnValue({
      records: [],
      loading: false,
      error: undefined,
      totalCount: 0,
      fetchMoreRecords: jest.fn(),
      hasNextPage: false,
      refetch: jest.fn(),
    });

    renderHook(() => useAssets());

    expect(useFindManyRecordsMock.useFindManyRecords).toHaveBeenCalledWith(
      expect.objectContaining({
        objectNameSingular: 'voltcrmAsset',
        orderBy: [{ createdAt: 'DescNullsFirst' }],
      }),
    );
  });
});
