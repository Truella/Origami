import type { SchemaDefinition } from '@/lib/queryEngine/types'

export const employeesSchema: SchemaDefinition = {
  employeeId:       { type: 'number',  label: 'Employee ID' },
  name:             { type: 'string',  label: 'Name' },
  email:            { type: 'string',  label: 'Email' },
  department:       { type: 'enum',    label: 'Department', options: ['Engineering', 'Sales', 'Marketing', 'Support', 'Finance', 'HR'] },
  role:             { type: 'string',  label: 'Role' },
  salary:           { type: 'number',  label: 'Salary' },
  hireDate:         { type: 'date',    label: 'Hire Date' },
  isManager:        { type: 'boolean', label: 'Is Manager' },
  yearsOfExperience: { type: 'number',  label: 'Years of Experience' },
}
