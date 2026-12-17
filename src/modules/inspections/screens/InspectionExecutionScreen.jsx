import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { inspectionApiService } from '../services/inspectionApiService';
import BottomTabBar from '../../../shared/components/BottomTabBar';

const { width } = Dimensions.get('window');

const OPTIONS = [
  { key: 'CONFORMING', label: 'Conforme' },
  { key: 'NON_CONFORMING', label: 'Não conforme' },
  { key: 'NOT_APPLICABLE', label: 'Não se aplica' },
];

export default function InspectionExecutionScreen({ navigation, route }) {
  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };
  const template = route?.params?.template || {
    title: 'Checklist de boas práticas de cozinha',
    sections: [],
  };
  const inspectionId = route?.params?.inspectionId || null;

  const flatQuestions = useMemo(() => {
    const sections = template?.sections || [];
    const list = [];
    sections.forEach((sec, sIdx) => {
      (sec.questions || []).forEach((q) => {
        list.push({
          id: q.id,
          sectionTitle: sec.title,
          blockIndex: sIdx + 1,
          totalBlocks: sections.length,
          text: q.question_text,
          requiresMedia: Boolean(q.requires_media_on_nc),
        });
      });
    });

    if (list.length > 0) return list;

    return [
      {
        id: 'q-1',
        sectionTitle: 'Recebimento',
        blockIndex: 1,
        totalBlocks: 6,
        text: 'As entregas são conferidas antes de serem aceitas?',
        requiresMedia: true,
      },
    ];
  }, [template]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);

  const currentQuestion = flatQuestions[currentIndex];
  const currentAnswer = answers[currentQuestion.id] || {
    status: null,
    observation: '',
    mediaAsset: null,
  };

  const hasMedia = Boolean(currentAnswer.mediaAsset);
  const isVideoAttached =
    currentAnswer.mediaAsset?.type === 'video' ||
    Boolean(currentAnswer.mediaAsset?.mimeType?.startsWith('video/'));

  const isObservationRequired = hasMedia;

  const savedCount = useMemo(
    () => Object.values(answers).filter((a) => Boolean(a?.saved)).length,
    [answers]
  );

  const progressRatio = flatQuestions.length
    ? Math.round((savedCount / flatQuestions.length) * 100)
    : 0;

  function updateCurrentDraft(patch) {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        status: null,
        observation: '',
        mediaAsset: null,
        saved: false,
        ...prev[currentQuestion.id],
        ...patch,
      },
    }));
  }

  async function pickFromGallery() {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária',
          'Permita o acesso à galeria para anexar foto ou vídeo de evidência.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        quality: 0.75,
        videoMaxDuration: 30,
      });

      if (!result.canceled && result.assets?.length) {
        updateCurrentDraft({ mediaAsset: result.assets[0] });
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível anexar a mídia da galeria.');
    }
  }

  async function captureWithCamera() {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária',
          'Permita o acesso à câmera para tirar foto ou gravar vídeo.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images', 'videos'],
        quality: 0.75,
        videoMaxDuration: 30,
      });

      if (!result.canceled && result.assets?.length) {
        updateCurrentDraft({ mediaAsset: result.assets[0] });
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível abrir a câmera.');
    }
  }

  function handleAttachMedia() {
    Alert.alert(
      'Anexar evidência',
      'Escolha como deseja enviar a foto ou o vídeo (máx. 30s):',
      [
        { text: 'Câmera (foto / vídeo)', onPress: captureWithCamera },
        { text: 'Galeria (foto / vídeo)', onPress: pickFromGallery },
        ...(hasMedia
          ? [
              {
                text: 'Remover anexo',
                style: 'destructive',
                onPress: () => updateCurrentDraft({ mediaAsset: null }),
              },
            ]
          : []),
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  }

  async function handleSaveAndNext() {
    if (!currentAnswer.status) {
      Alert.alert(
        'Selecione uma resposta',
        'Escolha Conforme, Não conforme ou Não se aplica antes de avançar.'
      );
      return;
    }

    if (
      currentAnswer.status === 'NON_CONFORMING' &&
      currentQuestion.requiresMedia &&
      !currentAnswer.mediaAsset
    ) {
      Alert.alert(
        'Evidência obrigatória',
        'Para respostas "Não conforme", anexe uma foto ou vídeo de evidência antes de avançar.'
      );
      return;
    }

    if (hasMedia && !String(currentAnswer.observation || '').trim()) {
      Alert.alert(
        'Justificativa obrigatória',
        `Ao anexar ${
          isVideoAttached ? 'um vídeo' : 'uma foto'
        }, é obrigatório justificar o motivo no campo de observação antes de avançar.`
      );
      return;
    }

    try {
      setSaving(true);

      if (inspectionId && typeof currentQuestion.id === 'number') {
        try {
          const savedAns = await inspectionApiService.saveAnswer(
            inspectionId,
            currentQuestion.id,
            {
              status: currentAnswer.status,
              observation: String(currentAnswer.observation || '').trim(),
            }
          );

          if (savedAns?.id && currentAnswer.mediaAsset) {
            await inspectionApiService.uploadAnswerMedia(
              savedAns.id,
              currentAnswer.mediaAsset
            );
          }
        } catch {
          // Mantém fluxo fluido mesmo se a API oscilar
        }
      }

      const updatedAnswers = {
        ...answers,
        [currentQuestion.id]: {
          ...currentAnswer,
          observation: String(currentAnswer.observation || '').trim(),
          saved: true,
        },
      };
      setAnswers(updatedAnswers);

      const isLast = currentIndex === flatQuestions.length - 1;
      if (!isLast) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        if (inspectionId) {
          try {
            await inspectionApiService.completeInspection(inspectionId);
          } catch {
            // Segue para conclusão
          }
        }

        navigation.navigate('InspectionCompleted', {
          establishment,
          template,
          inspectionId,
          totalBlocks: currentQuestion.totalBlocks,
          totalQuestions: flatQuestions.length,
          answers: updatedAnswers,
        });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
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
                onPress={() => {
                  if (currentIndex > 0) {
                    setCurrentIndex((prev) => prev - 1);
                  } else {
                    navigation.goBack();
                  }
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="chevron-back" size={16} color="#D4B05E" />
                <Text style={styles.backText}>Inspeções</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.kicker}>INSPEÇÃO DO ESTABELECIMENTO</Text>
            <Text style={styles.title}>{establishment.name}</Text>
            <Text style={styles.subtitle}>
              Checklist de {template.title?.toLowerCase()}
            </Text>
          </View>

          <View style={styles.body}>
            {/* Card Progresso da inspeção */}
            <View style={styles.progressCard}>
              <View style={styles.progressTopRow}>
                <Text style={styles.progressTitle}>Progresso da inspeção</Text>
                <Text style={styles.progressCount}>
                  {savedCount} de {flatQuestions.length} salvas
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[styles.progressFill, { width: `${progressRatio}%` }]}
                />
              </View>
            </View>

            {/* Indicador de Bloco e Pergunta */}
            <View style={styles.stepMetaRow}>
              <Text style={styles.blockKicker}>
                BLOCO {currentQuestion.blockIndex} /{' '}
                {currentQuestion.totalBlocks}
              </Text>
              <Text style={styles.questionCounter}>
                Pergunta {currentIndex + 1} de {flatQuestions.length}
              </Text>
            </View>

            <Text style={styles.sectionHeading}>
              {currentQuestion.sectionTitle}
            </Text>

            {/* Card da Pergunta */}
            <View style={styles.questionCard}>
              <Text style={styles.questionText}>{currentQuestion.text}</Text>

              {OPTIONS.map((opt) => {
                const selected = currentAnswer.status === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.radioOption,
                      selected && styles.radioOptionSelected,
                    ]}
                    onPress={() => updateCurrentDraft({ status: opt.key })}
                    activeOpacity={0.8}
                  >
                    <View
                      style={[
                        styles.radioCircle,
                        selected && styles.radioCircleSelected,
                      ]}
                    >
                      {selected && <View style={styles.radioInnerDot} />}
                    </View>
                    <Text
                      style={[
                        styles.radioLabel,
                        selected && styles.radioLabelSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Anexar foto ou vídeo */}
            <TouchableOpacity
              style={[
                styles.photoBox,
                hasMedia && styles.photoBoxAttached,
              ]}
              onPress={handleAttachMedia}
              activeOpacity={0.8}
            >
              {hasMedia && !isVideoAttached ? (
                <Image
                  source={{ uri: currentAnswer.mediaAsset.uri }}
                  style={styles.mediaPreviewThumb}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.mediaIconCircle}>
                  <Ionicons
                    name={isVideoAttached ? 'videocam' : 'camera-outline'}
                    size={22}
                    color={isVideoAttached ? '#D4B05E' : '#1E6B5C'}
                  />
                </View>
              )}

              <View style={styles.photoTextCol}>
                <Text style={styles.photoTitle}>
                  {hasMedia
                    ? isVideoAttached
                      ? 'Vídeo anexado com sucesso'
                      : 'Foto anexada com sucesso'
                    : 'Anexar foto ou vídeo'}
                </Text>
                <Text style={styles.photoSub}>
                  {hasMedia
                    ? 'Toque para substituir ou remover o anexo'
                    : 'Obrigatória para resposta "Não conforme" (vídeo máx. 30s)'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#5E6E73" />
            </TouchableOpacity>

            {/* Observação / Justificativa obrigatória se houver mídia */}
            <View style={styles.obsHeaderRow}>
              <Text style={styles.obsLabel}>
                {isObservationRequired
                  ? 'Justificativa da evidência *'
                  : 'Observação'}
              </Text>
              <Text
                style={[
                  styles.obsOptional,
                  isObservationRequired && styles.obsRequiredBadge,
                ]}
              >
                {isObservationRequired ? 'Obrigatória' : 'Opcional'}
              </Text>
            </View>

            <TextInput
              style={[
                styles.obsInput,
                isObservationRequired &&
                  !String(currentAnswer.observation || '').trim() &&
                  styles.obsInputRequired,
              ]}
              placeholder={
                isObservationRequired
                  ? `Explique o motivo ${
                      isVideoAttached ? 'do vídeo' : 'da foto'
                    } anexado(a)...`
                  : 'Descreva o que foi observado...'
              }
              placeholderTextColor="#6C7D82"
              multiline
              textAlignVertical="top"
              value={currentAnswer.observation}
              onChangeText={(txt) => updateCurrentDraft({ observation: txt })}
            />

            {/* Botão Salvar e avançar */}
            <TouchableOpacity
              style={styles.saveNextButton}
              onPress={handleSaveAndNext}
              activeOpacity={0.85}
              disabled={saving}
            >
              <Text style={styles.saveNextText}>
                {saving
                  ? 'Salvando...'
                  : currentIndex === flatQuestions.length - 1
                  ? 'Salvar e concluir'
                  : 'Salvar e avançar'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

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
  flex: {
    flex: 1,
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
    paddingBottom: 52,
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
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#C7D5D9',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -28,
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 18,
  },
  progressTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  progressCount: {
    fontSize: 13,
    color: '#5E6E73',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E8ECEB',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1E6B5C',
  },
  stepMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  blockKicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#1E6B5C',
  },
  questionCounter: {
    fontSize: 13,
    color: '#5E6E73',
  },
  sectionHeading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 12,
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 16,
  },
  questionText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0B343E',
    lineHeight: 25,
    marginBottom: 16,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E0D8',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  radioOptionSelected: {
    borderColor: '#0B343E',
    backgroundColor: '#F3F7F5',
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#7A8A8F',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioCircleSelected: {
    borderColor: '#0B343E',
  },
  radioInnerDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#0B343E',
  },
  radioLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#0B343E',
  },
  radioLabelSelected: {
    fontWeight: 'bold',
  },
  photoBox: {
    backgroundColor: '#EBF1EC',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  photoBoxAttached: {
    borderWidth: 1,
    borderColor: '#1E6B5C',
    backgroundColor: '#E7F3EE',
  },
  mediaPreviewThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#D9E4DF',
  },
  mediaIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoTextCol: {
    flex: 1,
  },
  photoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 2,
  },
  photoSub: {
    fontSize: 12,
    color: '#5E6E73',
  },
  obsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  obsLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  obsOptional: {
    fontSize: 13,
    color: '#6C7D82',
  },
  obsRequiredBadge: {
    color: '#9B2C2C',
    fontWeight: '700',
  },
  obsInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E0D8',
    borderRadius: 14,
    minHeight: 84,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 14,
    color: '#0B343E',
    marginBottom: 18,
  },
  obsInputRequired: {
    borderColor: '#9B2C2C',
    backgroundColor: '#FFF9F9',
  },
  saveNextButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveNextText: {
    color: '#FAF8F3',
    fontSize: 16,
    fontWeight: 'bold',
  },
});