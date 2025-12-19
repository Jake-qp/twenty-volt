import styled from '@emotion/styled';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { IconPhoto, IconTrash, IconUpload } from 'twenty-ui/display';
import { LightIconButton } from 'twenty-ui/input';

import { type Attachment } from '@/activities/files/types/Attachment';
import { useAssetAttachments } from '@/voltcrm/asset/hooks/useAssetAttachments';

type AssetAttachmentUploadProps = {
  assetId: string | null;
  disabled?: boolean;
};

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(3)};
`;

const StyledDropzone = styled.div<{
  isDragActive: boolean;
  disabled?: boolean;
}>`
  border: 2px dashed
    ${({ theme, isDragActive }) =>
      isDragActive ? theme.color.blue : theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.md};
  padding: ${({ theme }) => theme.spacing(6)};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing(2)};
  background-color: ${({ theme, isDragActive }) =>
    isDragActive ? theme.accent.quaternary : theme.background.tertiary};
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
  transition: all 160ms ease-in-out;
  opacity: ${({ disabled }) => (disabled ? 0.5 : 1)};

  &:hover {
    border-color: ${({ theme, disabled }) =>
      disabled ? theme.border.color.medium : theme.border.color.strong};
  }
`;

const StyledDropzoneText = styled.span`
  color: ${({ theme }) => theme.font.color.secondary};
  font-size: ${({ theme }) => theme.font.size.sm};
`;

const StyledDropzoneHint = styled.span`
  color: ${({ theme }) => theme.font.color.tertiary};
  font-size: ${({ theme }) => theme.font.size.xs};
`;

const StyledAttachmentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: ${({ theme }) => theme.spacing(2)};
`;

const StyledAttachmentItem = styled.div`
  position: relative;
  border-radius: ${({ theme }) => theme.border.radius.sm};
  overflow: hidden;
  aspect-ratio: 1;
  background-color: ${({ theme }) => theme.background.tertiary};
  border: 1px solid ${({ theme }) => theme.border.color.medium};

  &:hover .delete-button {
    opacity: 1;
  }
`;

const StyledAttachmentImage = styled.img`
  height: 100%;
  object-fit: cover;
  width: 100%;
`;

const StyledAttachmentPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.font.color.tertiary};
`;

const StyledDeleteButton = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.spacing(1)};
  right: ${({ theme }) => theme.spacing(1)};
  opacity: 0;
  transition: opacity 160ms ease-in-out;
`;

const StyledUploadProgress = styled.div`
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.font.color.secondary};
  text-align: center;
`;

const ACCEPTED_FILE_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
};

export const AssetAttachmentUpload = ({
  assetId,
  disabled,
}: AssetAttachmentUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);

  const { attachments, uploadAttachment, deleteAttachment, loading } =
    useAssetAttachments(assetId);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (assetId === null || disabled === true) return;

      setIsUploading(true);
      try {
        for (const file of acceptedFiles) {
          await uploadAttachment(file);
        }
      } finally {
        setIsUploading(false);
      }
    },
    [assetId, disabled, uploadAttachment],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILE_TYPES,
    disabled: disabled || !assetId || isUploading,
  });

  const handleDelete = async (attachmentId: string) => {
    await deleteAttachment(attachmentId);
  };

  const isImageFile = (attachment: Attachment): boolean => {
    const name = attachment.name?.toLowerCase() ?? '';
    return (
      name.endsWith('.jpg') ||
      name.endsWith('.jpeg') ||
      name.endsWith('.png') ||
      name.endsWith('.webp')
    );
  };

  return (
    <StyledContainer>
      <StyledDropzone
        // eslint-disable-next-line react/jsx-props-no-spreading
        {...getRootProps()}
        isDragActive={isDragActive}
        disabled={disabled || !assetId}
      >
        {/* eslint-disable-next-line react/jsx-props-no-spreading */}
        <input {...getInputProps()} />
        <IconUpload size={24} />
        {isUploading ? (
          <StyledUploadProgress>Uploading...</StyledUploadProgress>
        ) : (
          <>
            <StyledDropzoneText>
              {isDragActive
                ? 'Drop files here'
                : 'Drag & drop files, or click to select'}
            </StyledDropzoneText>
            <StyledDropzoneHint>
              Accepts: JPG, PNG, WebP, PDF
            </StyledDropzoneHint>
          </>
        )}
      </StyledDropzone>

      {!loading && attachments.length > 0 && (
        <StyledAttachmentGrid>
          {attachments.map((attachment) => (
            <StyledAttachmentItem key={attachment.id}>
              {isImageFile(attachment) ? (
                <StyledAttachmentImage
                  src={attachment.fullPath}
                  alt={attachment.name}
                />
              ) : (
                <StyledAttachmentPlaceholder>
                  <IconPhoto size={24} />
                </StyledAttachmentPlaceholder>
              )}
              {!disabled && (
                <StyledDeleteButton className="delete-button">
                  <LightIconButton
                    Icon={IconTrash}
                    accent="danger"
                    onClick={() => handleDelete(attachment.id)}
                  />
                </StyledDeleteButton>
              )}
            </StyledAttachmentItem>
          ))}
        </StyledAttachmentGrid>
      )}
    </StyledContainer>
  );
};
