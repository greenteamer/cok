import {
  Create,
  SimpleForm,
  TextInput,
  SelectInput,
  DateTimeInput,
  required,
  useNotify,
} from 'react-admin'

export const PostCreate = () => {
  const notify = useNotify()

  const transform = (data: any) => {
    // Get the authenticated user from localStorage
    const userStr = localStorage.getItem('auth_user')
    if (!userStr) {
      notify('Error: No authenticated user found', { type: 'error' })
      throw new Error('No authenticated user')
    }

    const user = JSON.parse(userStr)

    // Add authorId to the data
    return {
      ...data,
      authorId: user.id,
      // Ensure tags is an array (empty array if not provided)
      tags: data.tags ? data.tags.split(',').map((t: string) => t.trim()) : [],
    }
  }

  return (
    <Create transform={transform}>
      <SimpleForm>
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
          defaultValue="DRAFT"
        />
        <DateTimeInput source="publishedAt" />
        <TextInput
          source="tags"
          helperText="Comma-separated tags"
          fullWidth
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
    </Create>
  )
}
