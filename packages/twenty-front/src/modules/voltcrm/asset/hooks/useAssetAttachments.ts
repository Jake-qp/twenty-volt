import { type Attachment } from '@/activities/files/types/Attachment';
import { getFileType } from '@/activities/files/utils/getFileType';
import { useApolloCoreClient } from '@/object-metadata/hooks/useApolloCoreClient';
import { CoreObjectNameSingular } from '@/object-metadata/types/CoreObjectNameSingular';
import { useCreateOneRecord } from '@/object-record/hooks/useCreateOneRecord';
import { useDeleteOneRecord } from '@/object-record/hooks/useDeleteOneRecord';
import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import { isDefined } from 'twenty-shared/utils';
import {
  FileFolder,
  useUploadFileMutation,
} from '~/generated-metadata/graphql';

const VOLTCRM_ASSET_OBJECT_NAME_SINGULAR = 'voltcrmAsset';

export const useAssetAttachments = (assetId: string | null) => {
  const coreClient = useApolloCoreClient();
  const [uploadFile] = useUploadFileMutation({ client: coreClient });

  const { createOneRecord: createOneAttachment } =
    useCreateOneRecord<Attachment>({
      objectNameSingular: CoreObjectNameSingular.Attachment,
      shouldMatchRootQueryFilter: true,
    });

  const { deleteOneRecord: deleteOneAttachment } = useDeleteOneRecord({
    objectNameSingular: CoreObjectNameSingular.Attachment,
  });

  const targetFieldIdName = `${VOLTCRM_ASSET_OBJECT_NAME_SINGULAR}Id`;

  const {
    records: attachments,
    loading,
    refetch,
  } = useFindManyRecords<Attachment>({
    objectNameSingular: CoreObjectNameSingular.Attachment,
    filter: assetId
      ? {
          [targetFieldIdName]: {
            eq: assetId,
          },
        }
      : undefined,
    orderBy: [{ createdAt: 'DescNullsFirst' }],
    skip: !assetId,
  });

  const uploadAttachment = async (file: File): Promise<Attachment | null> => {
    if (!assetId) {
      throw new Error('Asset ID is required to upload an attachment');
    }

    const result = await uploadFile({
      variables: {
        file,
        fileFolder: FileFolder.Attachment,
      },
    });

    const signedFile = result?.data?.uploadFile;

    if (!isDefined(signedFile)) {
      throw new Error("Couldn't upload the attachment.");
    }

    const { path: attachmentPath } = signedFile;

    const attachmentToCreate = {
      name: file.name,
      fullPath: attachmentPath,
      fileCategory: getFileType(file.name),
      [targetFieldIdName]: assetId,
    } as Partial<Attachment>;

    const createdAttachment = await createOneAttachment(attachmentToCreate);

    return createdAttachment;
  };

  const deleteAttachment = async (attachmentId: string): Promise<void> => {
    await deleteOneAttachment(attachmentId);
  };

  return {
    attachments,
    loading,
    uploadAttachment,
    deleteAttachment,
    refetch,
  };
};
