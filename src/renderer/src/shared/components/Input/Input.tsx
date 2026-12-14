import { Field, Input as ChakraInput, type InputProps as ChakraInputProps } from '@chakra-ui/react'
import React from 'react'

export interface CustomInputProps extends ChakraInputProps {
  label?: string
  error?: string
  width?: string
}

export const Input = React.forwardRef<HTMLInputElement, CustomInputProps>(
  ({ label, error, width, mb, ...props }, ref) => (
    <Field.Root w={width || 'full'} minW={0} gap={1} invalid={!!error} mb={mb}>
      {label && (
        <Field.Label fontSize="sm" lineHeight="short" color="fg.muted">
          {label}
        </Field.Label>
      )}
      <ChakraInput ref={ref} w="full" color="fg" {...props} />
      {error && (
        <Field.ErrorText role="alert" fontSize="sm">
          {error}
        </Field.ErrorText>
      )}
    </Field.Root>
  )
)
Input.displayName = 'Input'
