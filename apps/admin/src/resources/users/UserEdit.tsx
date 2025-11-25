import {
  Edit,
  SimpleForm,
  TextInput,
  SelectInput,
  required,
  email,
} from 'react-admin'

export const UserEdit = () => (
  <Edit>
    <SimpleForm>
      <TextInput source="id" disabled />
      <TextInput source="username" validate={[required()]} />
      <TextInput source="email" validate={[required(), email()]} />
      <TextInput source="password" type="password" label="New Password (optional)" />
      <SelectInput
        source="role"
        choices={[
          { id: 'ADMIN', name: 'Admin' },
          { id: 'USER', name: 'User' },
        ]}
        validate={[required()]}
      />
    </SimpleForm>
  </Edit>
)
