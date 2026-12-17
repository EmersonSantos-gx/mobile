import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import api from '../../../services/api';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import SignaturePadModal from '../components/SignaturePadModal';
import { inspectionApiService } from '../services/inspectionApiService';
import { shareInspectionPdf } from '../services/inspectionPdfService';

const { width } = Dimensions.get('window');

export default function InspectionCompletedScreen({ navigation, route }) {
  const establishment = route?.params?.establishment || null;
  const template = route?.params?.template || null;
  const totalBlocks = Number(route?.params?.totalBlocks || 0);
  const totalQuestions = Number(route?.params?.totalQuestions || 0);
  const inspectionId = route?.params?.inspectionId || null;

  const [signatureModalVisible, setSignatureModalVisible] = useState(false);
  const [signature, setSignature] = useState(route?.params?.signature || null);
  const [savingSignature, setSavingSignature] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  async function handleConfirmSignature(sigData) {
    setSignature(sigData);
    setSignatureModalVisible(false);

    if (!inspectionId) return;

    try {
      setSavingSignature(true);
      await api.post(`/inspections/${inspectionId}/signature`, {
        signer_name: sigData.signerName,
        signer_role: sigData.signerRole,
        signature_paths: JSON.stringify(sigData.paths),
        signed_at: sigData.signedAt,
      });
    } catch {
      // Mantém a assinatura registrada localmente na sessão enquanto a rota da API é adicionada
      Alert.alert(
        'Assinatura registrada',
        'A assinatura foi capturada neste relatório. Caso a rota da VPS ainda não esteja publicada, ela será mantida apenas nesta sessão.'
      );
    } finally {
      setSavingSignature(false);
    }
  }

  async function handleSharePdf() {
    if (generatingPdf) return;

    try {
      setGeneratingPdf(true);

      let inspectionData = {
        ...(route?.params?.inspection || {}),
        id: inspectionId,
        sector:
          route?.params?.inspection?.sector ||
          template?.title ||
          'Inspeção Sanitária',
        totalQuestions,
      };

      if (inspectionId) {
        try {
          const fullDetails =
            await inspectionApiService.getInspectionDetails(inspectionId);
          if (fullDetails && typeof fullDetails === 'object') {
            inspectionData = {
              ...inspectionData,
              ...fullDetails,
            };
          }
        } catch {
          // Segue com os dados disponíveis localmente caso esteja sem cache/rede
        }
      }

      const result = await shareInspectionPdf({
        inspection: inspectionData,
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

          <View style={styles.topBar}>
            <Image
              source={require('../../../../assets/Nutrysanicon.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />

            <TouchableOpacity
              style={styles.backRow}
              onPress={() =>
                navigation.navigate('Inspections', { establishment })
              }
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={16} color="#D4B05E" />
              <Text style={styles.backText}>Inspeções</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.kicker}>INSPEÇÃO DO ESTABELECIMENTO</Text>
          <Text style={styles.title}>
            {establishment?.name || 'Estabelecimento'}
          </Text>
          <Text style={styles.subtitle}>
            {template?.title || 'Checklist concluído'}
          </Text>
        </View>

        <View style={styles.body}>
          {/* Card principal de conclusão */}
          <View style={styles.completedCard}>
            <View style={styles.badgeOuter}>
              <View style={styles.badgeInner}>
                <Ionicons name="checkmark" size={32} color="#D4B05E" />
              </View>
            </View>

            <Text style={styles.completedTitle}>Inspeção concluída</Text>
            <Text style={styles.completedDesc}>
              {totalQuestions > 0
                ? `As ${totalQuestions} respostas foram registradas.\nO relatório da visita está disponível.`
                : 'A visita foi finalizada e registrada.\nO relatório da visita está disponível.'}
            </Text>
          </View>

          {/* Resumo da visita */}
          <Text style={styles.sectionTitle}>Resumo da visita</Text>

          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.rowLabel}>Estabelecimento</Text>
              <Text style={styles.rowValue}>
                {establishment?.name || 'Não informado'}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.rowLabel}>Blocos concluídos</Text>
              <Text style={styles.rowValue}>
                {totalBlocks > 0 ? `${totalBlocks} de ${totalBlocks}` : '—'}
              </Text>
            </View>

            <View style={[styles.summaryRow, styles.summaryRowLast]}>
              <Text style={styles.rowLabel}>Perguntas respondidas</Text>
              <Text style={styles.rowValue}>
                {totalQuestions > 0
                  ? `${totalQuestions} de ${totalQuestions}`
                  : '—'}
              </Text>
            </View>
          </View>

          {/* Assinatura digital do responsável */}
          <Text style={styles.sectionTitle}>Assinatura do responsável</Text>

          <View style={styles.signatureCard}>
            {signature ? (
              <>
                <View style={styles.signatureHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.signerName}>{signature.signerName}</Text>
                    <Text style={styles.signerRole}>
                      {signature.signerRole} ·{' '}
                      {new Date(signature.signedAt).toLocaleString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setSignatureModalVisible(true)}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.resignLink}>Refazer</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.signaturePreviewBox}>
                  <Svg style={StyleSheet.absoluteFill}>
                    {signature.paths.map((d, idx) => (
                      <Path
                        key={idx}
                        d={d}
                        stroke="#0B343E"
                        strokeWidth={2.4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                    ))}
                  </Svg>
                </View>
              </>
            ) : (
              <TouchableOpacity
                style={styles.collectSignatureBtn}
                activeOpacity={0.8}
                onPress={() => setSignatureModalVisible(true)}
                disabled={savingSignature}
              >
                <Ionicons name="create-outline" size={20} color="#1E6B5C" />
                <Text style={styles.collectSignatureText}>
                  Coletar assinatura do responsável
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Botão Ver relatório da inspeção */}
          <TouchableOpacity
            style={styles.reportButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('InspectionReport', {
                establishment,
                inspectionId,
                signature,
              })
            }
          >
            <Text style={styles.reportButtonText}>
              Ver relatório da inspeção
            </Text>
            <Ionicons name="arrow-forward" size={22} color="#D4B05E" />
          </TouchableOpacity>

          {/* Botão Compartilhar PDF */}
          <TouchableOpacity
            style={[styles.pdfButton, generatingPdf && { opacity: 0.7 }]}
            activeOpacity={0.85}
            onPress={handleSharePdf}
            disabled={generatingPdf}
          >
            {generatingPdf ? (
              <ActivityIndicator size="small" color="#FAF8F3" />
            ) : (
              <Ionicons name="share-social-outline" size={20} color="#FAF8F3" />
            )}
            <Text style={styles.pdfButtonText}>
              {generatingPdf
                ? 'Gerando relatório em PDF...'
                : 'Compartilhar PDF (WhatsApp / E-mail)'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backLink}
            activeOpacity={0.75}
            onPress={() =>
              navigation.navigate('Inspections', { establishment })
            }
          >
            <Text style={styles.backLinkText}>Voltar para inspeções</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <SignaturePadModal
        visible={signatureModalVisible}
        onClose={() => setSignatureModalVisible(false)}
        onConfirm={handleConfirmSignature}
        initialName={signature?.signerName || ''}
        initialRole={signature?.signerRole || ''}
      />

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
    paddingBottom: 26,
  },
  headerBackground: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 56,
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerLogo: {
    width: 155,
    height: 44,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    color: '#D4B05E',
    fontSize: 15,
    fontWeight: '600',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#D4B05E',
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FAF8F3',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#C7D5D9',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -32,
  },
  completedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  badgeOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 1,
    borderColor: '#D4B05E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  badgeInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 8,
  },
  completedDesc: {
    fontSize: 14,
    color: '#5E6E73',
    textAlign: 'center',
    lineHeight: 21,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F2EFE7',
  },
  summaryRowLast: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    fontSize: 14,
    color: '#5E6E73',
  },
  rowValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  signatureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 20,
  },
  signatureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  signerName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
  },
  signerRole: {
    fontSize: 12.5,
    color: '#5E6E73',
    marginTop: 2,
  },
  resignLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  signaturePreviewBox: {
    height: 110,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5DFD2',
    backgroundColor: '#FAF8F3',
    overflow: 'hidden',
  },
  collectSignatureBtn: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#1E6B5C',
    backgroundColor: '#E7F3F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  collectSignatureText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  reportButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 56,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  reportButtonText: {
    fontSize: 16,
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
    marginBottom: 14,
  },
  pdfButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  backLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  backLinkText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
});