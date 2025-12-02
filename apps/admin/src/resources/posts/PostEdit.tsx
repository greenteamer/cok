import {
  Edit,
  SimpleForm,
  TextInput,
  SelectInput,
  DateTimeInput,
  required,
  TextField,
  Labeled,
  TopToolbar,
  DeleteButton,
} from 'react-admin'

const PostEditActions = () => (
  <TopToolbar>
    <DeleteButton />
  </TopToolbar>
)

export const PostEdit = () => {
  const transform = (data: any) => {
    // Convert tags string to array if it's a string
    if (typeof data.tags === 'string') {
      return {
        ...data,
        tags: data.tags.split(',').map((t: string) => t.trim()),
      }
    }
    return data
  }

  return (
    <Edit transform={transform} mutationMode="pessimistic" actions={<PostEditActions />}>
      <SimpleForm>
        <TextInput source="id" disabled fullWidth />

        <Labeled label="Author">
          <TextField source="author.username" />
        </Labeled>

        <TextInput source="title" validate={[required()]} fullWidth />
        <TextInput source="slug" validate={[required()]} fullWidth />
        <TextInput
          source="content"
          validate={[required()]}
          multiline
          rows={10}
          fullWidth
        />
        <TextInput source="excerpt" multiline rows={3} fullWidth />
        <SelectInput
          source="status"
          choices={[
            { id: 'DRAFT', name: 'Draft' },
            { id: 'PUBLISHED', name: 'Published' },
          ]}
        />
        <DateTimeInput source="publishedAt" />
        <TextInput
          source="tags"
          helperText="Comma-separated tags"
          fullWidth
          format={(value) => {
            if (Array.isArray(value)) {
              return value.join(', ')
            }
            return value
          }}
        />
        <TextInput source="metaTitle" label="Meta Title" fullWidth />
        <TextInput
          source="metaDescription"
          label="Meta Description"
          multiline
          rows={2}
          fullWidth
        />
        <TextInput source="metaKeywords" label="Meta Keywords" fullWidth />
        <TextInput source="ogImageUrl" label="OG Image URL" fullWidth />
      </SimpleForm>
    </Edit>
  )
}
