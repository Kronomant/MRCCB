// src/renderer/src/schemas/prontuarioSchema.ts
import { z } from 'zod'

export const prontuarioSchema = z.object({
  id: z.number().optional(),
  number: z
    .number({ message: 'Informe o número do prontuário.' })
    .int({ message: 'Informe um número inteiro.' })
    .positive({ message: 'O número do prontuário deve ser maior que zero.' }),
  unityId: z
    .number({ message: 'Selecione uma unidade.' })
    .int({ message: 'Selecione uma unidade válida.' })
    .positive({ message: 'Selecione uma unidade válida.' }),
  ministry: z.boolean(),
  status: z.enum(['active', 'inactive'], { message: 'Selecione um status válido.' }),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
})

export const createProntuarioSchema = prontuarioSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
})
export type CreateProntuario = z.infer<typeof createProntuarioSchema>

export const updateProntuarioSchema = prontuarioSchema.partial().required({ id: true })
export type UpdateProntuario = z.infer<typeof updateProntuarioSchema>

// Schema para validação de formulários (sem id)
export const prontuarioFormSchema = createProntuarioSchema
export type ProntuarioFormData = z.infer<typeof prontuarioFormSchema>
