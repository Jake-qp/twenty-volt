import { renderHook, act } from '@testing-library/react';

import { useCreateAsset } from '../useCreateAsset';

jest.mock('@/object-record/hooks/useCreateOneRecord', () => ({
  useCreateOneRecord: jest.fn(),
}));

describe('useCreateAsset', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return createAsset function and loading state', () => {
    const mockCreateOneRecord = jest.fn();

    const useCreateOneRecordMock = jest.requireMock(
      '@/object-record/hooks/useCreateOneRecord',
    );
    useCreateOneRecordMock.useCreateOneRecord.mockReturnValue({
      createOneRecord: mockCreateOneRecord,
      loading: false,
    });

    const { result } = renderHook(() => useCreateAsset());

    expect(result.current.createAsset).toBeDefined();
    expect(result.current.loading).toBe(false);
  });

  it('should call createOneRecord with correct parameters', async () => {
    const mockCreatedAsset = {
      id: '1',
      name: 'Test Asset',
      nicheTags: ['PLUMBER'],
      status: 'DRAFT',
    };
    const mockCreateOneRecord = jest.fn().mockResolvedValue(mockCreatedAsset);

    const useCreateOneRecordMock = jest.requireMock(
      '@/object-record/hooks/useCreateOneRecord',
    );
    useCreateOneRecordMock.useCreateOneRecord.mockReturnValue({
      createOneRecord: mockCreateOneRecord,
      loading: false,
    });

    const { result } = renderHook(() => useCreateAsset());

    let createdAsset;
    await act(async () => {
      createdAsset = await result.current.createAsset({
        name: 'Test Asset',
        nicheTags: ['PLUMBER'],
      });
    });

    expect(mockCreateOneRecord).toHaveBeenCalledWith({
      name: 'Test Asset',
      nicheTags: ['PLUMBER'],
      status: 'DRAFT',
    });
    expect(createdAsset).toEqual(mockCreatedAsset);
  });

  it('should use voltcrmAsset as object name', () => {
    const useCreateOneRecordMock = jest.requireMock(
      '@/object-record/hooks/useCreateOneRecord',
    );
    useCreateOneRecordMock.useCreateOneRecord.mockReturnValue({
      createOneRecord: jest.fn(),
      loading: false,
    });

    renderHook(() => useCreateAsset());

    expect(useCreateOneRecordMock.useCreateOneRecord).toHaveBeenCalledWith(
      expect.objectContaining({
        objectNameSingular: 'voltcrmAsset',
        shouldMatchRootQueryFilter: true,
      }),
    );
  });

  it('should default status to DRAFT when not provided', async () => {
    const mockCreateOneRecord = jest.fn().mockResolvedValue({});

    const useCreateOneRecordMock = jest.requireMock(
      '@/object-record/hooks/useCreateOneRecord',
    );
    useCreateOneRecordMock.useCreateOneRecord.mockReturnValue({
      createOneRecord: mockCreateOneRecord,
      loading: false,
    });

    const { result } = renderHook(() => useCreateAsset());

    await act(async () => {
      await result.current.createAsset({
        name: 'Test Asset',
      });
    });

    expect(mockCreateOneRecord).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'DRAFT',
      }),
    );
  });
});
