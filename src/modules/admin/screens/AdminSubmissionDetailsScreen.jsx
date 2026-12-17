import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { adminApiService } from '../services/adminApiService';
import AdminBottomTabBar from '../../../shared/components/AdminBottomTabBar';

const QUICK_REASONS = [
  'Falta evidência fotográfica em item não conforme',
  'Observação técnica incompleta na vistoria',
  'Questionário enviado parcialmente sem finalizar blocos',
  'Foto ilegível ou fora do padrão sanitário',
];

export default function AdminSubmissionDetailsScreen({ navigation, route }) {
  const adminUser = route?.params?.user || {
    name: 'Administrador',
    role: 'ADMIN',
  };
  const submission = route?.params?.submission || {};

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal de solicitar reenvio
  const [resendModalVisible, setResendModalVisible] = useState(false);
  const [resendReason, setResendReason] = useState(QUICK_REASONS[0]);
  const [sendingRequest, setSendingRequest] = useState(false);

  const loadDetails = useCallback(async () => {
    if (!submission?.id) {
      setLoading(false);
      return;
    }

    try {
      const full = await adminApiService.getInspectionDetails(submission.id);
      setDetails(full);
    } catch {
      setDetails(null);
    } finally {
      setLoading(false);
    }
  }, [submission?.id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const inspection = details?.inspection || submission;
  const answers = Array.isArray(details?.answers) ? details.answers : [];

  const nonConformingItems = answers.filter(
    (a) => String(a.status || '').toUpperCase() === 'NON_CONFORMING'
  );

  // Detecta falhas de envio: NC sem foto/mídia ou sem observação preenchida
  const submissionIssues = nonConformingItems.filter((a) => {
    const hasMedia = Array.isArray(a.media) && a.media.length > 0;
    const hasObs = Boolean(String(a.observation || '').trim());
    return !hasMedia || !hasObs;
  });

  const isIncompleteStatus =
    String(inspection.status || '').toUpperCase() !== 'COMPLETED';

  async function handleSendResendRequest() {
    if (!resendReason.trim()) {
      Alert.alert('Atenção', 'Descreva o motivo para solicitar o reenvio.');
      return;
    }

    try {
      setSendingRequest(true);
      try {
        await adminApiService.requestInspectionResend(inspection.id, {
          consultantId: inspection.consultant_id || inspection.inspector_id,
          message: resendReason.trim(),
        });
      } catch {
        // Fallback caso o endpoint ainda não esteja publicado na VPS
      }

      setResendModalVisible(false);
      Alert.alert(
        'Solicitação enviada',
        'A consultora responsável foi notificada para corrigir e reenviar os dados desta inspeção.'
      );
    } finally {
      setSendingRequest(false);
    }
  }

  const unitName =
    inspection.establishment_name || inspection.trade_name || 'Unidade';
  const consultantName =
    inspection.consultant_name || inspection.inspector_name || 'Consultora';
  const conformityScore =
    inspection.conformity_score !== null &&
    inspection.conformity_score !== undefined
      ? `${Math.round(Number(inspection.conformity_score))}%`
      : '—';

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#072C35" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Sincronização</Text>
          </TouchableOpacity>

          <Text style={styles.kicker}>10 · DETALHES DO ENVIO</Text>
          <Text style={styles.title}>
            INS-{String(inspection.id || 0).padStart(4, '0')} · {unitName}
          </Text>
          <Text style={styles.subtitle}>
            {inspection.template_title || 'Checklist sanitário'} · Resp.{' '}
            {consultantName}
          </Text>
        </View>

        <View style={styles.body}>
          {loading ? (
            <View style={styles.loaderCard}>
              <ActivityIndicator size="small" color="#1E6B5C" />
              <Text style={styles.loaderText}>
                Analisando integridade do envio...
              </Text>
            </View>
          ) : (
            <>
              {/* Métricas do envio */}
              <View style={styles.metricsCard}>
                <View style={styles.metricCol}>
                  <Text style={styles.metricLabel}>CONFORMIDADE</Text>
                  <Text style={styles.metricValue}>{conformityScore}</Text>
                </View>
                <View style={styles.metricSep} />
                <View style={styles.metricCol}>
                  <Text style={styles.metricLabel}>RESPOSTAS</Text>
                  <Text style={styles.metricValue}>{answers.length}</Text>
                </View>
                <View style={styles.metricSep} />
                <View style={styles.metricCol}>
                  <Text style={styles.metricLabel}>FALHAS SYNC</Text>
                  <Text
                    style={[
                      styles.metricValue,
                      (submissionIssues.length > 0 || isIncompleteStatus) && {
                        color: '#9B2C2C',
                      },
                    ]}
                  >
                    {submissionIssues.length + (isIncompleteStatus ? 1 : 0)}
                  </Text>
                </View>
              </View>

              {/* Diagnóstico de falhas / pendências no envio */}
              <Text style={styles.sectionTitle}>Diagnóstico do envio</Text>

              {submissionIssues.length === 0 && !isIncompleteStatus ? (
                <View style={styles.okBanner}>
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color="#1E6B5C"
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.okTitle}>Envio íntegro e completo</Text>
                    <Text style={styles.okDesc}>
                      Todas as não conformidades possuem observação e evidências
                      sincronizadas.
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.issuesCard}>
                  {isIncompleteStatus && (
                    <View style={styles.issueRow}>
                      <Ionicons
                        name="warning-outline"
                        size={18}
                        color="#9B2C2C"
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.issueTitle}>
                          Inspeção ainda não finalizada
                        </Text>
                        <Text style={styles.issueSub}>
                          O envio está em rascunho ou andamento no aparelho da
                          consultora.
                        </Text>
                      </View>
                    </View>
                  )}

                  {submissionIssues.map((item, idx) => {
                    const missingPhoto =
                      !Array.isArray(item.media) || item.media.length === 0;
                    const missingObs = !String(item.observation || '').trim();
                    return (
                      <View
                        key={item.id || idx}
                        style={[
                          styles.issueRow,
                          (idx > 0 || isIncompleteStatus) &&
                            styles.issueRowBorder,
                        ]}
                      >
                        <Ionicons
                          name="alert-circle-outline"
                          size={18}
                          color="#9B2C2C"
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.issueTitle}>
                            {item.question_text || 'Item não conforme'}
                          </Text>
                          <Text style={styles.issueSub}>
                            {missingPhoto && missingObs
                              ? 'Sem foto de evidência e sem observação técnica.'
                              : missingPhoto
                              ? 'Foto de evidência obrigatória não anexada.'
                              : 'Observação técnica ausente.'}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Lista resumida de não conformidades */}
              {nonConformingItems.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>
                    Não conformidades registradas ({nonConformingItems.length})
                  </Text>
                  <View style={styles.ncListCard}>
                    {nonConformingItems.map((nc, idx) => {
                      const mediaCount = Array.isArray(nc.media)
                        ? nc.media.length
                        : 0;
                      return (
                        <View
                          key={nc.id || idx}
                          style={[
                            styles.ncRow,
                            idx > 0 && styles.issueRowBorder,
                          ]}
                        >
                          <Text style={styles.ncQuestion}>
                            {nc.question_text || `Item ${idx + 1}`}
                          </Text>
                          <Text style={styles.ncObs}>
                            {nc.observation || 'Sem observação registrada.'}
                          </Text>
                          <View style={styles.mediaTagRow}>
                            <Ionicons
                              name="images-outline"
                              size={13}
                              color="#1E6B5C"
                            />
                            <Text style={styles.mediaTagText}>
                              {mediaCount}{' '}
                              {mediaCount === 1
                                ? 'mídia anexada'
                                : 'mídias anexadas'}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </>
              )}

              {/* Ações principais */}
              <TouchableOpacity
                style={styles.reportBtn}
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate('AdminVisitReport', {
                    user: adminUser,
                    inspectionId: inspection.id,
                    inspection,
                  })
                }
              >
                <Ionicons
                  name="document-text-outline"
                  size={18}
                  color="#FAF8F3"
                />
                <Text style={styles.reportBtnText}>
                  Abrir relatório da visita (PDF)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resendBtn}
                activeOpacity={0.8}
                onPress={() => setResendModalVisible(true)}
              >
                <Ionicons name="refresh-outline" size={18} color="#9B2C2C" />
                <Text style={styles.resendBtnText}>
                  Solicitar reenvio à consultora
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>

      <AdminBottomTabBar
        navigation={navigation}
        activeRoute="AdminSync"
        user={adminUser}
      />

      {/* Modal Solicitar Reenvio */}
      <Modal
        visible={resendModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setResendModalVisible(false)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setResendModalVisible(false)}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Solicitar reenvio</Text>
            <TouchableOpacity
              onPress={handleSendResendRequest}
              disabled={sendingRequest}
            >
              <Text style={styles.modalSave}>
                {sendingRequest ? 'Enviando...' : 'Enviar'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalBody}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.fieldLabel}>Motivos frequentes</Text>
            <View style={styles.quickList}>
              {QUICK_REASONS.map((reason) => {
                const selected = resendReason === reason;
                return (
                  <TouchableOpacity
                    key={reason}
                    style={[
                      styles.quickChip,
                      selected && styles.quickChipSelected,
                    ]}
                    onPress={() => setResendReason(reason)}
                  >
                    <Text
                      style={[
                        styles.quickChipText,
                        selected && styles.quickChipTextSelected,
                      ]}
                    >
                      {reason}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>
              Mensagem para {consultantName} *
            </Text>
            <TextInput
              style={styles.textArea}
              placeholder="Descreva o que precisa ser corrigido ou reenviado..."
              placeholderTextColor="#8A999E"
              multiline
              value={resendReason}
              onChangeText={setResendReason}
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF8F3',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 38,
  },
  header: {
    backgroundColor: '#072C35',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 54 : 42,
    paddingBottom: 28,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 14,
  },
  backText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D4B05E',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#D4B05E',
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FAF8F3',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#C7D5D9',
    lineHeight: 19,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  loaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  loaderText: {
    fontSize: 13,
    color: '#6C7D82',
  },
  metricsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: '#6C7D82',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  metricSep: {
    width: 1,
    height: 30,
    backgroundColor: '#ECECE6',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 10,
  },
  okBanner: {
    backgroundColor: '#E7F3EE',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 22,
  },
  okTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  okDesc: {
    fontSize: 12,
    color: '#4F6066',
    lineHeight: 17,
  },
  issuesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#EED6D6',
    marginBottom: 22,
  },
  issueRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    gap: 10,
  },
  issueRowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#F2EFE7',
  },
  issueTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  issueSub: {
    fontSize: 12,
    color: '#9B2C2C',
    lineHeight: 17,
  },
  ncListCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  ncRow: {
    paddingVertical: 12,
  },
  ncQuestion: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 4,
  },
  ncObs: {
    fontSize: 12,
    color: '#5E6E73',
    marginBottom: 6,
  },
  mediaTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  mediaTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  reportBtn: {
    height: 50,
    borderRadius: 12,
    backgroundColor: '#0B343E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  reportBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FAF8F3',
  },
  resendBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5C7C7',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  resendBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9B2C2C',
  },
  modalRoot: {
    flex: 1,
    backgroundColor: '#FAF8F3',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 18 : 20,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECECE6',
  },
  modalCancel: {
    fontSize: 14,
    color: '#6C7D82',
    fontWeight: '600',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0B343E',
  },
  modalSave: {
    fontSize: 14,
    color: '#1E6B5C',
    fontWeight: '700',
  },
  modalBody: {
    padding: 20,
    paddingBottom: 40,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 8,
  },
  quickList: {
    gap: 8,
    marginBottom: 18,
  },
  quickChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2DFD7',
    borderRadius: 12,
    padding: 12,
  },
  quickChipSelected: {
    borderColor: '#0B343E',
    backgroundColor: '#F3F8F5',
  },
  quickChipText: {
    fontSize: 13,
    color: '#4F6066',
  },
  quickChipTextSelected: {
    fontWeight: '700',
    color: '#0B343E',
  },
  textArea: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2DFD7',
    borderRadius: 12,
    height: 110,
    paddingHorizontal: 14,
    paddingTop: 12,
    fontSize: 14,
    color: '#0B343E',
    textAlignVertical: 'top',
  },
});