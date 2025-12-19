import { gql } from '@apollo/client';

export const GENERATE_MESSAGE_DRAFT = gql`
  mutation GenerateMessageDraft($input: GenerateDraftInput!) {
    generateMessageDraft(input: $input) {
      subject
      openingLine
      body
      ctaUsed
      fieldsUsed
    }
  }
`;

export const SAVE_MESSAGE_DRAFT = gql`
  mutation SaveMessageDraft($input: SaveDraftInput!) {
    saveMessageDraft(input: $input) {
      id
    }
  }
`;
