import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { fetchWithCache } from '../../../services/offlineSyncService';
import { inspectionApiService } from '../services/inspectionApiService';
import { shareInspectionPdf } from '../services/inspectionPdfService';
import BottomTabBar from '../../../shared/components/BottomTabBar';

const { width } = Dimensions.get('window');

export default function InspectionReportScreen({ navigation, route }) {
  const [loading, setLoading] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [sendingToAdmin, setSendingToAdmin] = useState(false);
  const [report, setReport] = useState(route?.params?.report || null);

  const establishment = route?.params?.establishment || null;
  const routeInspectionId = route?.params?.inspectionId || null;
  const signature = route?.params?.signature || null;

  const loadLatestReport = useCallback(async () => {
    if (!establishment?.id && !routeInspectionId) {
      setReport(null);
      return;
    }

    try {
      setLoading(true);
      let details = null;

      if (routeInspectionId) {
        details = await inspectionApiService.getInspectionDetails(
          routeInspectionId
        );
      } else {
        const { data } = await fetchWithCache(
          '/inspections',
          { params: { establishment_id: establishment.id } },
          `inspections:list:${establishment.id}`
        );
        const list = Array.isArray(data) ? data : [];
        if (!list.length) {
          setReport(null);
          return;
        }

        const latest = list[0];
        details = latest;
        try {
          const detailRes = await inspectionApiService.getInspectionDetails(
            latest.id
          );
          if (detailRes) {
            details = detailRes;
          }
        } catch {
          // Mantém resumo da listagem caso o detalhe não seja retornado
        }
      }

      if (!details) {
        setReport(null);
        return;
      }

      const answers = Array.isArray(details.answers) ? details.answers : [];
      const nonConformingAnswers = answers.filter(
        (a) =>
          String(a.status || '').toUpperCase() === 'NON_CONFORMING' ||
          String(a.status || '').toLowerCase() === 'non_compliant'
      );

      const attentionPoints = nonConformingAnswers.map((a, idx) => ({
        id: String(a.id || idx),
        title: a.question_snapshot || a.question_text || 'Não conformidade',
        description:
          a.observation || 'Item marcado como não conforme na vistoria.',
        category: a.block_title || a.category || '',
        media: a.media || a.photos || a.evidences || [],
      }));

      setReport({
        id: details.id,
        dateLabel: details.completed_at || details.started_at || '',
        sector: details.sector || 'Geral',
        conformity:
          details.conformity_score ?? establishment?.conformity ?? 0,
        conformingCount: details.conforming_count ?? 0,
        nonConformingCount:
          details.non_conforming_count ?? attentionPoints.length,
        notApplicableCount: details.not_applicable_count ?? 0,
        title: details.template_title || 'Inspeção sanitária',
        summary:
          details.summary_notes ||
          `Total de itens avaliados: ${details.answered_questions ?? 0} de ${
            details.total_questions ?? 0
          }.`,
        attentionPoints,
      });
    } catch {
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [establishment?.id, establishment?.conformity, routeInspectionId]);

  useFocusEffect(
    useCallback(() => {
      loadLatestReport();
    }, [loadLatestReport])
  );

  async function handleSharePdf() {
    if (!report || generatingPdf) return;

    try {
      setGeneratingPdf(true);

      const pdfInspectionPayload = {
        id: report.id,
        dateLabel: report.dateLabel,
        sector: report.sector || report.title,
        conformity_score: report.conformity,
        compliantCount: report.conformingCount,
        nonCompliantCount: report.nonConformingCount,
        summary_notes: report.summary,
        nonConformities: (report.attentionPoints || []).map((pt) => ({
          question_text: pt.title,
          category: pt.category,
          observation: pt.description,
          media: pt.media || [],
        })),
      };

      const result = await shareInspectionPdf({
        inspection: pdfInspectionPayload,
        establishment: establishment || {},
        signature,
      });

      if (!result?.shared) {
        Alert.alert(
          'PDF gerado',
          'O relatório foi gerado, mas o compartilhamento nativo não está disponível neste dispositivo.'
        );
      }
    } catch {
      Alert.alert(
        'Erro ao gerar PDF',
        'Não foi possível gerar o relatório em PDF agora. Tente novamente.'
      );
    } finally {
      setGeneratingPdf(false);
    }
  }

  async function handleSendToAdmin() {
    if (!report?.id || sendingToAdmin) {
      if (!report?.id) {
        Alert.alert(
          'Relatório sem vínculo',
          'Não há uma inspeção registrada na API para enviar ao Painel Admin.'
        );
      }
      return;
    }

    try {
      setSendingToAdmin(true);
      const result = await inspectionApiService.sendReportToAdmin(report.id, {
        establishment_id: establishment?.id || null,
        summary_notes: report.summary || '',
      });

      if (result?.pendingSync) {
        Alert.alert(
          'Salvo na fila offline',
          'Sem conexão no momento. O relatório será enviado automaticamente ao Painel Admin assim que a internet voltar.'
        );
      } else {
        Alert.alert(
          'Enviado ao Painel Admin',
          'O relatório foi sincronizado e ficará disponível em Sync · Monitoramento de envios e em Recebimento de relatórios por estabelecimento.'
        );
      }
    } catch {
      Alert.alert(
        'Erro ao enviar',
        'Não foi possível sincronizar o envio com o servidor agora. Verifique a conexão e tente novamente.'
      );
    } finally {
      setSendingToAdmin(false);
    }
  }

  const conformityScore =
    report?.conformity ?? establishment?.conformity ?? 0;
  const conformingCount = report?.conformingCount ?? 0;
  const nonConformingCount = report?.nonConformingCount ?? 0;
  const notApplicableCount = report?.notApplicableCount ?? 0;
  const attentionPoints = report?.attentionPoints || [];

  const headerSubtitle =
    [report?.dateLabel, report?.sector].filter(Boolean).join(' · ') ||
    'Histórico da unidade';

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho escuro */}
        <View style={styles.headerBackground}>
          <Image
            source={require('../../../../assets/Gravura_2.png')}
            style={styles.topGraphic}
            resizeMode="contain"
          />

          {/* Logótipo horizontal */}
          <Image
            source={require('../../../../assets/Nutrysanicon.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />

          {/* Botão Voltar */}
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>
              {establishment?.name ? `Painel · ${establishment.name}` : 'Voltar'}
            </Text>
          </TouchableOpacity>

          {/* Título e data/setor */}
          <Text style={styles.title}>Relatório da inspeção</Text>
          <Text style={styles.subtitle}>{headerSubtitle}</Text>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Cartão de Conformidade Geral (sobreposto ao cabeçalho) */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>CONFORMIDADE GERAL</Text>

            <View style={styles.percentRow}>
              <Text style={styles.percentValue}>{conformityScore}%</Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, styles.statGreen]}>
                  {conformingCount}
                </Text>
                <Text style={styles.statLabel}>Conformes</Text>
              </View>

              <View style={styles.statItem}>
                <Text style={[styles.statNumber, styles.statAmber]}>
                  {nonConformingCount}
                </Text>
                <Text style={styles.statLabel}>Não conformes</Text>
              </View>

              <View style={styles.statItem}>
                <Text style={[styles.statNumber, styles.statNeutral]}>
                  {notApplicableCount}
                </Text>
                <Text style={styles.statLabel}>Não se aplica</Text>
              </View>
            </View>
          </View>

          {loading ? (
            <ActivityIndicator
              size="small"
              color="#1E6B5C"
              style={{ marginVertical: 20 }}
            />
          ) : !report ? (
            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>
                Nenhuma inspeção registrada
              </Text>
              <Text style={styles.infoCardDescription}>
                Inicie uma nova inspeção para gerar o relatório e o histórico
                desta unidade.
              </Text>
            </View>
          ) : (
            <>
              {/* Seção: Síntese da vistoria */}
              <Text style={styles.sectionTitle}>Síntese da vistoria</Text>
              <View style={styles.infoCard}>
                <Text style={styles.infoCardTitle}>{report.title}</Text>
                <Text style={styles.infoCardDescription}>{report.summary}</Text>
              </View>

              {/* Seção: Pontos de atenção */}
              <Text style={styles.sectionTitle}>Pontos de atenção</Text>
              {attentionPoints.length === 0 ? (
                <View style={styles.attentionCard}>
                  <Text style={styles.attentionTitle}>
                    Nenhum ponto crítico apontado
                  </Text>
                  <Text style={styles.attentionDescription}>
                    Não há itens marcados como não conformes nesta vistoria.
                  </Text>
                </View>
              ) : (
                attentionPoints.map((point) => (
                  <View key={point.id} style={styles.attentionCard}>
                    <Text style={styles.attentionTitle}>{point.title}</Text>
                    <Text style={styles.attentionDescription}>
                      {point.description}
                    </Text>
                  </View>
                ))
              )}

              {/* Botão: Enviar ao Painel Admin */}
              <TouchableOpacity
                style={[styles.adminSendButton, sendingToAdmin && { opacity: 0.7 }]}
                activeOpacity={0.85}
                onPress={handleSendToAdmin}
                disabled={sendingToAdmin}
              >
                {sendingToAdmin ? (
                  <ActivityIndicator size="small" color="#FAF8F3" />
                ) : (
                  <Ionicons
                    name="cloud-upload-outline"
                    size={20}
                    color="#D4B05E"
                  />
                )}
                <Text style={styles.adminSendButtonText}>
                  {sendingToAdmin
                    ? 'Enviando ao Painel Admin...'
                    : 'Enviar ao Painel Admin'}
                </Text>
              </TouchableOpacity>

              {/* Botão: Compartilhar PDF */}
              <TouchableOpacity
                style={[styles.pdfButton, generatingPdf && { opacity: 0.7 }]}
                activeOpacity={0.85}
                onPress={handleSharePdf}
                disabled={generatingPdf}
              >
                {generatingPdf ? (
                  <ActivityIndicator size="small" color="#FAF8F3" />
                ) : (
                  <Ionicons
                    name="share-social-outline"
                    size={20}
                    color="#FAF8F3"
                  />
                )}
                <Text style={styles.pdfButtonText}>
                  {generatingPdf
                    ? 'Gerando relatório em PDF...'
                    : 'Compartilhar PDF (WhatsApp / E-mail)'}
                </Text>
              </TouchableOpacity>
            </>
          )}

          {/* Botão: Consultar plano de ação */}
          <TouchableOpacity
            style={styles.actionButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('PendingActions', { establishment })
            }
          >
            <Text style={styles.actionButtonText}>
              Consultar plano de ação
            </Text>
            <Ionicons name="arrow-forward" size={20} color="#D4B05E" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Inspections"
        establishment={establishment}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF8F3',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  headerBackground: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 64,
    overflow: 'hidden',
  },
  topGraphic: {
    position: 'absolute',
    top: -10,
    right: -15,
    width: width * 0.45,
    height: 200,
    opacity: 0.2,
  },
  headerLogo: {
    width: 155,
    height: 44,
    marginBottom: 18,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 15,
    color: '#FAF8F3',
    fontWeight: '500',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#C7D5D9',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -40,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5E6E73',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  percentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  percentValue: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#0B343E',
    lineHeight: 48,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statGreen: {
    color: '#1E6B5C',
  },
  statAmber: {
    color: '#8C621D',
  },
  statNeutral: {
    color: '#0B343E',
  },
  statLabel: {
    fontSize: 12,
    color: '#6C7D82',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  infoCardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 8,
  },
  infoCardDescription: {
    fontSize: 14,
    color: '#5E6E73',
    lineHeight: 21,
  },
  attentionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  attentionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 4,
  },
  attentionDescription: {
    fontSize: 14,
    color: '#5E6E73',
    lineHeight: 20,
  },
  adminSendButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 12,
  },
  adminSendButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  pdfButton: {
    backgroundColor: '#1E6B5C',
    borderRadius: 14,
    height: 54,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 10,
  },
  pdfButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  actionButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
});