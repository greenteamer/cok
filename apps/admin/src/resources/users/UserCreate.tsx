import {
  Create,
  SimpleForm,
  TextInput,
  SelectInput,
  required,
  email,
} from 'react-admin'

export const UserCreate = () => (
  <Create>
    <SimpleForm>
      <TextInput source="username" validate={[required()]} />
      <TextInput source="email" validate={[required(), email()]} />
      <TextInput source="password" type="password" validate={[required()]} />
      <SelectInput
        source="role"
        choices={[
          { id: 'ADMIN', name: 'Admin' },
          { id: 'USER', name: 'User' },
        ]}
        validate={[required()]}
        defaultValue="USER"
      />
    </SimpleForm>
  </Create>
)
