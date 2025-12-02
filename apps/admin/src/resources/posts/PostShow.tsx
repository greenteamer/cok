import {
  Show,
  SimpleShowLayout,
  TextField,
  DateField,
  ReferenceField,
  ArrayField,
  SingleFieldList,
  ChipField,
  Labeled,
  TopToolbar,
  EditButton,
  DeleteButton,
} from 'react-admin'

const PostShowActions = () => (
  <TopToolbar>
    <EditButton />
    <DeleteButton />
  </TopToolbar>
)

export const PostShow = () => (
  <Show actions={<PostShowActions />}>
    <SimpleShowLayout>
      <TextField source="id" />
      <TextField source="title" />
      <TextField source="slug" />
      <TextField source="status" />
      <TextField source="content" />
      <TextField source="excerpt" />
      <DateField source="publishedAt" showTime />

      <Labeled label="Author">
        <ReferenceField source="author.id" reference="users" link="show">
          <TextField source="username" />
        </ReferenceField>
      </Labeled>

      <Labeled label="Tags">
        <ArrayField source="tags">
          <SingleFieldList>
            <ChipField source="$" />
          </SingleFieldList>
        </ArrayField>
      </Labeled>

      <TextField source="metaTitle" label="Meta Title" />
      <TextField source="metaDescription" label="Meta Description" />
      <TextField source="metaKeywords" label="Meta Keywords" />
      <TextField source="ogImageUrl" label="OG Image URL" />

      <DateField source="createdAt" showTime />
      <DateField source="updatedAt" showTime />
    </SimpleShowLayout>
  </Show>
)
