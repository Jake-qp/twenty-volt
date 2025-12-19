import { renderHook } from '@testing-library/react';

import { useProofPacks } from '../useProofPacks';

jest.mock('@/object-record/hooks/useFindManyRecords', () => ({
  useFindManyRecords: jest.fn(),
}));

describe('useProofPacks', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call useFindManyRecords with correct object name', () => {
    const useFindManyRecordsMock = jest.requireMock(
      '@/object-record/hooks/useFindManyRecords',
    );
    useFindManyRecordsMock.useFindManyRecords.mockReturnValue({
      records: [],
      loading: false,
      fetchMoreRecords: jest.fn(),
      hasNextPage: false,
      totalCount: 0,
      error: undefined,
      refetch: jest.fn(),
    });

    renderHook(() => useProofPacks({}));

    expect(useFindManyRecordsMock.useFindManyRecords).toHaveBeenCalledWith(
      expect.objectContaining({
        objectNameSingular: 'voltcrmProofPack',
      }),
    );
  });

  it('should return proofPacks array', () => {
    const mockProofPacks = [
      {
        id: 'pack-1',
        name: 'Test Pack',
        nicheTags: ['PLUMBER'],
        introParagraph: '<p>Test intro</p>',
      },
    ];

    const useFindManyRecordsMock = jest.requireMock(
      '@/object-record/hooks/useFindManyRecords',
    );
    useFindManyRecordsMock.useFindManyRecords.mockReturnValue({
      records: mockProofPacks,
      loading: false,
      fetchMoreRecords: jest.fn(),
      hasNextPage: false,
      totalCount: 1,
      error: undefined,
      refetch: jest.fn(),
    });

    const { result } = renderHook(() => useProofPacks({}));

    expect(result.current.proofPacks).toEqual(mockProofPacks);
  });

  it('should return loading state', () => {
    const useFindManyRecordsMock = jest.requireMock(
      '@/object-record/hooks/useFindManyRecords',
    );
    useFindManyRecordsMock.useFindManyRecords.mockReturnValue({
      records: [],
      loading: true,
      fetchMoreRecords: jest.fn(),
      hasNextPage: false,
      totalCount: 0,
      error: undefined,
      refetch: jest.fn(),
    });

    const { result } = renderHook(() => useProofPacks({}));

    expect(result.current.loading).toBe(true);
  });

  it('should apply niche filter when provided', () => {
    const useFindManyRecordsMock = jest.requireMock(
      '@/object-record/hooks/useFindManyRecords',
    );
    useFindManyRecordsMock.useFindManyRecords.mockReturnValue({
      records: [],
      loading: false,
      fetchMoreRecords: jest.fn(),
      hasNextPage: false,
      totalCount: 0,
      error: undefined,
      refetch: jest.fn(),
    });

    renderHook(() => useProofPacks({ nicheFilter: ['PLUMBER', 'HVAC'] }));

    expect(useFindManyRecordsMock.useFindManyRecords).toHaveBeenCalledWith(
      expect.objectContaining({
        filter: expect.objectContaining({
          nicheTags: { containsAny: ['PLUMBER', 'HVAC'] },
        }),
      }),
    );
  });
});
