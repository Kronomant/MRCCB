// @vitest-environment node
import React from 'react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { pdf } from '@react-pdf/renderer'
import { ProtocolDocument } from './ProtocolDocument'

vi.mock('../../assets/logo-pdf.png', () => ({
  default: `data:image/png;base64,${readFileSync(
    resolve(process.cwd(), 'src/renderer/src/assets/logo-pdf.png')
  ).toString('base64')}`
}))

interface RenderedNode {
  type: string
  value?: string
  box?: { top: number; left: number; width: number; height: number }
  children?: RenderedNode[]
}

const textOf = (node: RenderedNode): string =>
  node.value ?? (node.children ?? []).map(textOf).join('')

describe('protocolo impresso de devolução', () => {
  it.each([
    { houses: 0, perHouse: 0 },
    { houses: 1, perHouse: 1 },
    { houses: 1, perHouse: 125 },
    { houses: 45, perHouse: 1 },
    { houses: 30, perHouse: 8 },
    { houses: 80, perHouse: 10 }
  ])(
    'mantém $houses casas × $perHouse atendimentos completos em uma única folha A4',
    async ({ houses, perHouse }) => {
      const records = Array.from({ length: houses * perHouse }, (_, index) => ({
        id: index + 1,
        prontuarioId: index + 1,
        prontuarioNumber: 80000000 + index,
        ministerio: true,
        roupas: true,
        valor: 100,
        cestas: 1,
        labels: ['Valor total aprovado'],
        valorTotalAprovado: false,
        delivered: index % 2 === 0
      }))
      const unities = Array.from({ length: houses }, (_, index) => ({
        id: index + 1,
        name: `Casa de Oração do Parque Residencial São João Batista e Jardim das Oliveiras ${index + 1}`
      }))
      const prontuarios = records.map((record, index) => ({
        id: record.id,
        number: record.prontuarioNumber,
        unityId: Math.floor(index / perHouse) + 1
      }))
      const instance = pdf(
        <ProtocolDocument
          records={records}
          unities={unities}
          prontuarios={prontuarios}
          date="2026-12-20"
        />
      )
      let rendered: RenderedNode | undefined
      // Inspect the renderer's final boxes, not just Page's wrap flag: a single
      // page can still be wrong if its last records are outside the paper.
      instance.container.document.props.onRender = (result: {
        _INTERNAL__LAYOUT__DATA_: RenderedNode
      }) => {
        rendered = result._INTERNAL__LAYOUT__DATA_
      }
      const blob = await instance.toBlob()
      expect(blob.size).toBeGreaterThan(1000)
      expect(rendered?.children).toHaveLength(1)
      const page = rendered!.children![0]
      expect(page.box!.width).toBeCloseTo(841.89, 1)
      expect(page.box!.height).toBeCloseTo(595.28, 1)

      const texts: string[] = []
      const visit = (node: RenderedNode, parentLeft = 0, parentTop = 0) => {
        const left = parentLeft + (node.box?.left ?? 0)
        const top = parentTop + (node.box?.top ?? 0)
        if (node.box) {
          expect(left).toBeGreaterThanOrEqual(-0.1)
          expect(top).toBeGreaterThanOrEqual(-0.1)
          expect(left + node.box.width).toBeLessThanOrEqual(page.box!.width + 0.1)
          expect(top + node.box.height).toBeLessThanOrEqual(page.box!.height - 10)
        }
        if (node.type === 'TEXT') texts.push(textOf(node))
        for (const child of node.children ?? []) {
          if (!child.box || !node.box) continue
          expect(child.box.left + child.box.width).toBeLessThanOrEqual(node.box.width + 0.25)
          expect(child.box.top + child.box.height).toBeLessThanOrEqual(node.box.height + 0.25)
        }
        node.children?.forEach((child) => visit(child, left, top))
      }
      page.children?.forEach((child) => visit(child))

      for (const record of records) {
        expect(texts.filter((text) => text === String(record.prontuarioNumber))).toHaveLength(1)
      }
      expect(texts.filter((text) => text === 'Data:')).toHaveLength(records.length)
      expect(texts.filter((text) => text === 'Assinatura')).toHaveLength(records.length)
      expect(texts.filter((text) => text === 'A R C T')).toHaveLength(records.length)
      for (const unity of unities) {
        expect(texts.some((text) => text.replace(/\s+/g, ' ').includes(unity.name))).toBe(true)
      }
      if (!records.length) {
        expect(texts).toContain('Nenhum atendimento registrado nesta reunião')
      }
    },
    30000
  )
})
