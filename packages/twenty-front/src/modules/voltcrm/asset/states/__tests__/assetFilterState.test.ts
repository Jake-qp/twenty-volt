import { renderHook, act } from '@testing-library/react';
import { RecoilRoot, useRecoilState } from 'recoil';

import {
  assetNicheFilterState,
  assetStatusFilterState,
  assetSearchQueryState,
  selectedAssetIdState,
} from '../assetFilterState';

describe('assetFilterState', () => {
  describe('assetNicheFilterState', () => {
    it('should have default value of empty array', () => {
      const { result } = renderHook(
        () => useRecoilState(assetNicheFilterState),
        { wrapper: RecoilRoot },
      );

      expect(result.current[0]).toEqual([]);
    });

    it('should update when set', () => {
      const { result } = renderHook(
        () => useRecoilState(assetNicheFilterState),
        { wrapper: RecoilRoot },
      );

      act(() => {
        result.current[1](['PLUMBER', 'HVAC']);
      });

      expect(result.current[0]).toEqual(['PLUMBER', 'HVAC']);
    });
  });

  describe('assetStatusFilterState', () => {
    it('should have default value of ALL', () => {
      const { result } = renderHook(
        () => useRecoilState(assetStatusFilterState),
        { wrapper: RecoilRoot },
      );

      expect(result.current[0]).toBe('ALL');
    });

    it('should update when set to DRAFT', () => {
      const { result } = renderHook(
        () => useRecoilState(assetStatusFilterState),
        { wrapper: RecoilRoot },
      );

      act(() => {
        result.current[1]('DRAFT');
      });

      expect(result.current[0]).toBe('DRAFT');
    });

    it('should update when set to APPROVED', () => {
      const { result } = renderHook(
        () => useRecoilState(assetStatusFilterState),
        { wrapper: RecoilRoot },
      );

      act(() => {
        result.current[1]('APPROVED');
      });

      expect(result.current[0]).toBe('APPROVED');
    });
  });

  describe('assetSearchQueryState', () => {
    it('should have default value of empty string', () => {
      const { result } = renderHook(
        () => useRecoilState(assetSearchQueryState),
        { wrapper: RecoilRoot },
      );

      expect(result.current[0]).toBe('');
    });

    it('should update when set', () => {
      const { result } = renderHook(
        () => useRecoilState(assetSearchQueryState),
        { wrapper: RecoilRoot },
      );

      act(() => {
        result.current[1]('panel upgrade');
      });

      expect(result.current[0]).toBe('panel upgrade');
    });
  });

  describe('selectedAssetIdState', () => {
    it('should have default value of null', () => {
      const { result } = renderHook(
        () => useRecoilState(selectedAssetIdState),
        { wrapper: RecoilRoot },
      );

      expect(result.current[0]).toBeNull();
    });

    it('should update when set', () => {
      const { result } = renderHook(
        () => useRecoilState(selectedAssetIdState),
        { wrapper: RecoilRoot },
      );

      act(() => {
        result.current[1]('asset-123');
      });

      expect(result.current[0]).toBe('asset-123');
    });
  });
});
