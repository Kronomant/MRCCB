/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { DrawerForm } from './DrawerForm'

vi.unmock('@chakra-ui/react')
vi.unmock('@shared/components')
vi.unmock('react-icons/fi')

const wrap = (children: React.ReactNode) => (
  <ChakraProvider value={defaultSystem}>{children}</ChakraProvider>
)
beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) =>
    window.setTimeout(() => fn(0), 0)
  )
  vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id))
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('DrawerForm: comportamento real', () => {
  it('retira todos os campos e ações da árvore quando fechado', () => {
    render(
      wrap(
        <DrawerForm isOpen={false} onClose={vi.fn()}>
          <input aria-label="Nome" />
        </DrawerForm>
      )
    )
    expect(screen.queryByRole('region')).toBeNull()
    expect(screen.queryByLabelText('Nome')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull()
  })

  it('foca o campo e devolve o foco ao acionador depois de Escape', async () => {
    const Harness = () => {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>Adicionar</button>
          <DrawerForm isOpen={open} onClose={() => setOpen(false)}>
            <input aria-label="Nome" />
          </DrawerForm>
        </>
      )
    }
    render(wrap(<Harness />))
    const trigger = screen.getByRole('button', { name: 'Adicionar' })
    trigger.focus()
    fireEvent.click(trigger)
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Nome')))
    fireEvent.keyDown(screen.getByLabelText('Nome'), { key: 'Escape' })
    expect(screen.queryByRole('region')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('preserva o painel e o texto quando o descarte é recusado', () => {
    const close = vi.fn()
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(
      wrap(
        <DrawerForm isOpen onClose={close} isDirty>
          <input aria-label="Nome" defaultValue="Em edição" />
        </DrawerForm>
      )
    )
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(close).not.toHaveBeenCalled()
    expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Em edição')
  })

  it('impede envios concorrentes enquanto aguarda salvar', async () => {
    let complete!: () => void
    const save = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          complete = resolve
        })
    )
    render(
      wrap(
        <DrawerForm isOpen onClose={vi.fn()} onPrimaryAction={save}>
          <input aria-label="Nome" />
        </DrawerForm>
      )
    )
    const form = screen.getByRole('region')
    fireEvent.submit(form)
    fireEvent.submit(form)
    expect(save).toHaveBeenCalledTimes(1)
    expect(form.getAttribute('aria-busy')).toBe('true')
    await act(async () => complete())
    expect(form.getAttribute('aria-busy')).toBe('false')
  })

  it('exibe falha de gravação sem apagar o texto', async () => {
    render(
      wrap(
        <DrawerForm
          isOpen
          onClose={vi.fn()}
          onPrimaryAction={vi.fn().mockRejectedValue(new Error('offline'))}
        >
          <input aria-label="Nome" defaultValue="Preservar" />
        </DrawerForm>
      )
    )
    fireEvent.submit(screen.getByRole('region'))
    expect((await screen.findByRole('alert')).textContent).toContain('Seus dados foram mantidos')
    expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Preservar')
  })
})
