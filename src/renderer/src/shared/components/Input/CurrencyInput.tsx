import { Field, Input as ChakraInput, type InputProps as ChakraInputProps } from '@chakra-ui/react'
import React, { useState, useEffect } from 'react'

export interface CurrencyInputProps extends Omit<ChakraInputProps, 'onChange' | 'value'> {
  label?: string
  error?: string
  width?: string
  value?: number
  onChange?: (value: number) => void
}

export const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ label, error, width, value, onChange, ...props }, ref) => {
    const { mb, ...rest } = props as any
    const [displayValue, setDisplayValue] = useState('')

    const formatCurrency = (val: number | string) => {
      const numberValue = typeof val === 'string' ? parseFloat(val.replace(/\D/g, '')) / 100 : val
      if (isNaN(numberValue)) return ''
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      }).format(numberValue)
    }

    useEffect(() => {
      if (value !== undefined) {
        const formatted = formatCurrency(value)
        if (formatted !== displayValue) {
          setDisplayValue(formatted)
        }
      }
    }, [value])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawValue = e.target.value.replace(/\D/g, '')
      const numberValue = parseFloat(rawValue) / 100

      if (!isNaN(numberValue)) {
        setDisplayValue(formatCurrency(numberValue))
        onChange?.(numberValue)
      } else {
        setDisplayValue('')
        onChange?.(0)
      }
    }

    return (
      <Field.Root w={width || 'full'} minW={0} gap={1} invalid={!!error} mb={mb}>
        {label && (
          <Field.Label fontSize="sm" lineHeight="short" color="fg.muted">
            {label}
          </Field.Label>
        )}
        <ChakraInput
          ref={ref}
          w="full"
          inputMode="decimal"
          color="fg"
          placeholder={props.placeholder || 'R$ 0,00'}
          value={displayValue}
          onChange={handleChange}
          {...rest}
        />
        {error && (
          <Field.ErrorText role="alert" fontSize="sm">
            {error}
          </Field.ErrorText>
        )}
      </Field.Root>
    )
  }
)

CurrencyInput.displayName = 'CurrencyInput'
