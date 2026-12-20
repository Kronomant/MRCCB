import React from 'react'
import { Page, Text, View, Document, StyleSheet, Image } from '@react-pdf/renderer'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import logoPDF from '../../assets/logo-pdf.png'
import {
  getProtocolLayout,
  PROTOCOL_BODY,
  PROTOCOL_PAGE,
  wrapProtocolHeading
} from './protocolLayout'

interface RecordType {
  id: number
  prontuarioId: number
  prontuarioNumber: number
  ministerio: boolean
  roupas: boolean
  valor: number
  cestas: number
  labels: string[]
  valorTotalAprovado: boolean
  delivered: boolean
}

interface Unity {
  id: number
  name: string
}

interface Prontuario {
  id: number
  unityId: number
  number: number
}

interface ProtocolDocumentProps {
  records: RecordType[]
  unities: Unity[]
  prontuarios: Prontuario[]
  date: string
  institutionName?: string
}

const styles = StyleSheet.create({
  page: {
    height: PROTOCOL_PAGE.height,
    minHeight: PROTOCOL_PAGE.height,
    backgroundColor: '#FFFFFF',
    color: '#222222',
    paddingTop: PROTOCOL_PAGE.margin,
    paddingHorizontal: PROTOCOL_PAGE.margin,
    paddingBottom: PROTOCOL_PAGE.bottomMargin,
    fontFamily: 'Helvetica'
  },
  header: {
    height: PROTOCOL_PAGE.headerHeight,
    marginBottom: PROTOCOL_PAGE.headerGap,
    borderBottomWidth: 1,
    borderBottomColor: '#222222'
  },
  headerMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14
  },
  logo: { width: 50, height: 46, objectFit: 'contain' },
  headerText: { flex: 1 },
  institution: { fontSize: 9, marginBottom: 5 },
  title: { fontSize: 16, fontFamily: 'Helvetica-Bold' },
  date: { fontSize: 10, textAlign: 'right' },
  legend: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
    fontSize: 7.5,
    color: '#444444'
  },
  grid: { height: PROTOCOL_BODY.height },
  gridRow: { flexDirection: 'row', alignItems: 'flex-start', flexShrink: 0 },
  group: { borderWidth: 0.5, borderColor: '#BBBBBB', flexShrink: 0 },
  groupHeader: {
    backgroundColor: '#F2F2F2',
    fontFamily: 'Helvetica-Bold',
    lineHeight: 1.2
  },
  record: { borderTopWidth: 0.5, borderTopColor: '#D5D5D5' },
  recordInfo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  prontuario: { fontFamily: 'Helvetica-Bold', lineHeight: 1 },
  tags: { fontFamily: 'Helvetica-Bold', color: '#444444', lineHeight: 1 },
  dateField: { flexDirection: 'row', alignItems: 'flex-end' },
  writingLine: { borderBottomWidth: 0.5, borderBottomColor: '#666666' },
  fieldLabel: { color: '#444444', lineHeight: 1 },
  empty: { fontSize: 11, color: '#444444', textAlign: 'center', marginTop: 32 },
  footer: {
    position: 'absolute',
    bottom: 15,
    left: PROTOCOL_PAGE.margin,
    right: PROTOCOL_PAGE.margin,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 7,
    color: '#444444'
  }
})

const getTags = (record: RecordType) => {
  const tags: string[] = []
  if (record.ministerio) tags.push('A')
  if (record.roupas) tags.push('R')
  if (record.cestas > 0) tags.push('C')
  if (record.valorTotalAprovado || record.labels.includes('Valor total aprovado')) tags.push('T')
  return tags.join(' ')
}

