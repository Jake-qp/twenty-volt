import { renderHook } from '@testing-library/react';

import { useCreateProofPack } from '../useCreateProofPack';

jest.mock('@/object-record/hooks/useCreateOneRecord', () => ({
  useCreateOneRecord: jest.fn(),
}));

describe('useCreateProofPack', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call useCreateOneRecord with correct object name', () => {
    const mockCreateOneRecord = jest.fn();
    const useCreateOneRecordMock = jest.requireMock(
      '@/object-record/hooks/useCreateOneRecord',
    );
    useCreateOneRecordMock.useCreateOneRecord.mockReturnValue({
      createOneRecord: mockCreateOneRecord,
    });

    renderHook(() => useCreateProofPack());

    expect(useCreateOneRecordMock.useCreateOneRecord).toHaveBeenCalledWith({
      objectNameSingular: 'voltcrmProofPack',
    });
  });

  it('should return createProofPack function', () => {
    const mockCreateOneRecord = jest.fn();
    const useCreateOneRecordMock = jest.requireMock(
      '@/object-record/hooks/useCreateOneRecord',
    );
    useCreateOneRecordMock.useCreateOneRecord.mockReturnValue({
      createOneRecord: mockCreateOneRecord,
    });

    const { result } = renderHook(() => useCreateProofPack());

    expect(result.current.createProofPack).toBeDefined();
    expect(typeof result.current.createProofPack).toBe('function');
  });

  it('should call createOneRecord when createProofPack is called', async () => {
    const mockCreateOneRecord = jest.fn().mockResolvedValue({
      id: 'new-pack-id',
      name: 'New Pack',
    });
    const useCreateOneRecordMock = jest.requireMock(
      '@/object-record/hooks/useCreateOneRecord',
    );
    useCreateOneRecordMock.useCreateOneRecord.mockReturnValue({
      createOneRecord: mockCreateOneRecord,
    });

    const { result } = renderHook(() => useCreateProofPack());

    const proofPackData = {
      name: 'New Pack',
      nicheTags: ['PLUMBER'],
      introParagraph: '<p>Test intro</p>',
    };

    await result.current.createProofPack(proofPackData);

    expect(mockCreateOneRecord).toHaveBeenCalledWith(proofPackData);
  });
});
