import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

function formatShortDate(raw) {
  if (!raw) return '—';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw).slice(0, 10);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

function getScoreValue(item) {
  const raw =
    item?.conformity ??
    item?.conformity_score ??
    item?.score ??
    item?.percentage;
  const num = Number(raw);
  return Number.isFinite(num) ? Math.max(0, Math.min(100, Math.round(num))) : null;
}

export default function ConformityEvolutionCard({
  inspections = [],
  establishmentName = '',
}) {
  const { current, previous, delta, history } = useMemo(() => {
    const valid = (Array.isArray(inspections) ? inspections : [])
      .map((item) => ({
        id: String(item.id || item.date || Math.random()),
        score: getScoreValue(item),
        date:
          item.completed_at ||
          item.date ||
          item.created_at ||
          item.dateLabel ||
          null,
        title: item.title || item.template_title || 'Inspeção sanitária',
      }))
      .filter((item) => item.score !== null)
      .sort((a, b) => {
        const tA = a.date ? new Date(a.date).getTime() : 0;
        const tB = b.date ? new Date(b.date).getTime() : 0;
        return tB - tA; // Mais recente primeiro
      });

    const curr = valid[0] || null;
    const prev = valid[1] || null;
    const diff = curr && prev ? curr.score - prev.score : null;

    return {
      current: curr,
      previous: prev,
      delta: diff,
      history: valid.slice(0, 5).reverse(), // Ordem cronológica para o gráfico
    };
  }, [inspections]);

  if (!current) {
    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Evolução da conformidade</Text>
          <Ionicons name="trending-up-outline" size={18} color="#8FA7AF" />
        </View>
        <Text style={styles.emptyText}>
          {establishmentName
            ? `Conclua a primeira inspeção de ${establishmentName} para acompanhar a evolução.`
            : 'Conclua pelo menos uma inspeção para visualizar o gráfico de evolução.'}
        </Text>
      </View>
    );
  }

  const isPositive = delta !== null && delta > 0;
  const isNegative = delta !== null && delta < 0;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Evolução da conformidade</Text>
          <Text style={styles.subtitle}>
            {previous
              ? 'Comparativo entre a inspeção anterior e a atual'
              : 'Primeira inspeção registrada desta unidade'}
          </Text>
        </View>

        {delta !== null && (
          <View
            style={[
              styles.deltaPill,
              isPositive && styles.deltaPositive,
              isNegative && styles.deltaNegative,
              !isPositive && !isNegative && styles.deltaNeutral,
            ]}
          >
            <Ionicons
              name={
                isPositive
                  ? 'arrow-up'
                  : isNegative
                  ? 'arrow-down'
                  : 'remove'
              }
              size={13}
              color={
                isPositive ? '#1E6B5C' : isNegative ? '#B4442C' : '#5E6E73'
              }
            />
            <Text
              style={[
                styles.deltaText,
                isPositive && { color: '#1E6B5C' },
                isNegative && { color: '#B4442C' },
              ]}
            >
              {delta > 0 ? `+${delta}` : delta} p.p.
            </Text>
          </View>
        )}
      </View>

      {/* Comparação lado a lado (Anterior vs Atual) */}
      <View style={styles.barsSection}>
        {previous && (
          <View style={styles.barRow}>
            <View style={styles.barLabelCol}>
              <Text style={styles.barLabel}>Anterior</Text>
              <Text style={styles.barDate}>
                {formatShortDate(previous.date)}
              </Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFillPrev,
                  { width: `${previous.score}%` },
                ]}
              />
            </View>
            <Text style={styles.barValuePrev}>{previous.score}%</Text>
          </View>
        )}

        <View style={styles.barRow}>
          <View style={styles.barLabelCol}>
            <Text style={[styles.barLabel, { color: '#0B343E' }]}>Atual</Text>
            <Text style={styles.barDate}>{formatShortDate(current.date)}</Text>
          </View>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFillCurr,
                { width: `${current.score}%` },
              ]}
            />
          </View>
          <Text style={styles.barValueCurr}>{current.score}%</Text>
        </View>
      </View>

      {/* Mini gráfico de colunas das últimas visitas (quando houver 3+) */}
      {history.length >= 2 && (
        <View style={styles.timelineWrapper}>
          <Text style={styles.timelineTitle}>
            Histórico das últimas {history.length} inspeções
          </Text>
          <View style={styles.columnsRow}>
            {history.map((item, idx) => {
              const isLatest = idx === history.length - 1;
              return (
                <View key={item.id} style={styles.columnItem}>
                  <Text
                    style={[
                      styles.columnValue,
                      isLatest && { color: '#1E6B5C', fontWeight: '700' },
                    ]}
                  >
                    {item.score}%
                  </Text>
                  <View style={styles.columnTrack}>
                    <View
                      style={[
                        styles.columnFill,
                        {
                          height: `${Math.max(item.score, 6)}%`,
                          backgroundColor: isLatest ? '#1E6B5C' : '#CBD7D5',
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.columnDate}>
                    {formatShortDate(item.date)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0B343E',
  },
  subtitle: {
    fontSize: 12,
    color: '#6C7D82',
    marginTop: 2,
  },
  emptyText: {
    fontSize: 13,
    color: '#6C7D82',
    lineHeight: 19,
  },
  deltaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  deltaPositive: {
    backgroundColor: '#E6F4EE',
  },
  deltaNegative: {
    backgroundColor: '#FDECE8',
  },
  deltaNeutral: {
    backgroundColor: '#F2F4F4',
  },
  deltaText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5E6E73',
  },
  barsSection: {
    gap: 12,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  barLabelCol: {
    width: 62,
  },
  barLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#6C7D82',
  },
  barDate: {
    fontSize: 10.5,
    color: '#8FA7AF',
  },
  barTrack: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#F0EFE9',
    overflow: 'hidden',
  },
  barFillPrev: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: '#B8C9C6',
  },
  barFillCurr: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: '#1E6B5C',
  },
  barValuePrev: {
    width: 38,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '600',
    color: '#6C7D82',
  },
  barValueCurr: {
    width: 38,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '700',
    color: '#0B343E',
  },
  timelineWrapper: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F2EFE7',
  },
  timelineTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#6C7D82',
    marginBottom: 10,
  },
  columnsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 104,
  },
  columnItem: {
    alignItems: 'center',
    flex: 1,
  },
  columnValue: {
    fontSize: 10.5,
    color: '#6C7D82',
    marginBottom: 4,
  },
  columnTrack: {
    width: 24,
    height: 68,
    borderRadius: 8,
    backgroundColor: '#F0EFE9',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  columnFill: {
    width: '100%',
    borderRadius: 8,
  },
  columnDate: {
    fontSize: 10,
    color: '#8FA7AF',
    marginTop: 4,
  },
});
