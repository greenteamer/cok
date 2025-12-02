import {
  List,
  Datagrid,
  TextField,
  DateField,
  EditButton,
  DeleteButton,
  ReferenceField,
  SelectField,
  FilterButton,
  TopToolbar,
  CreateButton,
  SelectInput,
} from 'react-admin'

const PostListActions = () => (
  <TopToolbar>
    <FilterButton />
    <CreateButton />
  </TopToolbar>
)

const postFilters = [
  <SelectInput
    key="status"
    source="status"
    choices={[
      { id: 'DRAFT', name: 'Draft' },
      { id: 'PUBLISHED', name: 'Published' },
    ]}
    alwaysOn
  />,
]

export const PostList = () => (
  <List filters={postFilters} actions={<PostListActions />}>
    <Datagrid>
      <TextField source="id" />
      <TextField source="title" />
      <TextField source="slug" />
      <SelectField
        source="status"
        choices={[
          { id: 'DRAFT', name: 'Draft' },
          { id: 'PUBLISHED', name: 'Published' },
        ]}
      />
      <ReferenceField source="author.id" reference="users" link={false}>
        <TextField source="username" />
      </ReferenceField>
      <DateField source="publishedAt" showTime />
      <DateField source="createdAt" showTime />
      <DateField source="updatedAt" showTime />
      <EditButton />
      <DeleteButton />
    </Datagrid>
  </List>
)