export const ProtocolDocument: React.FC<ProtocolDocumentProps> = ({
  records,
  unities,
  prontuarios,
  date,
  institutionName = 'Congregação Cristã no Brasil - Obra da Piedade'
}) => {
  const layout = React.useMemo(() => {
    const prontuarioMap = new Map(prontuarios.map((prontuario) => [prontuario.id, prontuario]))
    const unityMap = new Map(unities.map((unity) => [unity.id, unity.name]))
    const groups: Record<number, RecordType[]> = {}

    records.forEach((record) => {
      const unityId = prontuarioMap.get(record.prontuarioId)?.unityId || -1
      if (!groups[unityId]) groups[unityId] = []
      groups[unityId].push(record)
    })

    return getProtocolLayout(
      Object.entries(groups).map(([key, items]) => ({
        key,
        name: key === '-1' ? 'Outros / Sem Unidade' : unityMap.get(Number(key)) || 'Desconhecida',
        records: items
      }))
    )
  }, [records, prontuarios, unities])

  const scale = layout.scale
  const gridRows = Array.from({ length: layout.rows }, (_, index) =>
    layout.chunks.slice(index * layout.columns, (index + 1) * layout.columns)
  )
  const reunionDate = date ? parseISO(date) : new Date()
  const formattedDate = format(reunionDate, "d 'de' MMMM 'de' yyyy", { locale: ptBR })
  const docTitle = `Protocolo_${format(reunionDate, 'yyyy-MM-dd')}`

  return (
    <Document title={docTitle} language="pt-BR">
      {/* The entire grid is sized to this sheet; never paginate or omit records. */}
      <Page size="A4" orientation="landscape" style={styles.page} wrap={false}>
        <View style={styles.header}>
          <View style={styles.headerMain}>
            <Image src={logoPDF} style={styles.logo} />
            <View style={styles.headerText}>
              <Text style={styles.institution}>{institutionName}</Text>
              <Text style={styles.title}>Protocolo da Reunião</Text>
            </View>
            <Text style={styles.date}>{formattedDate}</Text>
          </View>
          <View style={styles.legend}>
            <Text>C: Cesta</Text>
            <Text>T: Total Aprovado</Text>
            <Text>A: Ministério</Text>
            <Text>R: Roupas</Text>
          </View>
        </View>

        {records.length === 0 ? (
          <Text style={styles.empty}>Nenhum atendimento registrado nesta reunião</Text>
        ) : (
          <View style={styles.grid}>
            {gridRows.map((row, rowIndex) => (
              <View
                key={rowIndex}
                style={[
                  styles.gridRow,
                  {
                    height: layout.rowHeight,
                    gap: layout.columnGap,
                    marginBottom: rowIndex < gridRows.length - 1 ? layout.rowGap : 0
                  }
                ]}
              >
                {row.map((group) => {
                  const heading = wrapProtocolHeading(
                    group.name,
                    layout.columnWidth - 12 * scale,
                    9 * scale
                  ).join('\n')
                  return (
                    <View
                      key={group.key}
                      style={[
                        styles.group,
                        { width: layout.columnWidth, borderWidth: 0.5 * scale }
                      ]}
                    >
                      <Text
                        hyphenationCallback={(word) => [word]}
                        style={[styles.groupHeader, { fontSize: 9 * scale, padding: 6 * scale }]}
                      >
                        {heading}
                      </Text>
                      {group.records.map((record) => (
                        <View
                          key={record.id}
                          style={[
                            styles.record,
                            { height: 66 * scale, padding: 6 * scale, borderTopWidth: 0.5 * scale }
                          ]}
                        >
                          <View style={[styles.recordInfo, { height: 14 * scale }]}>
                            <Text style={[styles.prontuario, { fontSize: 13 * scale }]}>
                              {record.prontuarioNumber}
                            </Text>
                            <Text style={[styles.tags, { fontSize: 7 * scale }]}>
                              {getTags(record)}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.dateField,
                              { marginTop: 3 * scale, gap: 4 * scale, height: 10 * scale }
                            ]}
                          >
                            <Text style={[styles.fieldLabel, { fontSize: 7 * scale }]}>Data:</Text>
                            <View style={[styles.writingLine, { flex: 1 }]} />
                          </View>
                          <View style={[styles.writingLine, { height: 17 * scale }]} />
                          <Text
                            style={[
                              styles.fieldLabel,
                              { fontSize: 7 * scale, marginTop: 2 * scale }
                            ]}
                          >
                            Assinatura
                          </Text>
                        </View>
                      ))}
                    </View>
                  )
                })}
              </View>
            ))}
          </View>
        )}

        <View style={styles.footer}>
          <Text>
            {records.length} {records.length === 1 ? 'atendimento' : 'atendimentos'}
          </Text>
          <Text>1 / 1</Text>
        </View>
      </Page>
    </Document>
  )
}
